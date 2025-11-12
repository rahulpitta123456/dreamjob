// backend/controllers/dashboardController.js
import User from "../models/User.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import { runGeminiPrompt } from "../utils/geminiClient.js";

/**
 * 📊 Admin Dashboard Analytics
 * - Total users, jobs, applications
 * - Average resume match score
 */
export const getAdminAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    const avgScoreData = await Application.aggregate([
      { $match: { resumeScore: { $ne: null } } },
      { $group: { _id: null, avgScore: { $avg: "$resumeScore" } } },
    ]);
    const averageScore = avgScoreData[0]?.avgScore?.toFixed(2) || 0;

    res.status(200).json({
      totalUsers,
      totalJobs,
      totalApplications,
      averageScore,
    });
  } catch (error) {
    console.error("❌ Error fetching admin analytics:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * 👤 User Dashboard
 * - Shows user's job applications
 * - Suggests personalized jobs via Gemini AI
 */
export const getUserDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user applications
    const applications = await Application.find({ user: userId })
      .populate("job")
      .sort({ createdAt: -1 });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Get all jobs for AI suggestions
    const allJobs = await Job.find({}, "title description skills");

    // Build prompt for Gemini
    const prompt = `
You are a job recommendation assistant.
User skills: ${user.skills?.join(", ") || "None"}
User has applied to: ${applications.map(a => a.job.title).join(", ") || "None"}

Available jobs:
${allJobs.map(j => `- ${j.title}: ${j.description}`).join("\n")}

Return ONLY JSON:
{
  "suggestedJobs": ["Job title 1", "Job title 2", "Job title 3"]
}
`;

    let suggestedJobs = [];
    try {
      const aiResponse = await runGeminiPrompt(prompt);
      const parsed = JSON.parse(aiResponse);
      suggestedJobs = parsed.suggestedJobs || [];
    } catch (err) {
      console.warn("⚠️ AI job suggestion parse error:", err.message);
    }

    res.status(200).json({
      applications,
      suggestedJobs,
    });
  } catch (error) {
    console.error("❌ Error in user dashboard:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * 🔍 Paginated & Filtered Job Search
 * - Supports keyword, company, location, salary range
 */
export const searchJobs = async (req, res) => {
  try {
    const { keyword = "", company, location, minSalary, maxSalary, page = 1, limit = 10 } = req.query;

    const query = {};

    if (keyword)
      query.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ];

    if (company) query.company = { $regex: company, $options: "i" };
    if (location) query.location = { $regex: location, $options: "i" };
    if (minSalary || maxSalary)
      query.salary = {
        ...(minSalary ? { $gte: Number(minSalary) } : {}),
        ...(maxSalary ? { $lte: Number(maxSalary) } : {}),
      };

    const skip = (page - 1) * limit;
    const jobs = await Job.find(query).skip(skip).limit(Number(limit)).sort({ createdAt: -1 });
    const total = await Job.countDocuments(query);

    res.status(200).json({
      total,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      jobs,
    });
  } catch (error) {
    console.error("❌ Error in job search:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
