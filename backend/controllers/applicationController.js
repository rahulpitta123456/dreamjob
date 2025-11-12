// backend/controllers/applicationController.js
import fs from "fs";
import extractTextFromResume from "../utils/extractTextFromResume.js";
import { runGeminiPrompt } from "../utils/geminiClient.js";
import cloudinary from "../utils/cloudinary.js";
import Application from "../models/Application.js";
import User from "../models/User.js";
import Job from "../models/Job.js";

export const applyForJob = async (req, res) => {
  try {
    const userId = req.user.id;
    const jobId = req.params.jobId;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!req.file) return res.status(400).json({ message: "Resume file is required" });

    const localFilePath = req.file.path;

// ✅ Extract resume text first
const resumeText = await extractTextFromResume(localFilePath);
console.log(resumeText); // ← fixed typo

// ✅ Upload to Cloudinary
const uploaded = await cloudinary.uploader.upload(localFilePath, {
  folder: "resumes",
  resource_type: "auto",
});
const resumeUrl = uploaded.secure_url;


    // ✅ Cleanup local file
    fs.unlinkSync(localFilePath);

    // ✅ Skills
    let skills = [];
    if (req.body.skills) skills = req.body.skills.split(",").map((s) => s.trim());
    else if (user.skills) skills = user.skills;

    if (!skills.length) return res.status(400).json({ message: "Skills are required" });

    // ✅ Build AI prompt
    const prompt = `
You are an HR assistant. Analyze this resume for the following job.

Job Title: ${job.title}
Job Description: ${job.description}

Resume:
${resumeText}

Return ONLY JSON:
{
  "score": <number between 0 and 100>,
  "feedback": "<brief HR-style feedback>"
}
`;

    // ✅ Run AI analysis
    const aiResponse = await runGeminiPrompt(prompt);

    let score = null;
    let feedback = "";
    try {
      const parsed = JSON.parse(aiResponse);
      score = parsed.score;
      feedback = parsed.feedback;
    } catch {
      console.warn("⚠️ Could not parse AI output:", aiResponse);
    }

    // ✅ Create application
    const application = await Application.create({
      user: userId,
      job: jobId,
      resumeUrl,
      skills,
      coverLetter: req.body.coverLetter || "",
      alternateEmail: req.body.alternateEmail || user.email,
      alternatePhone: req.body.alternatePhone || user.phone,
      resumeScore: score,
      aiFeedback: feedback,
    });

    // ✅ Return safe application data (without AI fields)
    const safeApplication = {
      id: application._id,
      user: application.user,
      job: application.job,
      resumeUrl: application.resumeUrl,
      skills: application.skills,
      coverLetter: application.coverLetter,
      status: application.status,
      appliedAt: application.appliedAt,
    };

    return res.status(201).json({
      message: "Application submitted successfully",
      application: safeApplication,
    });
  } catch (error) {
    console.error("❌ Error in applyForJob:", error.message || error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};


// Get user's applications
export const getUserApplications = async (req, res) => {
  try {
    const applications = await Application.find({ user: req.user.id })
      .populate("job")
      .sort({ createdAt: -1 });

    const filtered = applications.map((app) => ({
      id: app._id,
      job: app.job,
      resumeUrl: app.resumeUrl,
      skills: app.skills,
      status: app.status,
      appliedAt: app.appliedAt,
    }));

    return res.status(200).json(filtered);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Admin: Get all applications
export const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate("user")
      .populate("job")
      .sort({ createdAt: -1 });

    return res.status(200).json(applications);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Update application status
export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(id, { status }, { new: true });

    if (!application) return res.status(404).json({ message: "Application not found" });

    return res.status(200).json({ message: "Status updated", application });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
