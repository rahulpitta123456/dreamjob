// backend/controllers/applicationController.js
import Application from "../models/Application.js";
import User from "../models/User.js";
import Job from "../models/Job.js";
import { uploadToCloudinary } from "../utils/cloudinary.js";
import extractTextFromResume from "../utils/extractTextFromResume.mjs";
import { runGeminiPrompt } from "../utils/geminiClient.js";

export const applyForJob = async (req, res) => {
  try {
    const userId = req.user.id;
    const jobId = req.params.jobId;

    // 1. Job exists?
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    // 2. User exists?
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // 3. Already applied?
    const existing = await Application.findOne({ user: userId, job: jobId });
    if (existing) {
      return res.status(400).json({
        message: "Already applied",
        applicationId: existing._id,
        status: existing.status,
      });
    }

    // 4. File present?
    if (!req.file) return res.status(400).json({ message: "Resume file is required" });

    // 5. Extract text from buffer
    const resumeText = await extractTextFromResume(req.file.buffer, req.file.mimetype);
    if (!resumeText || resumeText.length < 100) {
      return res.status(400).json({
        message: "Failed to read resume. Please upload a valid PDF or DOCX file.",
        tip: "Old .doc files are not supported. Save as PDF or DOCX (File → Save As).",
      });
    }

    // 6. Upload to Cloudinary
    const uploaded = await uploadToCloudinary(req.file.buffer, {
      folder: "resumes",
      resource_type: "raw",
      public_id: `${userId}-${jobId}-${Date.now()}`,
    });

    // 7. Truncate for AI (safe limit)
    const MAX_CHARS = 30_000;
    const resumeForAI =
      resumeText.length > MAX_CHARS
        ? resumeText.slice(0, MAX_CHARS) + " ..."
        : resumeText;

    // 8. Build safe prompt
    const safeTitle = job.title.replace(/["\\]/g, "");
    const safeSkills = (job.skills || [])
      .map((s) => s.replace(/["\\]/g, ""))
      .join(", ");
    const prompt = `JOB: ${safeTitle}
REQUIRED SKILLS: ${safeSkills}
RESUME TEXT (${Math.ceil(resumeForAI.length / 4)} tokens): ${resumeForAI}

Return ONLY valid JSON (no markdown):
{
  "matchScore": 88,
  "strengths": ["React", "Node.js"],
  "gaps": ["AWS"],
  "recommendation": "Strong candidate"
}`;

    let ai = { matchScore: 0, strengths: [], gaps: [], recommendation: "AI unavailable" };

    try {
      const geminiResult = await runGeminiPrompt(prompt);
      if (geminiResult) {
        let jsonStr = geminiResult.replace(/```json|```/g, "").trim();
        const start = jsonStr.indexOf("{");
        const end = jsonStr.lastIndexOf("}") + 1;
        if (start >= 0 && end > start) {
          jsonStr = jsonStr.substring(start, end);
          const parsed = JSON.parse(jsonStr);
          ai = {
            matchScore: Math.min(100, Math.max(0, Number(parsed.matchScore) || 0)),
            strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 5) : [],
            gaps: Array.isArray(parsed.gaps) ? parsed.gaps.slice(0, 5) : [],
            recommendation: String(parsed.recommendation || "").substring(0, 150),
          };
        }
      }
    } catch (e) {
      console.warn("Gemini JSON parse failed:", e.message);
      ai.recommendation = "AI analysis failed";
    }

    // 9. Fallback: keyword match
    if (ai.matchScore === 0) {
      const jobSkills = (job.skills || []).map((s) => s.toLowerCase());
      const resumeLower = resumeText.toLowerCase();
      const matched = jobSkills.filter((skill) => {
        const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(`\\b${escaped}\\b`, "i");
        return regex.test(resumeLower);
      });
      ai.matchScore = jobSkills.length ? Math.round((matched.length / jobSkills.length) * 100) : 50;
      ai.strengths = matched;
      ai.recommendation = `Keyword match: ${ai.matchScore}%`;
    }

    // 10. Skills from form (limit to 30)
    const skills = req.body.skills
      ? req.body.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 30)
      : (user.skills || []).slice(0, 30);

    // 11. Save Application
    const application = await Application.create({
      user: userId,
      job: jobId,
      resumeUrl: uploaded.secure_url,
      publicId: uploaded.public_id,
      resumeText,
      skills,
      coverLetter: (req.body.coverLetter || "").substring(0, 2000),
      alternateEmail: req.body.alternateEmail || user.email,
      alternatePhone: req.body.alternatePhone || user.phone,
      resumeScore: ai.matchScore,
      aiFeedback: ai.recommendation,
      aiStrengths: ai.strengths,
      aiGaps: ai.gaps,
    });

    return res.status(201).json({
      message: "Applied successfully with AI review",
      application: {
        id: application._id,
        job: { title: job.title, company: job.company },
        resumeUrl: application.resumeUrl,
        resumeScore: application.resumeScore,
        aiRecommendation: application.aiFeedback,
        status: application.status,
      },
    });
  } catch (err) {
    console.error("applyForJob error:", err.message);
    return res.status(500).json({ message: "Server error. Please try again." });
  }
};

/* ------------------- OTHER CONTROLLERS (unchanged) ------------------- */
export const getUserApplications = async (req, res) => {
  try {
    const apps = await Application.find({ user: req.user.id })
      .populate("job", "title company location")
      .sort({ createdAt: -1 })
      .lean();

    const valid = apps
      .filter((a) => a.job?._id)
      .map((a) => ({
        id: a._id.toString(),
        job: { title: a.job.title, company: a.job.company, location: a.job.location },
        resumeUrl: a.resumeUrl,
        resumeScore: a.resumeScore || 0,
        status: a.status,
        appliedAt: a.appliedAt,
      }));

    res.json(valid);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllApplications = async (req, res) => {
  try {
    const apps = await Application.find()
      .populate("user", "fullName email")
      .populate("job", "title company location")
      .sort({ createdAt: -1 });
    res.json(apps);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const valid = ["Applied", "Reviewed", "Shortlisted", "Accepted", "Rejected"];
    if (!valid.includes(status)) return res.status(400).json({ message: "Invalid status" });

    const app = await Application.findByIdAndUpdate(id, { status }, { new: true })
      .populate("user", "fullName email")
      .populate("job", "title company location");

    if (!app) return res.status(404).json({ message: "Application not found" });

    res.json({
      message: "Status updated",
      application: {
        _id: app._id,
        status: app.status,
        user: { fullName: app.user.fullName, email: app.user.email },
        job: { title: app.job.title, company: app.job.company, location: app.job.location },
        appliedAt: app.appliedAt,
      },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};