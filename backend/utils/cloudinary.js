// utils/cloudinary.js
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET, // optional for unsigned
});

/**
 * Generate clean unsigned download URL (free plan)
 * @param {string} publicId - Full public ID e.g. "resumes/6917e3..."
 * @param {string} filename - Desired download name e.g. "John_Doe_Resume.pdf"
 */
export const generateDownloadUrl = (publicId, filename) => {
  return cloudinary.url(publicId, {
    resource_type: "raw",
    transformation: [
      { flags: "attachment", attachment_filename: filename },
      { fetch_format: "auto" },
    ],
    // No version, no sign_url → clean URL
  });
};

export default cloudinary;