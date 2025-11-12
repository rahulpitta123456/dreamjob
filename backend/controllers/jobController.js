import Job from "../models/Job.js";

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
      postedBy: req.user.email, // from JWT (admin)
    });

    res.status(201).json({ message: "Job created successfully", job: newJob });
  } catch (error) {
    res.status(500).json({ message: "Error creating job", error: error.message });
  }
};

// 🟡 Update Job (Admin only)
export const updateJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    const updatedJob = await Job.findByIdAndUpdate(jobId, req.body, { new: true });
    if (!updatedJob) return res.status(404).json({ message: "Job not found" });

    res.status(200).json({ message: "Job updated successfully", job: updatedJob });
  } catch (error) {
    res.status(500).json({ message: "Error updating job", error: error.message });
  }
};

// 🔴 Delete Job (Admin only)
export const deleteJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    const deletedJob = await Job.findByIdAndDelete(jobId);
    if (!deletedJob) return res.status(404).json({ message: "Job not found" });

    res.status(200).json({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting job", error: error.message });
  }
};

// 🔵 Get All Jobs (Public)
export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.status(200).json({ message: "All jobs fetched", jobs });
  } catch (error) {
    res.status(500).json({ message: "Error fetching jobs", error: error.message });
  }
};

// 🟣 Get Single Job by ID (Public)
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    res.status(200).json({ message: "Job details fetched", job });
  } catch (error) {
    res.status(500).json({ message: "Error fetching job", error: error.message });
  }
};
