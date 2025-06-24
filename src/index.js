import express from "express";
import dotenv from "dotenv";
import jobsRouter from "./routes/jobs.js";
import connectDB from "./db/index.js";

const app = express();

// Load environment variables from config.env file
dotenv.config({ path: "./config/config.env" });

const PORT = process.env.PORT;

// Importing the database connection function
connectDB();

//Create own Middleware to handle JSON requests

// const infoLogger = (req,res, next) => {
//     console.log("Made a custom infoLogger");
//     req.user = "Rishu Dutta";
//     next();
// }

// app.use(infoLogger);


// Setup the body parser
app.use(express.json());

// Mounting / Importing routes from Router
app.use("/api/v1", jobsRouter);

// Start the server
app.listen(PORT, () => {
  console.log(
    `Server is running on port ${process.env.PORT} in ${process.env.NODE_ENV} mode`,
  );
});
