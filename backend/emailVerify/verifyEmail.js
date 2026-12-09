
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 2525),
  secure: false,

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },

  connectionTimeout: 20000,
  greetingTimeout: 20000,
  socketTimeout: 30000,
});

// Verify SMTP connection
export const verifySMTP = async () => {
  try {
    await transporter.verify();
    console.log("EMAIL SMTP CONNECTED SUCCESSFULLY");
    return true;
  } catch (error) {
    console.error("SMTP CONNECTION ERROR:", error);
    return false;
  }
};

// Send verification email
export const sendVerificationEmail = async (email, link) => {
  try {
    const info = await transporter.sendMail({
      from: `"ECART" <${process.env.EMAIL_FROM}>`,
      to: email,
      subject: "Verify Your ECART Account",

      html: `
        <div style="font-family:Arial;padding:25px">
          <h2>Welcome to ECART!</h2>

          <p>Thank you for registering.</p>

          <p>Please verify your email address.</p>

          <a href="${link}"
             style="
               display:inline-block;
               padding:12px 25px;
               background:#2563eb;
               color:white;
               text-decoration:none;
               border-radius:6px;
             ">
             Verify Email
          </a>

          <p>If you did not create this account,
          please ignore this email.</p>

          <p>Thank you,<br/>ECART Team</p>
        </div>
      `,
    });

    console.log("Verification email sent:", info.messageId);

    return true;
  } catch (error) {
    console.error("VERIFY EMAIL ERROR:", error);
    return false;
  }
};

export default transporter;
