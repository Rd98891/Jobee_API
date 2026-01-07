import { Job } from "../models/jobs.model.js";
import APIFilter from "../utils/apiFilters.js";
import ErrorHandler from "../utils/errorhandler.class.js";
import geoCoder from "../utils/geocoder.js";

// Get all jobs => /api/v1/jobs
export const getJobs = async (req, res) => {
  //Filter job
  const apiFilters = new APIFilter(Job.find(), req.query)
    .queryfilter()
    .querySort()
    .queryFields()
    .querySearch()
    .queryPagination();

  // Fetch all jobs from the database
  const jobs = await apiFilters.mongoQuery;

  res.status(200).json({
    success: true,
    result: jobs.length,
    data: jobs,
    message: "This will display all the jobs in the database",
    middleWareUser: req.user,
    requestMethod: req.method,
    requestUrl: req.originalUrl,
  });
};

// Get Job based on Id AND Slug ==> /api/v1/job/:id/:slug
export const getJobByIdandSlug = async (req, res, next) => {
  const jobWithSlugandId = await Job.find({
    $and: [{ _id: req.params.id }, { slug: req.params.slug }],
  });

  if (jobWithSlugandId.length === 0) {
    res.status(404).json({
      success: false,
      message: "Job not found with this ID and slug",
    });
    return next();
  }

  res.status(200).json({
    success: true,
    result: jobWithSlugandId.length,
    data: jobWithSlugandId,
  });
};

// Get a job by title AND salary >= user_input : 1500000 => /api/v1/job/:title/:salary
export const getJobByTitleandSalary = async (req, res) => {
  const salary = Number(req.params.salary);
  const title = req.params.title;
  console.log(`Title: ${title}, Salary: ${salary}`);

  const jobWithTitleandSalary = await Job.find({
    $and: [
      { title: { $regex: title, $options: "i" } },
      { salary: { $gte: salary } },
    ],
  });

  if (!jobWithTitleandSalary && jobWithTitleandSalary === 0) {
    res.status(404).json({
      success: false,
      message: `No Jobs found for ${title} with the Salary: ${salary}`,
    });
  }

  res.status(200).json({
    success: true,
    result: jobWithTitleandSalary.length,
    data: jobWithTitleandSalary,
  });
};

// Create a new job => /api/v1/job/new
export const newJob = async (req, res, next) => {
  const job = await Job.create(req.body);

  res.status(201).json({
    success: true,
    requestMethod: req.method,
    requestUrl: req.originalUrl,
    message: "A new job was successfully created in the database",
    data: job,
  });
};

//Update the Job based on it's ID => /api/v1/job/:id
export const updateJob = async (req, res, next) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return next(new ErrorHandler("Job not found with this ID", 404));
  }

  const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: "Job updated successfully",
    newData: updatedJob,
  });
};

// Delete a JOB based on it's ID => /api/v1/job/:id
export const deleteJob = async (req, res, next) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    res.status(404).json({
      success: false,
      message: "No Jobs found to delete.",
    });
  }

  const jobsAfterdeletion = await Job.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: "Job deleted successfully",
    deletedData: jobsAfterdeletion,
  });
};

// Search the JOBS within a radius [range] => /api/v1/jobs/:zipcode/:radius
export const getJobsInRadius = async (req, res, next) => {
  const { zipcode, radius } = req.params;

  const loc = await geoCoder.geocode(zipcode);
  const lat = loc[0].latitude;
  const lon = loc[0].longitude;

  // Radius in miles, 3963.2 is the radius of the Earth in miles
  const radiusInRadians = Number(radius) / 3963.2;

  const JobsInRange = await Job.find({
    location: {
      $geoWithin: {
        $centerSphere: [[lon, lat], radiusInRadians], // Radius in miles
      },
    },
  });

  res.status(200).json({
    success: true,
    message: `Jobs within ${radius} miles of ${zipcode}`,
    result: JobsInRange.length,
    data: JobsInRange,
  });
};

/*
Get the JOb Stats for a topic => /api/v1/jobs/stats/:topic
Learn aggregation Pipelines for this.
Basically filters the data based on something and groups them.
*/
export const getJobStats = async (req, res, next) => {
  if (!req.params.topic || typeof req.params.topic !== "string") {
    return res.status(400).json({
      success: false,
      topic: req.params.topic,
      message: "Invalid topic parameter",
    });
  }

  const jobStats = await Job.aggregate([
    {
      $match: {
        $text: {
          $search: '"' + req.params.topic + '"',
        },
      },
    },
    {
      $group: {
        _id: { $toUpper: "$experience" },
        averageSalary: { $avg: "$salary" },
        averagePosition: { $avg: "$position" },
        totalJobs: { $sum: 1 },
        maxSalary: { $max: "$salary" },
        minSalary: { $min: "$salary" },
      },
    },
  ]);

  if (!jobStats) {
    res.status(404).json({
      success: false,
      message: "No stats found for the given topic.",
    });
  }

  if (jobStats.length === 0) {
    return res.status(200).json({
      success: false,
      message: `Stats has no information for the given ${req.params.topic}.`,
    });
  }

  res.status(200).json({
    success: true,
    result: jobStats.length,
    message: `Job stats for the topic ${req.query.topic}`,
    data: jobStats,
  });
};
