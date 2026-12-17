import User from "@/models/User";
import connectDB from "@/lib/db";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import signupSchema from "@/lib/validations/signupSchema";
import Member from "@/models/Member";
import { isDisposable } from "@/lib/validations/disposableEmail";
export async function POST(request) {
    try {
  await connectDB();
  const body = await request.json();

const validation = signupSchema.safeParse(body);

if (!validation.success) {
  return NextResponse.json(
    {
      success: false,
      message: "Please check your signup details.",
      errors: validation.error.flatten().fieldErrors,
    },
    { status: 400 }
  );
}

const { name, email, phone, password } = validation.data;

  if (isDisposable(email)) {
  return NextResponse.json(
    {
      success: false,
      message: "Temporary or disposable email addresses are not allowed. Please use your personal email address.",
      errors: {
        email: [
          "Disposable email addresses are not allowed.",
        ],
      },
    },
    { status: 400 }
  );
}
  
 const normalizedEmail = email;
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
    email : normalizedEmail,
    phone,
    passwordHash: hashPassword,
    role: "member",
  });
  await Member.create({
  userId: createUser._id,
  membershipStatus: "pending",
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
if(error.code === 11000) {
  return NextResponse.json({
    success : false,
    message : "An account with this email already exists.",
  },
  {status : 409}
)
}
    return NextResponse.json({
        success :false,
        message : "An unexpected errror occurred. Please try agian later.", 
    },
    {status : 500},
)
} 
}