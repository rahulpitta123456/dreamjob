// models/Application.js
import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    resumeUrl: {
      type: String,
      required: true,
    },
    resumeText: {
      type: String,
      required: true,
      maxlength: 50000, // Prevent huge resumes
    },
    skills: {
      type: [String],
      required: true,
      default: [],
    },
    coverLetter: { type: String, default: "" },
    alternateEmail: { type: String, trim: true },
    alternatePhone: { type: String, trim: true },
    status: {
      type: String,
      enum: ["Applied", "Under Review", "Shortlisted", "Accepted", "Rejected"],
      default: "Applied",
    },
    appliedAt: { type: Date, default: Date.now },

    // AI FIELDS (MATCH GEMINI OUTPUT)
    resumeScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    aiFeedback: {
      type: String,
      default: "",
    },
    aiStrengths: {
      type: [String],
      default: [],
    },
    aiGaps: {
      type: [String],
      default: [],
    },
    aiRecommendation: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for fast admin queries
applicationSchema.index({ job: 1, status: 1 });
applicationSchema.index({ resumeScore: -1 });
applicationSchema.index({ user: 1, appliedAt: -1 });

export default mongoose.models.Application || mongoose.model("Application", applicationSchema);