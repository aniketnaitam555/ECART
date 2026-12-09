
import nodemailer from "nodemailer";
import "dotenv/config";

if (!process.env.MAIL_USER || !process.env.MAIL_PASSWORD) {
  console.warn("ECART: Gmail credentials are missing");
}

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

export default transporter;
