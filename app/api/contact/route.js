
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Contact from "@/models/Contact";
import contactSchema from "@/lib/validations/contactSchema";
import sendEmail from "@/lib/sendEmail";


export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();

    const validation = contactSchema.safeParse(body);

    if (!validation.success) {
      const fieldErrors = {};

      validation.error.issues.forEach((issue) => {
        const field = issue.path[0];

        if (field) {
          fieldErrors[field] = issue.message;
        }
      });

      return NextResponse.json(
        {
          success: false,
          message: "Please check your input fields.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const contact = await Contact.create(validation.data);

    // Send admin notification email
try {
  await sendEmail({
    to: process.env.ADMIN_EMAIL,
    subject: "New Contact Message - ZenGym",
    text: `
New contact message received.

Name: ${contact.name}
Email: ${contact.email}
Subject: ${contact.subject}

Message:
${contact.message}
    `,
    html: `
      <h2>New Contact Message - ZenGym</h2>
      <p><strong>Name:</strong> ${contact.name}</p>
      <p><strong>Email:</strong> ${contact.email}</p>
      <p><strong>Subject:</strong> ${contact.subject}</p>
      <p><strong>Message:</strong></p>
      <p>${contact.message}</p>
    `,
  });
} catch (emailError) {
  console.error("Contact notification email failed:", emailError.message);
}

    return NextResponse.json(
      {
        success: true,
        message: "Your message has been submitted successfully.",
        data: {
          id: contact._id,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again later.",
      },
      { status: 500 }
    );
  }
}
