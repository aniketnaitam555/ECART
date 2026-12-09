
const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.EMAIL_FROM;

    if (!apiKey) {
      throw new Error("BREVO_API_KEY is missing");
    }

    if (!senderEmail) {
      throw new Error("EMAIL_FROM is missing");
    }

    if (!to || !subject || !html) {
      throw new Error("Email recipient, subject and HTML are required");
    }

    const response = await fetch(BREVO_API_URL, {
      method: "POST",

      headers: {
        "accept": "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },

      body: JSON.stringify({
        sender: {
          name: "ECART Support",
          email: senderEmail,
        },

        to: [
          {
            email: to,
          },
        ],

        subject,
        htmlContent: html,
        textContent: text || "",
      }),
    });

    const responseData = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("BREVO API ERROR:", {
        status: response.status,
        message: responseData.message || "Email delivery request failed",
        code: responseData.code,
      });

      throw new Error(
        responseData.message || `Brevo API error: ${response.status}`
      );
    }

    console.log("ECART EMAIL ACCEPTED BY BREVO:", {
      messageId: responseData.messageId,
      recipient: to,
    });

    return responseData;

  } catch (error) {
    console.error("EMAIL SERVICE ERROR:", error.message);
    throw error;
  }
};
