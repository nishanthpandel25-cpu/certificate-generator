import fs from "fs";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";

const formatIssueDate = (issueDate) => new Date(issueDate).toLocaleDateString();

const renderCommonFooter = ({ doc, qrImage, certificateId }) => {
  doc.image(qrImage, 650, 325, { fit: [110, 110] });
  doc
    .fontSize(10)
    .fillColor("#6b7280")
    .text("Scan to verify", 655, 438, { width: 100, align: "center" });

  doc
    .fontSize(12)
    .fillColor("#374151")
    .text(`Certificate ID: ${certificateId}`, 88, 474);
};

const drawClassicTemplate = ({ doc, name, event, issueDate, certificateId, qrImage }) => {
  doc.rect(0, 0, 842, 595).fill("#f8f6f1");
  doc
    .rect(22, 22, 798, 551)
    .lineWidth(4)
    .stroke("#a67c2e");
  doc
    .rect(34, 34, 774, 527)
    .lineWidth(1.4)
    .stroke("#d4b36a");

  doc
    .polygon([22, 22], [180, 22], [22, 180])
    .fill("#efe2c6");
  doc
    .polygon([820, 573], [662, 573], [820, 415])
    .fill("#efe2c6");

  doc.circle(421, 86, 33).fillAndStroke("#d4af37", "#8c6d1f");
  doc.circle(421, 86, 24).fillAndStroke("#f8e08d", "#8c6d1f");
  doc
    .fontSize(11)
    .fillColor("#5c460e")
    .text("AWARD", 397, 81, { width: 48, align: "center" });

  doc
    .fontSize(18)
    .fillColor("#8c6d1f")
    .text("CERTIFICATE", 0, 150, { align: "center" });

  doc
    .fontSize(15)
    .fillColor("#8c6d1f")
    .text("OF APPRECIATION", 0, 174, { align: "center" });

  doc
    .fontSize(12)
    .fillColor("#6b7280")
    .text("This certificate is proudly presented to", 0, 222, { align: "center" });

  doc
    .fontSize(44)
    .fillColor("#1f2937")
    .text(name, 0, 250, { align: "center" });

  doc
    .moveTo(230, 307)
    .lineTo(612, 307)
    .lineWidth(1)
    .stroke("#c8b17a");

  doc
    .fontSize(14)
    .fillColor("#4b5563")
    .text(`For successfully participating in ${event}`, 0, 330, { align: "center" });

  doc
    .fontSize(12)
    .fillColor("#374151")
    .text(`Issue Date: ${formatIssueDate(issueDate)}`, 88, 452);

  doc
    .fontSize(12)
    .fillColor("#6b7280")
    .text("Authorized by CertifyPro", 640, 455, { width: 140, align: "center" });

  doc
    .moveTo(645, 445)
    .lineTo(775, 445)
    .lineWidth(0.7)
    .stroke("#a3a3a3");

  renderCommonFooter({ doc, qrImage, certificateId });
};

const drawModernTemplate = ({ doc, name, event, issueDate, certificateId, qrImage }) => {
  doc.rect(0, 0, 842, 595).fill("#eff6ff");
  doc.rect(0, 0, 260, 595).fill("#0f172a");
  doc.rect(260, 0, 582, 80).fill("#0ea5e9");
  doc.rect(260, 80, 582, 6).fill("#22d3ee");

  doc
    .fontSize(24)
    .fillColor("#e2e8f0")
    .text("CERTIFYPRO", 46, 64);
  doc
    .fontSize(10)
    .fillColor("#94a3b8")
    .text("Digital Certificate Suite", 46, 94);

  doc
    .fontSize(28)
    .fillColor("#ffffff")
    .text("CERTIFICATE OF COMPLETION", 275, 28);

  doc
    .fontSize(13)
    .fillColor("#334155")
    .text("This certifies that", 292, 168);

  doc
    .fontSize(46)
    .fillColor("#0f172a")
    .text(name, 292, 195, { width: 500 });

  doc
    .moveTo(292, 255)
    .lineTo(760, 255)
    .lineWidth(1)
    .stroke("#94a3b8");

  doc
    .fontSize(16)
    .fillColor("#1e293b")
    .text(`has successfully participated in ${event}`, 292, 280, { width: 500 });

  doc
    .fontSize(12)
    .fillColor("#475569")
    .text(`Issue Date: ${formatIssueDate(issueDate)}`, 292, 365)
    .text("Issued by CertifyPro", 292, 390);

  doc
    .moveTo(292, 448)
    .lineTo(500, 448)
    .lineWidth(0.8)
    .stroke("#94a3b8");
  doc
    .fontSize(11)
    .fillColor("#64748b")
    .text("Authorized Signature", 292, 452);

  renderCommonFooter({ doc, qrImage, certificateId });
};

