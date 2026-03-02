import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import Admin from "../models/Admin.js";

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

  if (!emailUser || !emailPass) {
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

export const loginAdmin = async (req, res) => {
  try {
    const { email, password, loginType, userId } = req.body;

    if ((loginType || "").toLowerCase() === "user") {
      const providedUserId = (userId || "").trim();
      const providedPassword = (password || "").trim();
      const configuredUserId = getEnvValue(process.env.USER_ID);
      const configuredUserPassword = getEnvValue(process.env.USER_PASSWORD);

      if (!providedUserId || !providedPassword) {
        return res.status(400).json({ success: false, message: "User ID and password are required" });
      }

      if (!configuredUserId || !configuredUserPassword) {
        return res.status(400).json({
          success: false,
          message: "User login is not configured. Set USER_ID and USER_PASSWORD in backend/.env.",
        });
      }

      if (providedUserId !== configuredUserId || providedPassword !== configuredUserPassword) {
        return res.status(401).json({ success: false, message: "Invalid user credentials" });
      }

      const token = jwt.sign(
        { role: "user", userId: configuredUserId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
      );

      return res.json({
        success: true,
        message: "User login successful",
        token,
        user: { userId: configuredUserId, role: "user" },
      });
    }

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { role: "admin", adminId: admin._id, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    return res.json({
      success: true,
      message: "Login successful",
      token,
      admin: { email: admin.email },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const requestPasswordReset = async (req, res) => {
  try {
    const email = (req.body?.email || "").trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.json({
        success: true,
        message: "If an account exists with this email, a reset link has been sent.",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenHash = crypto.createHash("sha256").update(resetToken).digest("hex");
    admin.resetPasswordToken = resetTokenHash;
    admin.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await admin.save();

    const frontendBase = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetUrl = `${frontendBase}/reset-password?token=${resetToken}`;
    const { emailUser, transporter } = createSmtpTransport();

    await transporter.verify();
    await transporter.sendMail({
      from: `"Certificate Admin Team" <${emailUser}>`,
      to: admin.email,
      subject: "Password Reset Request",
      html: `
        <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.6;">
          <h2 style="margin: 0 0 12px; color: #0f766e;">Reset Your Password</h2>
          <p>We received a request to reset your admin password.</p>
          <p>This link will expire in <strong>15 minutes</strong>.</p>
          <p>
            <a href="${resetUrl}" style="display: inline-block; margin-top: 8px; background: #0f766e; color: #ffffff; padding: 10px 14px; border-radius: 6px; text-decoration: none;">
              Reset Password
            </a>
          </p>
          <p style="margin-top: 14px; font-size: 13px; color: #475569;">If you did not request this, you can ignore this email.</p>
        </div>
      `,
    });

    return res.json({
      success: true,
      message: "If an account exists with this email, a reset link has been sent.",
    });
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
        message: "Could not reach SMTP server. Check SMTP settings and network access.",
      });
    }

    return res.status(500).json({ success: false, message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const token = (req.body?.token || "").trim();
    const password = (req.body?.password || "").trim();

    if (!token || !password) {
      return res.status(400).json({ success: false, message: "Token and password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const resetTokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const admin = await Admin.findOne({
      resetPasswordToken: resetTokenHash,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!admin) {
      return res.status(400).json({ success: false, message: "Reset token is invalid or expired" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    admin.password = hashedPassword;
    admin.resetPasswordToken = null;
    admin.resetPasswordExpires = null;
    await admin.save();

    return res.json({ success: true, message: "Password reset successful. Please login." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
