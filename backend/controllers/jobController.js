import Job from "../models/Job.js"; // ← UNCOMMENT THIS LINE!

// 🟢 Create Job (Admin only)
export const createJob = async (req, res) => {
  try {
    const { title, company, location, employmentType, salaryRange, experienceRequired, skills, description } = req.body;

    const newJob = await Job.create({
      title,
      company,
      location,
      employmentType,
      salaryRange,
      experienceRequired,
      skills,
      description,
      postedBy: req.user.email,
    });

    res.status(201).json({ message: "Job created successfully", job: newJob });
  } catch (error) {
    res.status(500).json({ message: "Error creating job", error: error.message });
  }
};

// 🟡 Update Job
export const updateJob = async (req, res) => {
  try {
    const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedJob) return res.status(404).json({ message: "Job not found" });
    res.json({ message: "Job updated", job: updatedJob });
  } catch (error) {
    res.status(500).json({ message: "Error updating job", error: error.message });
  }
};

// Delete Job
export const deleteJob = async (req, res) => {
  try {
    const deletedJob = await Job.findByIdAndDelete(req.params.id);
    if (!deletedJob) return res.status(404).json({ message: "Job not found" });
    res.json({ message: "Job deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting job", error: error.message });
  }
};

// Get All Jobs
export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json({ message: "All jobs", jobs });
  } catch (error) {
    res.status(500).json({ message: "Error fetching jobs", error: error.message });
  }
};

// Get Job by ID
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json({ message: "Job details", job });
  } catch (error) {
    res.status(500).json({ message: "Error fetching job", error: error.message });
  }
};

// Get Recent Jobs
export const getRecentJobs = async (req, res) => {
  console.log("getRecentJobs called");

  try {
    const limit = parseInt(req.query.limit) || 8;

    const jobs = await Job.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("title company location skills createdAt")
      .lean();

    console.log(`Found ${jobs.length} recent jobs`);

    const formatted = jobs.map(job => ({
      id: job._id.toString(),
      title: job.title,
      company: job.company,
      location: job.location,
      skills: job.skills || [],
      createdAt: job.createdAt,
    }));

    res.status(200).json(formatted);
  } catch (error) {
    console.error("getRecentJobs ERROR:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};