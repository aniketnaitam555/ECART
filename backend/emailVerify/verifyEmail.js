
import nodemailer from "nodemailer";
import "dotenv/config";

// Create transporter only once and reuse it
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,

  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASSWORD,
  },

  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 20000,

  pool: true,
  maxConnections: 2,
  maxMessages: 100,
});

export const verifyEmail = async (token, email) => {
  try {
    if (!process.env.MAIL_USER || !process.env.MAIL_PASSWORD) {
      throw new Error("Email credentials are missing");
    }

    const frontendURL = process.env.FRONTEND_URL;

    if (!frontendURL) {
      throw new Error("FRONTEND_URL is missing");
    }

    const verificationLink =
      `${frontendURL.replace(/\/$/, "")}/verify/${encodeURIComponent(token)}`;

    const mailConfigurations = {
      from: `"ECART Support" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Verify Your ECART Email Address",

      text: `
Welcome to ECART!

Please verify your email using this link:
${verificationLink}

This verification link expires in 24 hours.

Thank you,
ECART Team
      `,

      html: `
        <div style="font-family:Arial,sans-serif;padding:25px;">
          <h2>Welcome to ECART!</h2>

          <p>Thank you for registering with us.</p>

          <p>Please verify your email address by clicking below.</p>

          <a href="${verificationLink}"
             style="
               display:inline-block;
               background:#2563eb;
               color:white;
               padding:12px 20px;
               text-decoration:none;
               border-radius:5px;
             ">
             Verify Email
          </a>

          <p>This verification link expires in 24 hours.</p>

          <p>Thank you,<br/>ECART Team</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailConfigurations);

    console.log("Verification email sent:", info.messageId);

    return info;

  } catch (error) {
    console.error("VERIFY EMAIL ERROR:", error.message);
    throw error;
  }
};
