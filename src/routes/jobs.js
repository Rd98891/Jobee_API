import express from "express";
import {
  deleteJob,
  getJobByIdandSlug,
  getJobByTitleandSalary,
  getJobs,
  getJobsInRadius,
  getJobStats,
  newJob,
  updateJob,
} from "../controllers/jobsController.js";
import { checkParamType } from "../middlewares/jobsMiddleware.js";
import { asyncErrorHandler } from "../middlewares/asyncErrorMiddleware.js";

// Create the router instance
const router = express.Router();

//Route to Controller for getting all the JOBS from the DB
router.route("/jobs").get(asyncErrorHandler(getJobs));

/*
Router to Controller for getting a job by {Id AND Slug} or by {title AND salary >= 1500000}
The check is happening in checkParamType middleware.
*/
router
  .route("/job/:param1/:param2")
  .get(checkParamType, asyncErrorHandler(getJobByIdandSlug), asyncErrorHandler(getJobByTitleandSalary));

router.route("/job/:title/:salary").get(asyncErrorHandler(getJobByTitleandSalary));

//Route to Controller for finding the Jobs in Radius.
router.route("/jobs/:zipcode/:radius").get(asyncErrorHandler(getJobsInRadius));

//Route to Controller for updating /deleting the JOB
router.route("/job/:id").put(asyncErrorHandler(updateJob)).delete(asyncErrorHandler(deleteJob));


//Route to Controller for posting a new JOB
router.route("/job/new").post(asyncErrorHandler(newJob));

// Route to Controller for getting job Stats by topic
router.route("/stats/:topic").get(asyncErrorHandler(getJobStats));

// Router Level Middleware
router.use((req, res, next) => {
  console.log("Router-level middleware");
  next();
});

export default router;
