
import nodemailer from "nodemailer";
import "dotenv/config";

export const sendOTPMail = async (otp, email) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASSWORD,
      },
    });

    const mailConfigurations = {
      from: `"ECART Support" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Verify Your ECART Email",
      text: `Your ECART verification OTP is ${otp}. It is valid for 5 minutes.`,
      html: `
        <div style="font-family: Arial; padding: 20px;">
          <h2>Welcome to ECART!</h2>
          <p>Your email verification OTP is:</p>
          <h1 style="color: #2563eb;">${otp}</h1>
          <p>This OTP is valid for 5 minutes.</p>
          <p>Please do not share this OTP with anyone.</p>
          <p>Thank you for choosing ECART.</p>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailConfigurations);

    console.log("OTP Sent Successfully:", info.messageId);

    return info;

  } catch (error) {
    console.error("OTP Email Error:", error.message);
    throw error;
  }
};
