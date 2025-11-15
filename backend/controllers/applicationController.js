// controllers/applicationController.js
import path from "path";
import fs from "fs";
import extractTextFromResume from "../utils/extractTextFromResume.js";
import { runGeminiPrompt } from "../utils/geminiClient.js";
import cloudinary from "../utils/cloudinary.js";
import Application from "../models/Application.js";
import User from "../models/User.js";
import Job from "../models/Job.js";

// APPLY FOR JOB
// e// controllers/applicationController.js
// import path from "path";
// import fs from "fs";
// import extractTextFromResume from "../utils/extractTextFromResume.js";
// import { runGeminiPrompt } from "../utils/geminiClient.js";
// import cloudinary from "../utils/cloudinary.js";
// import Application from "../models/Application.js";
// import User from "../models/User.js";
// import Job from "../models/Job.js";

export const applyForJob = async (req, res) => {
  let uploaded = null; // <-- Declare here

  try {
    const userId = req.user.id;
    const jobId = req.params.jobId;

    // 1. Check job
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    // 2. Check user
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // 3. Check duplicate
    const existing = await Application.findOne({ user: userId, job: jobId });
    if (existing) {
      return res.status(400).json({
        message: "Already applied",
        applicationId: existing._id,
        status: existing.status,
      });
    }

    // 4. Validate file
    if (!req.file) return res.status(400).json({ message: "Resume required" });

    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    if (![".pdf", ".docx"].includes(ext)) {
      fs.unlinkSync(filePath);
      return res.status(400).json({ message: "Only PDF/DOCX allowed" });
    }

    // 5. Extract text
    const resumeText = await extractTextFromResume(filePath);
    if (!resumeText || resumeText.length < 50) {
      fs.unlinkSync(filePath);
      return res.status(400).json({ message: "Resume unreadable" });
    }

    // 6. UPLOAD TO CLOUDINARY (THIS WAS MISSING!)
    uploaded = await cloudinary.uploader.upload(filePath, {
      folder: "resumes",
      resource_type: "raw",
      public_id: `${userId}-${jobId}-${Date.now()}`,
    });

    // Clean up local file
    fs.unlinkSync(filePath);

    // 7. Token limit
    const maxChars = 4000 * 4;
    const resumeTextForAI = resumeText.length > maxChars
      ? resumeText.substring(0, maxChars) + " ..."
      : resumeText;

    const actualTokens = Math.ceil(resumeTextForAI.length / 4);

    // 8. AI Prompt
    const aiPrompt = `
JOB: ${job.title}
REQUIRED SKILLS: ${job.skills?.join(", ") || "None"}
RESUME TEXT (${actualTokens} tokens): ${resumeTextForAI}

Return ONLY valid JSON:
{
  "matchScore": 88,
  "strengths": ["React", "Node.js"],
  "gaps": ["AWS"],
  "recommendation": "Strong candidate"
}
`;

    const aiResult = await runGeminiPrompt(aiPrompt);
    let ai = { matchScore: 0, strengths: [], gaps: [], recommendation: "AI unavailable" };

    if (aiResult) {
      try {
        let jsonStr = aiResult.replace(/```json/g, "").replace(/```/g, "").trim();
        const start = jsonStr.indexOf("{");
        const end = jsonStr.lastIndexOf("}") + 1;
        if (start === -1 || end === 0) throw new Error("No JSON");
        jsonStr = jsonStr.substring(start, end);
        const parsed = JSON.parse(jsonStr);

        ai = {
          matchScore: Math.min(100, Math.max(0, Number(parsed.matchScore) || 0)),
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 5) : [],
          gaps: Array.isArray(parsed.gaps) ? parsed.gaps.slice(0, 5) : [],
          recommendation: String(parsed.recommendation || "").substring(0, 150),
        };
      } catch (e) {
        console.warn("AI JSON parse failed:", e.message);
        ai.recommendation = "AI parse error";
      }
    }

    // 9. Fallback: Keyword match
    if (ai.matchScore === 0) {
      const jobSkills = (job.skills || []).map(s => s.toLowerCase());
      const resumeLower = resumeText.toLowerCase();
      const matched = jobSkills.filter(skill => {
        const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        return regex.test(resumeLower);
      });
      ai.matchScore = jobSkills.length > 0 ? Math.round((matched.length / jobSkills.length) * 100) : 50;
      ai.strengths = matched;
      ai.recommendation = `Keyword match: ${ai.matchScore}%`;
    }

    // 10. Skills from form or user
    const skills = req.body.skills
      ? req.body.skills.split(",").map(s => s.trim()).filter(Boolean)
      : user.skills || [];

    // 11. Create Application
    const application = await Application.create({
      user: userId,
      job: jobId,
      resumeUrl: uploaded.secure_url,     // Now defined
      publicId: uploaded.public_id,       // For download
      resumeText,
      skills,
      coverLetter: req.body.coverLetter || "",
      alternateEmail: req.body.alternateEmail || user.email,
      alternatePhone: req.body.alternatePhone || user.phone,
      resumeScore: ai.matchScore,
      aiFeedback: ai.recommendation,
      aiStrengths: ai.strengths,
      aiGaps: ai.gaps,
      aiRecommendation: ai.recommendation,
    });

    return res.status(201).json({
      message: "Applied with AI review",
      application: {
        id: application._id,
        job: { title: job.title, company: job.company },
        resumeUrl: application.resumeUrl,
        resumeScore: application.resumeScore,
        aiRecommendation: application.aiRecommendation,
        status: application.status,
      },
    });
  } catch (err) {
    console.error("Apply error:", err);
    if (req.file?.path && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch {}
    }
    return res.status(500).json({ message: "Server error" });
  }
};
// GET USER'S APPLICATIONS
// controllers/applicationController.js
export const getUserApplications = async (req, res) => {
  try {
    const applications = await Application.find({ user: req.user.id })
      .populate({
        path: "job",
        select: "title company location",
      })
      .sort({ createdAt: -1 })
      .lean(); // Use lean() for performance

    // FILTER OUT DELETED JOBS
    const validApplications = applications
      .filter(app => app.job && app.job._id) // Only if job exists
      .map((app) => ({
        id: app._id.toString(),
        job: {
          title: app.job.title,
          company: app.job.company,
          location: app.job.location,
        },
        resumeUrl: app.resumeUrl,
        resumeScore: app.resumeScore || 0,
        status: app.status,
        appliedAt: app.appliedAt,
      }));

    res.status(200).json(validApplications);
  } catch (error) {
    console.error("getUserApplications error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ADMIN: GET ALL APPLICATIONS
export const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate("user", "fullName email")
      .populate("job", "title company location")
      .sort({ createdAt: -1 });

    return res.status(200).json(applications);
  } catch (error) {
    console.error("Error fetching applications:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// ADMIN: UPDATE STATUS
export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Must match the enum in the Application schema
    const validStatuses = [
      "Applied",
      "Reviewed",
      "Shortlisted",
      "Accepted",
      "Rejected",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const application = await Application.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    )
      .populate("user", "fullName email")
      .populate("job", "title company location");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    return res.status(200).json({
      message: "Status updated successfully",
      application: {
        _id: application._id,
        status: application.status,
        user: {
          fullName: application.user.fullName,
          email: application.user.email,
        },
        job: {
          title: application.job.title,
          company: application.job.company,
          location: application.job.location,
        },
        appliedAt: application.appliedAt,
      },
    });
  } catch (error) {
    console.error("Status update error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};