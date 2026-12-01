import User from "@/models/User";
import connectDB from "@/lib/db";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
export async function POST(request) {
    try {
  await connectDB();
  const { name, email, phone, password } = await request.json();

  if(!name || !email || !phone || !password) {
    return NextResponse.json({
        success : false,
        message : "Please provide all required fileds.",
    },
    {status : 400},
)
  }
 const normalizedEmail = email.trim().toLowerCase();
  const existUser = await User.findOne({ email : normalizedEmail });

  if (existUser) {
    return NextResponse.json(
      {
        success: false,
        message: "An account with this email already exists.",
      },
      { status: 409 },
    );
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const createUser = await User.create({
    name,
    email,
    phone,
    passwordHash: hashPassword,
    role: "member",
  });
  if (createUser) {
    return NextResponse.json(
      {
        success: true,
        message: "Signup has been created successfully.",
      },
      { status: 201 },
    );
  }
}
catch(error) {
    console.error("Signup error:", error);

    return NextResponse.json({
        success :false,
        message : "An unexpected errror occurred. Please try agian later.", 
    },
    {status : 500},
)
} 
}