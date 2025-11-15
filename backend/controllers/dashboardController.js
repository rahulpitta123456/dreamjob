// controllers/dashboardController.js
import User from "../models/User.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import { runGeminiPrompt } from "../utils/geminiClient.js";

/**
 * ADMIN DASHBOARD ANALYTICS
 */
export const getAdminAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    // ---- Average Resume Score (only if resumeScore exists) ----
    const avgScoreData = await Application.aggregate([
      { $match: { resumeScore: { $ne: null } } },
      { $group: { _id: null, avgScore: { $avg: "$resumeScore" } } },
    ]);
    const averageScore = avgScoreData[0]?.avgScore?.toFixed(2) || 0;

    // ---- Monthly Shortlisted (last 12 months) ----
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

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const monthlyData = monthlyShortlisted.map((m) => ({
      month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
      count: m.count,
    }));

    // ---- Yearly Shortlisted (last 5 years) ----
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
    const yearlyData = yearlyShortlisted.map((y) => ({
      year: y._id,
      count: y.count,
    }));

    // ---- Top 5 Companies by Applications ----
    const topCompanies = await Application.aggregate([
      {
        $lookup: {
          from: "jobs",               // collection name in MongoDB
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

    // ---- Top 5 Skills in Demand ----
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
      topCompanies: topCompanies.map((c) => ({
        company: c._id,
        applications: c.applications,
      })),
      topSkills: topSkills.map((s) => ({
        skill: s._id,
        jobs: s.count,
      })),
    });
  } catch (error) {
    console.error("Admin analytics error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * USER DASHBOARD – WORKS WITH YOUR EXISTING MODELS
 */
// // controllers/dashboardController.js
// import Application from "../models/Application.js";
// import User from "../models/User.js";
// import Job from "../models/Job.js";

export const getUserDashboard = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Get last 5 applications
    const applications = await Application.find({ 
      user: userId,
      job: { $ne: null }
    })
      .populate("job", "title company location")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    console.log("Applications:", applications.length);

    // 2. Extract skills
    const appSkills = applications
      .flatMap(a => a.skills || [])
      .filter(Boolean)
      .map(s => s.toLowerCase());

    const user = await User.findById(userId).select("skills").lean();
    const profileSkills = (user?.skills || []).map(s => s.toLowerCase());

    const allSkills = Array.from(new Set([...profileSkills, ...appSkills]));
    const hasSkills = allSkills.length > 0;

    console.log("Skills:", allSkills);

    // 3. Get ALL active jobs
    let allJobs = await Job.find({ status: "active" })
      .select("title _id")
      .lean();

    console.log("Active jobs:", allJobs.length);

    // 4. Fallback: if no active jobs → use recent jobs
    if (allJobs.length === 0) {
      allJobs = await Job.find()
        .sort({ createdAt: -1 })
        .limit(3)
        .select("title _id")
        .lean();

      console.log("Fallback: recent jobs:", allJobs.length);
    }

    // 5. SCORE & PICK TOP 3
    let suggestedJobs = [];

    if (allJobs.length > 0) {
      const scored = allJobs.map(job => {
        const title = job.title.toLowerCase();
        const matchCount = allSkills.filter(skill => 
          title.includes(skill) || skill.includes(title)
        ).length;
        return { job, score: matchCount };
      });

      const top = scored
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

      suggestedJobs = top.length > 0
        ? top.map(s => ({ title: s.job.title, jobId: s.job._id }))
        : allJobs.slice(0, 2).map(j => ({ title: j.title, jobId: j._id }));
    }

    console.log("Final suggestedJobs:", suggestedJobs);

    res.json({
      applications,
      suggestedJobs, // ← NEVER EMPTY
      hasSkills,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({
      applications: [],
      suggestedJobs: [],
      hasSkills: false,
    });
  }
};
/**
 * JOB SEARCH – PUBLIC
 */
export const searchJobs = async (req, res) => {
  try {
    const {
      keyword = "",
      company,
      location,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
        { skills: { $regex: keyword, $options: "i" } },
      ];
    }
    if (company) query.company = { $regex: company, $options: "i" };
    if (location) query.location = { $regex: location, $options: "i" };

    const skip = (page - 1) * limit;
    const jobs = await Job.find(query)
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 })
      .lean();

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