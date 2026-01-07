import { User } from "../models/user.model.js";
import ErrorHandler from "../utils/errorhandler.class.js";

// Route - /api/v1/register
export const registerUser = async (req, res, next) => {
  // Check if all the fields are present
  const { name, email, password, passwordConfirm, role } = req.body;
  
  // Validate password confirmation
  if (password !== passwordConfirm) {
    return res.status(400).json({
      success: false,
      message: "Passwords do not match"
    });
  }
  
  // Validate role if provided
  if (role && !['user', 'employer'].includes(role)) {
    return res.status(400).json({
      success: false,
      message: "Invalid role. Role must be either 'user' or 'employer'"
    });
  }
  
  const user = await User.create({
    name,
    email,
    password,
    role
  });
  
  const token = user.getJwtToken();
  
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
    token
  });
};

// Route - /api/v1/login

export const loginUser = async (req,res,next) => {
  const {email, password} = req.body;

  if(!email || !password) {
    return next(new ErrorHandler("Enter the email and Password"), 400);
  }

  // Finding user in Db with email
  const user = await User.findOne({email}).select("+password");

  if(!user) {
    return next(new ErrorHandler("Invalid User - No user exist with the email"), 401);
  }

  // If user exists compare the user Pass with Db password
  const passMatched = user.comparePassword(password);

  if(!passMatched) {
    return next(new ErrorHandler("Invalid Password"), 401);
  }

  // Create JWT for the user
  const token = user.getJwtToken();

  res.status(200).json({
    success: true,
    message: "User logged in successfully",
    data: user,
    token
  });
}

