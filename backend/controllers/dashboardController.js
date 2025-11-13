// backend/controllers/dashboardController.js
import User from "../models/User.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import { runGeminiPrompt } from "../utils/geminiClient.js";

/**
 * ADMIN DASHBOARD ANALYTICS
 * - Total users, jobs, applications
 * - Avg resume score
 * - Monthly & Yearly Shortlisted Candidates
 * - Top 5 Companies by Applications
 * - Top 5 Skills in Demand
 */
export const getAdminAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    // Average Resume Score
    const avgScoreData = await Application.aggregate([
      { $match: { resumeScore: { $ne: null } } },
      { $group: { _id: null, avgScore: { $avg: "$resumeScore" } } },
    ]);
    const averageScore = avgScoreData[0]?.avgScore?.toFixed(2) || 0;

    // Monthly Shortlisted (last 12 months)
    const now = new Date();
    const twelveMonthsAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());

    const monthlyShortlisted = await Application.aggregate([
      {
        $match: {
          status: "Shortlisted",
          createdAt: { $gte: twelveMonthsAgo },
        },
      },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Format: [{ month: "Jan 2025", count: 12 }, ...]
    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    const monthlyData = monthlyShortlisted.map(m => ({
      month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
      count: m.count,
    }));

    // Yearly Shortlisted (last 5 years)
    const fiveYearsAgo = new Date(now.getFullYear() - 5, now.getMonth(), now.getDate());

    const yearlyShortlisted = await Application.aggregate([
      {
        $match: {
          status: "Shortlisted",
          createdAt: { $gte: fiveYearsAgo },
        },
      },
      {
        $group: {
          _id: { $year: "$createdAt" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id": 1 } },
    ]);

    const yearlyData = yearlyShortlisted.map(y => ({
      year: y._id,
      count: y.count,
    }));

    // Top 5 Companies by Applications
    const topCompanies = await Application.aggregate([
      {
        $lookup: {
          from: "jobs",
          localField: "job",
          foreignField: "_id",
          as: "jobDetails",
        },
      },
      { $unwind: "$jobDetails" },
      {
        $group: {
          _id: "$jobDetails.company",
          applications: { $sum: 1 },
        },
      },
      { $sort: { applications: -1 } },
      { $limit: 5 },
    ]);

    // Top 5 Skills in Demand (from jobs)
    const topSkills = await Job.aggregate([
      { $unwind: "$skills" },
      {
        $group: {
          _id: "$skills",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.status(200).json({
      totalUsers,
      totalJobs,
      totalApplications,
      averageScore,
      monthlyShortlisted: monthlyData,
      yearlyShortlisted: yearlyData,
      topCompanies: topCompanies.map(c => ({ company: c._id, applications: c.applications })),
      topSkills: topSkills.map(s => ({ skill: s._id, jobs: s.count })),
    });
  } catch (error) {
    console.error("Error fetching admin analytics:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * USER DASHBOARD
 */
export const getUserDashboard = async ( RCT, res) => {
  try {
    const userId = req.user.id;

    const applications = await Application.find({ user: userId })
      .populate("job", "title company location")
      .sort({ createdAt: -1 });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const allJobs = await Job.find({}, "title description skills");

    const prompt = `
You are a job recommendation assistant.
User skills: ${user.skills?.join(", ") || "None"}
Applied to: ${applications.map(a => a.job.title).join(", ") || "None"}

Jobs:
${allJobs.map(j => `- ${j.title}: ${j.description}`).join("\n")}

Return ONLY JSON:
{
  "suggestedJobs": ["Job title 1", "Job title 2"]
}
`;

    let suggestedJobs = [];
    try {
      const aiResponse = await runGeminiPrompt(prompt);
      const clean = aiResponse.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(clean);
      suggestedJobs = parsed.suggestedJobs || [];
    } catch (err) {
      console.warn("AI suggestion failed:", err.message);
    }

    res.status(200).json({ applications, suggestedJobs });
  } catch (error) {
    console.error("User dashboard error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * JOB SEARCH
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
    console.error("Job search error:", error);
    res.status(500).json({ message: "Server error" });
  }
};