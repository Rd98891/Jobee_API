import express from "express";
import { getJobs, newJob } from "../controllers/jobsController.js";

// Create the router instance
const router = express.Router();

//Importing jobsController
router.route("/jobs").get(getJobs);

// Importing the newJob controller
router.route("/job/new").post(newJob);


// Router Level Middleware
router.use((req, res, next) => {
    console.log("Router-level middleware");
    next();
});


// router.get("/jobs", (req, res) => {
//     res.status(200).json({
//         success: true,
//         message: "This will display all the jobs in the database",
//     });
// })

export default router;