const drawMinimalTemplate = ({ doc, name, event, issueDate, certificateId, qrImage }) => {
  doc.rect(0, 0, 842, 595).fill("#ffffff");
  doc
    .rect(50, 50, 742, 495)
    .lineWidth(1)
    .stroke("#d1d5db");

  doc
    .fontSize(14)
    .fillColor("#6b7280")
    .text("CERTIFICATE", 0, 95, { align: "center" });
  doc
    .fontSize(30)
    .fillColor("#111827")
    .text("Achievement", 0, 120, { align: "center" });

  doc
    .fontSize(12)
    .fillColor("#6b7280")
    .text("Presented to", 0, 195, { align: "center" });

  doc
    .fontSize(42)
    .fillColor("#0f172a")
    .text(name, 0, 220, { align: "center" });

  doc
    .moveTo(250, 278)
    .lineTo(592, 278)
    .lineWidth(0.8)
    .stroke("#d1d5db");

  doc
    .fontSize(14)
    .fillColor("#374151")
    .text(`for participation in ${event}`, 0, 305, { align: "center" });

  doc
    .fontSize(12)
    .fillColor("#4b5563")
    .text(`Date: ${formatIssueDate(issueDate)}`, 90, 452)
    .text("CertifyPro", 90, 474);

  doc
    .moveTo(610, 445)
    .lineTo(760, 445)
    .lineWidth(0.8)
    .stroke("#9ca3af");
  doc
    .fontSize(11)
    .fillColor("#6b7280")
    .text("Signature", 654, 452, { width: 70, align: "center" });

  renderCommonFooter({ doc, qrImage, certificateId });
};

const drawPremiumTemplate = ({ doc, name, event, issueDate, certificateId, qrImage }) => {
  doc.rect(0, 0, 842, 595).fill("#0b1020");
  doc
    .rect(28, 28, 786, 539)
    .lineWidth(2.8)
    .stroke("#f59e0b");
  doc
    .rect(40, 40, 762, 515)
    .lineWidth(1)
    .stroke("#fcd34d");

  doc.circle(120, 120, 84).fill("#111827");
  doc.circle(120, 120, 82).lineWidth(2).stroke("#fbbf24");
  doc
    .fontSize(13)
    .fillColor("#fcd34d")
    .text("EXCELLENCE", 76, 114);

  doc
    .fontSize(18)
    .fillColor("#fcd34d")
    .text("CERTIFICATE OF RECOGNITION", 0, 122, { align: "center" });

  doc
    .fontSize(12)
    .fillColor("#cbd5e1")
    .text("This recognizes the achievement of", 0, 205, { align: "center" });

  doc
    .fontSize(48)
    .fillColor("#ffffff")
    .text(name, 0, 232, { align: "center" });

  doc
    .moveTo(220, 295)
    .lineTo(622, 295)
    .lineWidth(1.2)
    .stroke("#f59e0b");

  doc
    .fontSize(15)
    .fillColor("#e2e8f0")
    .text(`for outstanding participation in ${event}`, 0, 320, { align: "center" });

  doc
    .fontSize(12)
    .fillColor("#e2e8f0")
    .text(`Issued on ${formatIssueDate(issueDate)}`, 88, 452)
    .text("CertifyPro Awards Board", 88, 474);

  doc
    .fontSize(12)
    .fillColor("#f8fafc")
    .text("Executive Signatory", 622, 452, { width: 160, align: "center" });
  doc
    .moveTo(632, 445)
    .lineTo(772, 445)
    .lineWidth(0.7)
    .stroke("#fcd34d");

  renderCommonFooter({ doc, qrImage, certificateId });
};

export const generateCertificatePdf = async ({
  name,
  event,
  template = "classic",
  issueDate,
  certificateId,
  verifyUrl,
  outputPath,
}) => {
  const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 40 });

  const pdfGenerationPromise = new Promise((resolve, reject) => {
    const stream = doc.pipe(fs.createWriteStream(outputPath));
    stream.on("finish", resolve);
    stream.on("error", reject);
  });

  const qrDataUrl = await QRCode.toDataURL(verifyUrl);
  const qrImage = Buffer.from(qrDataUrl.replace(/^data:image\/png;base64,/, ""), "base64");
  const templateId = String(template || "classic").toLowerCase();

  if (templateId === "modern") {
    drawModernTemplate({ doc, name, event, issueDate, certificateId, qrImage });
  } else if (templateId === "minimal") {
    drawMinimalTemplate({ doc, name, event, issueDate, certificateId, qrImage });
  } else if (templateId === "premium") {
    drawPremiumTemplate({ doc, name, event, issueDate, certificateId, qrImage });
  } else {
    drawClassicTemplate({ doc, name, event, issueDate, certificateId, qrImage });
  }

  doc.end();

  await pdfGenerationPromise;
};
