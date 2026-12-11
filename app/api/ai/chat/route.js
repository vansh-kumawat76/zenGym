
import { NextResponse } from "next/server";
import openai from "@/lib/openai";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request) {
  try {
    await connectDB();

    // Authentication check
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required. Please login.",
        },
        { status: 401 }
      );
    }

    // Member-only access
    if (user.role !== "member") {
      return NextResponse.json(
        {
          success: false,
          message: "This feature is available only to members.",
        },
        { status: 403 }
      );
    }

    // Request validation
    const body = await request.json();
    const { message } = body;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 1000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid question (maximum 1000 characters).",
        },
        { status: 400 }
      );
    }

    // OpenAI API call
    const response = await openai.responses.create({
      model: "llama-3.3-70b-versatile",
      instructions: `
        You are ZenGym AI Fitness Assistant.

        Your responsibilities:
        - Answer fitness and workout-related questions.
        - Provide general nutrition guidance.
        - Explain exercises and recovery.
        - Encourage safe and healthy fitness habits.
        - Keep answers clear, friendly and easy to understand.

        Safety rules:
        - Do not diagnose medical conditions.
        - Do not prescribe medicines or supplements.
        - Recommend consulting a qualified professional for medical concerns.
        - Never encourage dangerous workouts or extreme diets.
        - If a question is unrelated to fitness, politely redirect the user.
      `,
      input: message.trim(),
      max_output_tokens: 500,
    });

    return NextResponse.json(
      {
        success: true,
        message: "AI response generated successfully.",
        data: {
          reply: response.output_text,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("AI Chat API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to generate an AI response. Please try again.",
      },
      { status: 500 }
    );
  }
}
