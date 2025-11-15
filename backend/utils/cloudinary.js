// utils/cloudinary.js
import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/** Upload buffer → Cloudinary */
export const uploadToCloudinary = (buffer, opts = {}) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: opts.folder || "resumes",
        resource_type: opts.resource_type || "raw",
        public_id: opts.public_id,
        allowed_formats: ["pdf", "docx"],
      },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

/** Unsigned download URL (free plan) */
export const generateDownloadUrl = (publicId, filename) => {
  return cloudinary.url(publicId, {
    resource_type: "raw",
    flags: "attachment",
    attachment_filename: filename,
    fetch_format: "auto",
  });
};

export default cloudinary;