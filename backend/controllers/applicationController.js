// controllers/applicationController.js
import Application from "../models/Application.js";
import User from "../models/User.js";
import Job from "../models/Job.js";
import { uploadToCloudinary } from "../utils/cloudinary.js";
import { extractTextFromBuffer } from "../utils/extractTextFromResume.js";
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

    // 3. Duplicate?
    const existing = await Application.findOne({ user: userId, job: jobId });
    if (existing) {
      return res.status(400).json({
        message: "Already applied",
        applicationId: existing._id,
        status: existing.status,
      });
    }

    // 4. File present?
    if (!req.file) return res.status(400).json({ message: "Resume required" });

    // ---- 5. Extract text from memory buffer ----
    const resumeText = await extractTextFromBuffer(req.file.buffer, req.file.mimetype);
    if (!resumeText || resumeText.length < 50) {
      return res.status(400).json({ message: "Resume text unreadable or too short" });
    }

    // ---- 6. Upload to Cloudinary (stream from buffer) ----
    const uploaded = await uploadToCloudinary(req.file.buffer, {
      folder: "resumes",
      resource_type: "raw",
      public_id: `${userId}-${jobId}-${Date.now()}`,
    });

    // ---- 7. Truncate for Gemini (approx 4000 tokens) ----
    const maxChars = 4000 * 4;
    const resumeForAI = resumeText.length > maxChars
      ? resumeText.substring(0, maxChars) + " ..."
      : resumeText;
    const approxTokens = Math.ceil(resumeForAI.length / 4);

    // ---- 8. Gemini Prompt ----
    const prompt = `
JOB: ${job.title}
REQUIRED SKILLS: ${job.skills?.join(", ") || "None"}
RESUME TEXT (${approxTokens} tokens): ${resumeForAI}

Return ONLY valid JSON:
{
  "matchScore": 88,
  "strengths": ["React", "Node.js"],
  "gaps": ["AWS"],
  "recommendation": "Strong candidate"
}
`;

    let ai = { matchScore: 0, strengths: [], gaps: [], recommendation: "AI unavailable" };
    const geminiResult = await runGeminiPrompt(prompt);

    if (geminiResult) {
      try {
        let json = geminiResult.replace(/```json/g, "").replace(/```/g, "").trim();
        const start = json.indexOf("{");
        const end = json.lastIndexOf("}") + 1;
        json = json.substring(start, end);
        const parsed = JSON.parse(json);

        ai = {
          matchScore: Math.min(100, Math.max(0, Number(parsed.matchScore) || 0)),
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 5) : [],
          gaps: Array.isArray(parsed.gaps) ? parsed.gaps.slice(0, 5) : [],
          recommendation: String(parsed.recommendation || "").substring(0, 150),
        };
      } catch (e) {
        console.warn("Gemini JSON parse failed:", e.message);
        ai.recommendation = "AI parse error";
      }
    }

    // ---- 9. Fallback keyword match ----
    if (ai.matchScore === 0) {
      const jobSkills = (job.skills || []).map(s => s.toLowerCase());
      const resumeLower = resumeText.toLowerCase();
      const matched = jobSkills.filter(skill => {
        const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        return regex.test(resumeLower);
      });
      ai.matchScore = jobSkills.length ? Math.round((matched.length / jobSkills.length) * 100) : 50;
      ai.strengths = matched;
      ai.recommendation = `Keyword match: ${ai.matchScore}%`;
    }

    // ---- 10. Skills from form or user profile ----
    const skills = req.body.skills
      ? req.body.skills.split(",").map(s => s.trim()).filter(Boolean)
      : user.skills || [];

    // ---- 11. Save Application ----
    const application = await Application.create({
      user: userId,
      job: jobId,
      resumeUrl: uploaded.secure_url,
      publicId: uploaded.public_id,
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
    console.error("applyForJob error:", err);
    return res.status(500).json({ message: "Server error" });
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
      .filter(a => a.job?._id)
      .map(a => ({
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
    const valid = ["Applied","Reviewed","Shortlisted","Accepted","Rejected"];
    if (!valid.includes(status)) return res.status(400).json({ message: "Invalid status" });

    const app = await Application.findByIdAndUpdate(id, { status }, { new: true })
      .populate("user", "fullName email")
      .populate("job", "title company location");

    if (!app) return res.status(404).json({ message: "Not found" });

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