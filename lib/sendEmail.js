
import sgMail from "@sendgrid/mail";

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export default async function sendEmail({
  to,
  subject,
  text,
  html,
}) {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      throw new Error("SendGrid API key is not configured.");
    }

    if (!process.env.SENDGRID_FROM_EMAIL) {
      throw new Error("Sender email is not configured.");
    }

    await sgMail.send({
      to,
      from: process.env.SENDGRID_FROM_EMAIL,
      subject,
      text,
      html,
    });

    return {
      success: true,
      message: "Email sent successfully.",
    };
  } catch (error) {
    console.error(
      "Email sending failed:",
      error.response?.body || error.message
    );

    throw new Error("Unable to send email. Please try again.");
  }
}
