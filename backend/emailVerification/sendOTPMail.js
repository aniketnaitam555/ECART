
import { sendEmail } from "./emailService.js";

export const sendOTPMail = async (otp, email) => {
  try {
    if (!otp || !email) {
      throw new Error("OTP and email are required");
    }

    const html = `
      <div style="
        font-family:Arial,sans-serif;
        padding:25px;
        max-width:600px;
        margin:auto;
      ">

        <h2>ECART Password Recovery</h2>

        <p>Your password recovery OTP is:</p>

        <h1 style="color:#2563eb;letter-spacing:5px;">
          ${otp}
        </h1>

        <p>This OTP is valid for 5 minutes.</p>

        <p>Please do not share this OTP with anyone.</p>

        <p>Thank you,<br/>ECART Support</p>

      </div>
    `;

    const result = await sendEmail({
      to: email,
      subject: "Your ECART Password Recovery OTP",
      html,
      text: `Your ECART OTP is ${otp}. It is valid for 5 minutes.`,
    });

    console.log("OTP EMAIL ACCEPTED:", result.messageId);

    return result;

  } catch (error) {
    console.error("OTP EMAIL ERROR:", error.message);
    throw error;
  }
};
