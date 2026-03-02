import fs from "fs";
import path from "path";
import csvParser from "csv-parser";
import nodemailer from "nodemailer";
import { v4 as uuidv4 } from "uuid";
import { fileURLToPath } from "url";

import Certificate from "../models/Certificate.js";
import { generateCertificatePdf } from "../utils/generatePdf.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CERTIFICATE_TEMPLATES = new Set(["classic", "modern", "minimal", "premium"]);

const getEnvValue = (value) => (value || "").trim().replace(/^['"]|['"]$/g, "");

const parseBoolean = (value, fallback = false) => {
  if (value === undefined || value === null || value === "") return fallback;
  return String(value).trim().toLowerCase() === "true";
};

const createSmtpTransport = () => {
  const emailUser = getEnvValue(process.env.EMAIL_USER);
  const emailPass = getEnvValue(process.env.EMAIL_PASS).replace(/\s+/g, "");
  const smtpHost = getEnvValue(process.env.SMTP_HOST);
  const smtpPort = Number(getEnvValue(process.env.SMTP_PORT) || 465);
  const smtpSecure = parseBoolean(process.env.SMTP_SECURE, smtpPort === 465);
  const smtpService = getEnvValue(process.env.SMTP_SERVICE);

  const hasPlaceholderCreds =
    emailUser === "your_gmail@gmail.com" || emailPass === "your_16_char_gmail_app_password";

  if (!emailUser || !emailPass || hasPlaceholderCreds) {
    const error = new Error(
      "Email credentials are not configured. Set EMAIL_USER and EMAIL_PASS in backend/.env."
    );
    error.statusCode = 400;
    throw error;
  }

  const transportConfig = smtpHost
    ? {
        host: smtpHost,
        port: Number.isNaN(smtpPort) ? 465 : smtpPort,
        secure: smtpSecure,
        auth: { user: emailUser, pass: emailPass },
      }
    : smtpService
      ? {
          service: smtpService,
          auth: { user: emailUser, pass: emailPass },
        }
      : {
          host: "smtp.gmail.com",
          port: 465,
          secure: true,
          auth: { user: emailUser, pass: emailPass },
        };

  return {
    emailUser,
    transporter: nodemailer.createTransport(transportConfig),
  };
};

const parseCsvFile = (filePath) =>
  new Promise((resolve, reject) => {
    const rows = [];

    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on("data", (data) => rows.push(data))
      .on("end", () => resolve(rows))
      .on("error", reject);
  });

const normalizeRow = (row) => {
  const normalized = {};
  for (const [key, value] of Object.entries(row)) {
    const cleanKey = key.replace(/^\uFEFF/, "").trim().toLowerCase();
    normalized[cleanKey] = typeof value === "string" ? value.trim() : value;
  }
  return normalized;
};

const parseIssueDate = (dateValue) => {
  const raw = (dateValue || "").trim();
  if (!raw) return null;

  const isoDate = new Date(raw);
  if (!Number.isNaN(isoDate.getTime())) return isoDate;

  // Accept common CSV date formats such as DD/MM/YYYY or DD-MM-YYYY.
  const match = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (!match) return null;

  const first = Number(match[1]);
  const second = Number(match[2]);
  const year = Number(match[3]);
  const day = first > 12 ? first : second;
  const month = first > 12 ? second : first;

  const parsed = new Date(year, month - 1, day);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) {
    return null;
  }

  return parsed;
};

const resolveTemplate = (value) => {
  const template = (value || "").trim().toLowerCase();
  return CERTIFICATE_TEMPLATES.has(template) ? template : "classic";
};

const sendGeneratedCertificateEmail = async ({
  transporter,
  emailUser,
  recipientEmail,
  certificate,
  pdfPath,
}) => {
  const html = `
    <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.6;">
      <h2 style="margin: 0 0 12px; color: #0f766e;">Your Certificate is Ready</h2>
      <p>Dear ${certificate.name},</p>
      <p>Please find your certificate attached as a PDF file.</p>
      <p><strong>Event:</strong> ${certificate.event}</p>
      <p><strong>Certificate ID:</strong> ${certificate.certificateId}</p>
      <p>You can verify this certificate anytime using the verification portal.</p>
      <p style="margin-top: 24px;">Regards,<br/>Certificate Admin Team</p>
    </div>
  `;

  await transporter.sendMail({
    from: `"Certificate Admin Team" <${emailUser}>`,
    to: recipientEmail,
    subject: "Your Certificate",
    html,
    attachments: [
      {
        filename: `certificate-${certificate.certificateId}.pdf`,
        path: pdfPath,
        contentType: "application/pdf",
      },
    ],
  });
};

export const generateCertificates = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "CSV file is required" });
  }

  try {
    const selectedTemplate = resolveTemplate(req.body?.template);
    const csvRows = await parseCsvFile(req.file.path);

    if (!csvRows.length) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: "CSV file is empty" });
    }

    const createdCertificates = [];
    const skippedRows = [];
    const emailedCertificates = [];
    const emailFailures = [];
    const pendingEmailRows = [];

    for (let index = 0; index < csvRows.length; index += 1) {
      const row = normalizeRow(csvRows[index]);
      const email = (row.email || "").trim().toLowerCase();
      if (email) {
        pendingEmailRows.push({
          rowNumber: index + 2,
          email,
        });
      }
    }

    let emailTransport = null;
    if (pendingEmailRows.length) {
      try {
        emailTransport = createSmtpTransport();
        await emailTransport.transporter.verify();
      } catch (transportError) {
        for (const pending of pendingEmailRows) {
          emailFailures.push({
            rowNumber: pending.rowNumber,
            email: pending.email,
            reason: transportError.message,
          });
        }
      }
    }

    for (let index = 0; index < csvRows.length; index += 1) {
      const row = normalizeRow(csvRows[index]);
      const name = (row.name || "").trim();
      const event = (row.event || "").trim();
      const dateValue = (row.date || "").trim();
      const candidateEmail = (row.email || "").trim().toLowerCase();

      if (!name || !event || !dateValue) {
        skippedRows.push({
          rowNumber: index + 2,
          reason: "Missing one of required fields: name, event, date",
        });
        continue;
      }

      const issueDate = parseIssueDate(dateValue);
      if (!issueDate) {
        skippedRows.push({
          rowNumber: index + 2,
          reason: `Invalid date format: ${dateValue}`,
        });
        continue;
      }

      const certificateId = uuidv4();
      const pdfFileName = `${certificateId}.pdf`;
      const pdfStoragePath = path.join(__dirname, "..", "generated-pdfs", pdfFileName);
      const verifyUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/verify/${certificateId}`;

      await generateCertificatePdf({
        name,
        event,
        template: selectedTemplate,
        issueDate,
        certificateId,
        verifyUrl,
        outputPath: pdfStoragePath,
      });

      const pdfUrl = `${process.env.PDF_BASE_URL || "http://localhost:5000"}/generated-pdfs/${pdfFileName}`;

      const certificate = await Certificate.create({
        certificateId,
        name,
        event,
        template: selectedTemplate,
        issueDate,
        pdfUrl,
      });

      createdCertificates.push(certificate);

      if (candidateEmail) {
        if (!EMAIL_REGEX.test(candidateEmail)) {
          emailFailures.push({
            rowNumber: index + 2,
            email: candidateEmail,
            reason: "Invalid email format",
          });
        } else if (!emailTransport) {
          if (!emailFailures.find((item) => item.rowNumber === index + 2 && item.email === candidateEmail)) {
            emailFailures.push({
              rowNumber: index + 2,
              email: candidateEmail,
              reason: "SMTP is not configured or unreachable",
            });
          }
        } else {
          try {
            await sendGeneratedCertificateEmail({
              transporter: emailTransport.transporter,
              emailUser: emailTransport.emailUser,
              recipientEmail: candidateEmail,
              certificate,
              pdfPath: pdfStoragePath,
            });

            emailedCertificates.push({
              rowNumber: index + 2,
              email: candidateEmail,
              certificateId,
            });
          } catch (emailError) {
            emailFailures.push({
              rowNumber: index + 2,
              email: candidateEmail,
              reason: emailError.message,
            });
          }
        }
      }
    }

    fs.unlinkSync(req.file.path);

    if (!createdCertificates.length) {
      return res.status(400).json({
        success: false,
        message: "No certificates generated. Check CSV headers and date format.",
        skippedRows,
      });
    }

    const emailSummary = pendingEmailRows.length
      ? ` | Emails sent: ${emailedCertificates.length}, failed: ${emailFailures.length}`
      : "";

    return res.status(201).json({
      success: true,
      message: `${createdCertificates.length} certificates generated${emailSummary}`,
      certificates: createdCertificates,
      skippedRows,
      emailedCertificates,
      emailFailures,
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCertificates = async (req, res) => {
  try {
    const search = (req.query.search || "").trim();
    const event = (req.query.event || "").trim();
    const filters = [];

    if (search) {
      filters.push({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { certificateId: { $regex: search, $options: "i" } },
        ],
      });
    }

    if (event) {
      filters.push({
        event: { $regex: event, $options: "i" },
      });
    }

    const query =
      filters.length === 0
        ? {}
        : filters.length === 1
          ? filters[0]
          : { $and: filters };

    const certificates = await Certificate.find(query).sort({ createdAt: -1 });

    return res.json({ success: true, certificates });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCertificateById = async (req, res) => {
  try {
    const { certificateId } = req.params;
    const certificate = await Certificate.findOne({ certificateId });

    if (!certificate) {
      return res.status(404).json({
        success: false,
        status: "INVALID",
        message: "Certificate not found",
      });
    }

    return res.json({
      success: true,
      status: "VALID",
      certificate,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const sendCertificateEmail = async (req, res) => {
  try {
    const { certificateId, recipientEmail } = req.body;
    const trimmedCertificateId = (certificateId || "").trim();
    const trimmedRecipientEmail = (recipientEmail || "").trim().toLowerCase();

    if (!trimmedCertificateId || !trimmedRecipientEmail) {
      return res.status(400).json({
        success: false,
        message: "certificateId and recipientEmail are required",
      });
    }

    if (!EMAIL_REGEX.test(trimmedRecipientEmail)) {
      return res.status(400).json({
        success: false,
        message: "recipientEmail is not a valid email address",
      });
    }

    const certificate = await Certificate.findOne({ certificateId: trimmedCertificateId });
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found",
      });
    }

    const pdfPath = path.join(__dirname, "..", "generated-pdfs", `${trimmedCertificateId}.pdf`);
    if (!fs.existsSync(pdfPath)) {
      const verifyUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/verify/${trimmedCertificateId}`;
      await generateCertificatePdf({
        name: certificate.name,
        event: certificate.event,
        template: resolveTemplate(certificate.template),
        issueDate: certificate.issueDate,
        certificateId: certificate.certificateId,
        verifyUrl,
        outputPath: pdfPath,
      });
    }

    if (!fs.existsSync(pdfPath)) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate certificate PDF attachment",
      });
    }

    const { emailUser, transporter } = createSmtpTransport();

    const html = `
      <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.6;">
        <h2 style="margin: 0 0 12px; color: #0f766e;">Your Certificate is Ready</h2>
        <p>Dear ${certificate.name},</p>
        <p>Please find your certificate attached as a PDF file.</p>
        <p><strong>Event:</strong> ${certificate.event}</p>
        <p><strong>Certificate ID:</strong> ${certificate.certificateId}</p>
        <p>You can verify this certificate anytime using the verification portal.</p>
        <p style="margin-top: 24px;">Regards,<br/>Certificate Admin Team</p>
      </div>
    `;

    await transporter.verify();

    await transporter.sendMail({
      from: `"Certificate Admin Team" <${emailUser}>`,
      to: trimmedRecipientEmail,
      subject: "Your Certificate",
      html,
      attachments: [
        {
          filename: `certificate-${certificate.certificateId}.pdf`,
          path: pdfPath,
          contentType: "application/pdf",
        },
      ],
    });

    return res.json({ success: true, message: "Certificate emailed successfully" });
  } catch (error) {
    if (error?.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }

    if (error?.responseCode === 535) {
      return res.status(401).json({
        success: false,
        message: "Gmail authentication failed. Use a valid Gmail App Password (16 chars, no spaces).",
      });
    }

    if (["ETIMEDOUT", "ESOCKET", "ECONNREFUSED"].includes(error?.code)) {
      return res.status(502).json({
        success: false,
        message: "Could not reach SMTP server. Check SMTP_HOST/SMTP_PORT/SMTP_SECURE and network access.",
      });
    }

    return res.status(500).json({ success: false, message: error.message });
  }
};
