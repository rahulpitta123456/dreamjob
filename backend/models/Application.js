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
    skills: {
      type: [String],
      required: true,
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

    // 🧠 AI Fields
    resumeScore: { type: Number, default: null },
    aiFeedback: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Application ||
  mongoose.model("Application", applicationSchema);
