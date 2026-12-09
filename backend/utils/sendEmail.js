
import axios from "axios";

export const sendVerificationEmail = async (email, link) => {
  try {
    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: {
          name: process.env.BREVO_SENDER_NAME,
          email: process.env.BREVO_SENDER_EMAIL,
        },
        to: [{ email }],
        subject: "Verify Your ECART Account",
        htmlContent: `
          <div style="font-family:Arial;padding:20px">
            <h2>Welcome to ECART!</h2>
            <p>Thank you for registering.</p>
            <p>Click below to verify your email:</p>
            <a href="${link}"
              style="background:#2563eb;color:white;
              padding:12px 20px;text-decoration:none;
              border-radius:5px;">
              Verify Email
            </a>
          </div>
        `,
      },
      {
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json",
          accept: "application/json",
        },
      }
    );

    console.log("BREVO SUCCESS:", response.data);

    return response.data;

  } catch (error) {
    console.error(
      "BREVO ERROR:",
      error.response?.data || error.message
    );

    throw error;
  }
};
