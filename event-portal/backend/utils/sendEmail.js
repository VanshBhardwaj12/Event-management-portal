const nodemailer = require('nodemailer');

// Best-effort email sender. If SMTP env vars are not configured, this quietly
// logs and no-ops instead of throwing — so registration never fails just
// because email hasn't been set up yet.
let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

async function sendEmail({ to, subject, html }) {
  const t = getTransporter();
  if (!t) {
    console.log(`[email skipped — SMTP not configured] would have sent "${subject}" to ${to}`);
    return { skipped: true };
  }
  try {
    await t.sendMail({
      from: process.env.SMTP_FROM || `"Vertex Events" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    return { skipped: false };
  } catch (err) {
    console.error('Email send failed:', err.message);
    return { skipped: true, error: err.message };
  }
}

module.exports = sendEmail;
