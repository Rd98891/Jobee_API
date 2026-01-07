import express from "express";
import { loginUser, registerUser } from "../controllers/authController.js";
import { asyncErrorHandler } from "../middlewares/asyncErrorMiddleware.js";

// Create the router instance
const router = express.Router();

router.route("/register").post(asyncErrorHandler(registerUser));
router.route("/login").post(asyncErrorHandler(loginUser));


export default router;