
import transporter from "./mailer.js";

export const verifyEmail = async (token, email) => {
  try {
    const frontendURL = process.env.FRONTEND_URL;

    if (!frontendURL) {
      throw new Error("FRONTEND_URL is missing");
    }

    const verificationLink =
      `${frontendURL.replace(/\/$/, "")}/verify/${encodeURIComponent(token)}`;

    const info = await transporter.sendMail({
      from: `"ECART Support" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Verify Your ECART Email Address",

      text: `Please verify your ECART account: ${verificationLink}`,

      html: `
        <div style="font-family:Arial;padding:25px;">
          <h2>Welcome to ECART!</h2>
          <p>Please verify your email address.</p>
          <a href="${verificationLink}"
             style="background:#2563eb;color:white;padding:12px 20px;
             text-decoration:none;border-radius:5px;">
             Verify Email
          </a>
          <p>This link expires in 24 hours.</p>
          <p>ECART Team</p>
        </div>
      `,
    });

    console.log("Verification Email Sent:", info.messageId);
    return info;

  } catch (error) {
    console.error("VERIFY EMAIL ERROR:", error.message);
    throw error;
  }
};
