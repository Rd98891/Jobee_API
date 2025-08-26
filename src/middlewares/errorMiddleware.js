import ErrorHandler from "../utils/errorhandler.class.js";

export const errorMiddleware = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;

  if (process.env.NODE_ENV === "development") {
    res.status(err.statusCode).json({
      success: false,
      error: err,
      message: err.message,
      stack: err.stack,
    });
  }

  if (process.env.NODE_ENV === "production") {
    let error = { ...err };
    error.message = err.message || "Internal Server Error";

    // //handling castError
    // if (error.message === "CastError") {
    //   const message = `Resource not Found! Invalid ${error.path}`
    //   error = new ErrorHandler(message, 404);
    // }
    // //Handling Mongoose validation Error
    // if (error.message === "ValidationError") {
    //   const message = Object.values(error.errors).map((val) => val.message);
    //   error = new ErrorHandler(message, 404);
    // }

    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }
};
