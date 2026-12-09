
import transporter from "./mailer.js";

export const sendOTPMail = async (otp, email) => {
  try {
    if (!otp || !email) {
      throw new Error("OTP and email are required");
    }

    const info = await transporter.sendMail({
      from: `"ECART Support" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Your ECART Verification OTP",

      text: `Your ECART verification OTP is ${otp}. It is valid for 5 minutes.`,

      html: `
        <div style="font-family:Arial;padding:20px;">
          <h2>Welcome to ECART!</h2>
          <p>Your email verification OTP is:</p>

          <h1 style="color:#2563eb;">${otp}</h1>

          <p>This OTP is valid for 5 minutes.</p>
          <p>Please do not share this OTP with anyone.</p>
          <p>Thank you for choosing ECART.</p>
        </div>
      `,
    });

    console.log("OTP Sent Successfully:", info.messageId);
    return info;

  } catch (error) {
    console.error("OTP Email Error:", error.message);
    throw error;
  }
};
