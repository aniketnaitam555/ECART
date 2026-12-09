
import { sendEmail } from "./emailService.js";

export const verifyEmail = async (email, link) => {
  try {
    if (!email || !link) {
      throw new Error("Email and verification link are required");
    }

    const html = `
      <div style="
        font-family:Arial,sans-serif;
        max-width:600px;
        margin:auto;
        padding:25px;
        border:1px solid #e5e7eb;
        border-radius:10px;
      ">

        <h2 style="color:#2563eb;">
          Welcome to ECART!
        </h2>

        <p>Thank you for creating your ECART account.</p>

        <p>Please verify your email address by clicking below.</p>

        <a href="${link}"
          style="
            display:inline-block;
            padding:13px 25px;
            background:#2563eb;
            color:white;
            text-decoration:none;
            border-radius:6px;
            font-weight:bold;
          ">
          Verify Email Address
        </a>

        <p style="margin-top:25px;">
          This verification link expires in 24 hours.
        </p>

        <p>
          If you did not create this account, please ignore this email.
        </p>

        <p>
          Thank you,<br/>
          <strong>ECART Team</strong>
        </p>

      </div>
    `;

    await sendEmail({
      to: email,
      subject: "Verify Your ECART Account",
      html,
      text: `Welcome to ECART. Verify your email here: ${link}`,
    });

    return true;

  } catch (error) {
    console.error("VERIFY EMAIL ERROR:", error.message);
    return false;
  }
};
