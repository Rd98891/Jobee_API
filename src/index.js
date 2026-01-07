import express from "express";
import dotenv from "dotenv";
import fs from "fs";
import jobsRouter from "./routes/jobs.js";
import authRouter from "./routes/auth.js";
import apiKeyRouter from "./routes/apikey.route.js";
import connectDB from "./db/index.js";
import { errorMiddleware } from "./middlewares/errorMiddleware.js";
import ErrorHandler from "./utils/errorhandler.class.js";

const app = express();

// Load environment variables from config.env file
dotenv.config({ path: "./config/config.env" });

const PORT = process.env.PORT;

//Handling UnCaught Exception Error
process.on("uncaughtException", (err) => {
  const uncaughtExceptionErrorLog = `Error: ${err.message}\nStack: ${err.stack}\n\n`;
  fs.appendFileSync("uncaughtExceptions.log", uncaughtExceptionErrorLog);

  console.log(uncaughtExceptionErrorLog);
  console.log("Fatal -> Uncaught Exception Error -> Closing the server!");

  if (process.env.NODE_ENV === "development") {
    console.log("Not exiting the process in development mode.");
  } else {
    process.exit(1); // Exit the process with failure in production mode
  }
});

// Simulating an uncaught exception to test the error handling
// [Actions -> Uncomment the code to test above handler function]
// throw new Error("This is an uncaught exception!");

// Importing the database connection function
connectDB();

// Setup the body parser
app.use(express.json());

// Mounting OR Importing JOB routes from Router
app.use("/api/v1", jobsRouter);

// Mounting OR Importing Auth routes from Router
app.use("/api/v1", authRouter);

// Mounting OR Importing Test routes from Router
app.use("/api/v1/test", apiKeyRouter);

/* Manage Unhandled routes */
app.use((req, res, next) => {
  next(new ErrorHandler(`${req.originalUrl} Route Not Found`, 404));
});

// Handling Global error with middleware
app.use(errorMiddleware);

// Start the server
const server = app.listen(PORT, () => {
  console.log(
    `Server is running on port ${process.env.PORT} in ${process.env.NODE_ENV} mode`,
  );
});

//Handling Unhandled Promise Rejection
process.on("unhandledRejection", (err) => {
  console.log(`Error: ${err.message}`);
  console.log("Fatal -> Unhandled Promise Rejection -> Closing the server!");
  server.close(() => {
    process.exit(1); // Exit the process with failure
  });
});
