
const fs = require("fs");
const path = require("path");
const { loadEnvConfig } = require("@next/env");
const { v2: cloudinary } = require("cloudinary");

// Load environment variables from .env.local
loadEnvConfig(process.cwd());

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const folderPath = path.join(
  process.cwd(),
  "public",
  "images",
);

const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp", ".avif"];

async function uploadImages() {
  try {
    const files = fs.readdirSync(folderPath).filter((file) =>
      allowedExtensions.includes(path.extname(file).toLowerCase())
    );

    console.log(`Found ${files.length} home images.`);

    for (const file of files) {
      const filePath = path.join(folderPath, file);

      const result = await cloudinary.uploader.upload(filePath, {
        folder: "zengym/about",
        resource_type: "image",
        use_filename: true,
        unique_filename: true,
      });

      console.log("Uploaded:", file);
      console.log("URL:", result.secure_url);
      console.log("Public ID:", result.public_id);
      console.log("--------------------------------");
    }

    console.log("Home images upload completed.");
  } catch (error) {
    console.error("Upload failed:", error.message);
  }
}

uploadImages();
