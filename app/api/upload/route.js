
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";


const allowedFolders = [
  "home",
  "about",
  "trainers",
  "programs",
  "memberships",
  "testimonials",
];

export async function POST(request) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 403 }
      );
    }

    const formData = await request.formData();

    const file = formData.get("image");
    const folder = formData.get("folder");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Please select an image.",
        },
        { status: 400 }
      );
    }

    if (!allowedFolders.includes(folder)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid upload folder.",
        },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only JPEG, PNG, WebP and AVIF images are allowed.",
        },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        {
          success: false,
          message: "Image size must not exceed 5MB.",
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: `zengym/${folder}`,
            resource_type: "image",
          },
          (error, uploadResult) => {
            if (error) return reject(error);
            resolve(uploadResult);
          }
        )
        .end(buffer);
    });

    return NextResponse.json(
      {
        success: true,
        message: "Image uploaded successfully.",
        data: {
          url: result.secure_url,
          publicId: result.public_id,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Image upload error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to upload image.",
      },
      { status: 500 }
    );
  }
}


export async function DELETE(request) {
  try {
    await connectDB();

    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 403 }
      );
    }

    const { publicId } = await request.json();

    if (
      !publicId ||
      typeof publicId !== "string" ||
      !publicId.startsWith("zengym/")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid image public ID.",
        },
        { status: 400 }
      );
    }

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });

    if (result.result !== "ok") {
      return NextResponse.json(
        {
          success: false,
          message: "Image not found or already deleted.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Image deleted successfully.",
    });
  } catch (error) {
    console.error("Image deletion error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete image.",
      },
      { status: 500 }
    );
  }
}