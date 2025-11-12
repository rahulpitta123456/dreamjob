import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, required: true },
    employmentType: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      required: true,
    },
    salaryRange: { type: String },
    experienceRequired: { type: String },
    skills: [String],
    description: { type: String, required: true },
    postedBy: { type: String, required: true }, // Admin email
  },
  { timestamps: true }
);

// ✅ Prevent OverwriteModelError on Nodemon reloads
const Job = mongoose.models.Job || mongoose.model("Job", jobSchema);

export default Job;
