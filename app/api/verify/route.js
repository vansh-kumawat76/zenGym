
import { NextResponse } from "next/server";
import axios from "axios";

export async function POST(request) {
  try {
    const { captchaToken } = await request.json();

    if (!captchaToken) {
      return NextResponse.json(
        {
          success: false,
          message: "CAPTCHA token is required.",
        },
        { status: 400 }
      );
    }

    const secretKey = process.env.RECAPTCHA_SECRET_KEY;

    if (!secretKey) {
      return NextResponse.json(
        {
          success: false,
          message: "CAPTCHA configuration is missing.",
        },
        { status: 500 }
      );
    }

    // Verify CAPTCHA token with Google using Axios
    const googleResponse = await axios.post(
      "https://www.google.com/recaptcha/api/siteverify",
      new URLSearchParams({
        secret: secretKey,
        response: captchaToken,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    if (!googleResponse.data.success) {
      return NextResponse.json(
        {
          success: false,
          message: "CAPTCHA verification failed. Please try again.",
        },
        { status: 400 }
      );
    }

    const response = NextResponse.json(
      {
        success: true,
        message: "CAPTCHA verified successfully.",
      },
      { status: 200 }
    );

    response.cookies.set("captcha_verified", "true", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error(
      "CAPTCHA Verification Error:",
      error.response?.data || error.message
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify CAPTCHA. Please try again.",
      },
      { status: 500 }
    );
  }
}
