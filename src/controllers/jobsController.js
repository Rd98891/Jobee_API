import { Job } from "../models/jobs.model.js";

// Get all jobs => /api/v1/jobs
export const getJobs = async (req,res,next) => {

    const jobs = await Job.find();

    res.status(200).json({
        success: true,
        result: jobs.length,
        dtata: jobs,
        message: "This will display all the jobs in the database",
        middleWareUser: req.user,
        requestMethod: req.method,
        requestUrl: req.originalUrl,
    });
}

// Create a new job => /api/v1/job/new
export const newJob = async (req,res,next) => {
    const job = await Job.create(req.body)

    res.status(201).json({
        success: true,
        requestMethod: req.method,
        requestUrl: req.originalUrl,
        message: "A new job was successfully created in the database",
        data: job
    });
}