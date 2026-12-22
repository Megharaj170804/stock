/**
 * StockEase – Express API Server
 * Handles the Contact Us form submissions via Nodemailer.
 *
 * Usage:
 *   1. Fill in the .env file at the project root with real SMTP credentials.
 *   2. cd server && npm install
 *   3. node index.js  (or: npm run dev)
 *
 * The Vite dev server proxies /api → http://localhost:3001 automatically.
 */

require("dotenv").config({ path: "../.env" }); // load from project root .env
const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3001;

/* ── Middleware ── */
app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:8080", "http://localhost:5173", "http://localhost:3000"],
    methods: ["POST", "GET"],
  })
);

/* ── Nodemailer transporter ── */
const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST   || "smtp.gmail.com",
  port:   parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true", // true for port 465
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/* ── Verify SMTP connection on startup ── */
transporter.verify((error) => {
  if (error) {
    console.error("❌  SMTP connection failed:", error.message);
    console.error("    → Check your .env SMTP_* credentials and try again.");
  } else {
    console.log("✅  SMTP server connected. Ready to send emails.");
  }
});

/* ── POST /api/contact ─────────────────────────────────────────────────────── */
app.post("/api/contact", async (req, res) => {
  const { name, email, subject, message } = req.body;

  // Basic validation
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, error: "All fields are required." });
  }

  // Simple email regex guard
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, error: "Invalid email address." });
  }

  try {
    // ── Email to admin / business owner ─────────────────────────────────────
    await transporter.sendMail({
      from:    process.env.SMTP_FROM || `StockEase <${process.env.SMTP_USER}>`,
      to:      process.env.SMTP_TO,
      replyTo: email,
      subject: `[StockEase Contact] ${subject} — from ${name}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 32px; border-radius: 16px;">
          <div style="background: #006194; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
            <h1 style="color: white; margin: 0; font-size: 22px; font-weight: 800;">📬 New Contact Form Submission</h1>
            <p style="color: rgba(255,255,255,0.75); margin: 8px 0 0; font-size: 13px;">StockEase — Contact Us Page</p>
          </div>
          <div style="background: white; border-radius: 12px; padding: 24px; border: 1px solid #e2e8f0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 12px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; width: 120px;">Name</td>
                <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #0f172a; font-weight: 600;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 12px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em;">Email</td>
                <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #006194;"><a href="mailto:${email}" style="color: #006194; text-decoration: none;">${email}</a></td>
              </tr>
              <tr>
                <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 12px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em;">Subject</td>
                <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #0f172a; font-weight: 600;">${subject}</td>
              </tr>
              <tr>
                <td style="padding: 16px 0 0; font-size: 12px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; vertical-align: top;">Message</td>
                <td style="padding: 16px 0 0; font-size: 14px; color: #334155; line-height: 1.7;">${message.replace(/\n/g, "<br>")}</td>
              </tr>
            </table>
          </div>
          <p style="margin-top: 16px; font-size: 12px; color: #94a3b8; text-align: center;">
            Sent from StockEase Contact Form · Reply directly to this email to respond to ${name}.
          </p>
        </div>
      `,
    });

    // ── Auto-reply to the sender ─────────────────────────────────────────────
    await transporter.sendMail({
      from:    process.env.SMTP_FROM || `StockEase <${process.env.SMTP_USER}>`,
      to:      email,
      subject: `We received your message — StockEase`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 32px; border-radius: 16px;">
          <div style="background: #006194; border-radius: 12px; padding: 24px; margin-bottom: 24px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 800;">StockEase ✓</h1>
          </div>
          <div style="background: white; border-radius: 12px; padding: 28px; border: 1px solid #e2e8f0;">
            <h2 style="color: #0f172a; margin: 0 0 12px; font-size: 18px;">Hi ${name}, we got your message!</h2>
            <p style="color: #64748b; font-size: 14px; line-height: 1.7; margin: 0 0 16px;">
              Thank you for reaching out to the StockEase team. We've received your message about <strong>"${subject}"</strong> and will get back to you within 24 hours on business days.
            </p>
            <div style="background: #f8fafc; border-radius: 8px; padding: 16px; border: 1px solid #e2e8f0; margin: 20px 0;">
              <p style="margin: 0; font-size: 13px; color: #94a3b8; font-style: italic;">Your message: "${message.slice(0, 150)}${message.length > 150 ? "..." : ""}"</p>
            </div>
            <p style="color: #64748b; font-size: 14px; line-height: 1.7;">
              In the meantime, feel free to explore the platform or check our FAQs on the Contact page.
            </p>
          </div>
          <p style="margin-top: 16px; font-size: 12px; color: #94a3b8; text-align: center;">
            StockEase — Smart Inventory Management · Walchand Institute of Technology, Solapur
          </p>
        </div>
      `,
    });

    console.log(`📧  Contact form email sent — from: ${email}, subject: ${subject}`);
    res.json({ success: true, message: "Email sent successfully." });

  } catch (err) {
    console.error("❌  Failed to send email:", err);
    res.status(500).json({ success: false, error: "Failed to send email. Please try again later." });
  }
});

/* ── Health check ── */
app.get("/api/health", (_, res) => res.json({ status: "ok", time: new Date().toISOString() }));

/* ── Start ── */
app.listen(PORT, () => {
  console.log(`🚀  StockEase API server running on http://localhost:${PORT}`);
});
