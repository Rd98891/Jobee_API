import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please provide a name"],
        trim: true,
        maxlength: [50, "Name cannot be more than 60 characters"],
    },
    email: {
        type: String,
        required: [true, "Please provide an email"],
        unique: true,
        validate: [validator.isEmail, "Please provide a valid email"],
        lowercase: true,
        trim: true,
    },
    role: {
        type: String,
        enum: {
            values: ["user", "employer"],
            message: "Please provide a valid role",
            default: "user"
        }
    },
    password: {
        type: String,
        required: [true, "Please provide a password"],
        minlength: [8, "Password must be at least 8 characters long"],
        select: false,
    },
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
    createdAt: {
        type: Date,
        default: Date.now,
    },
})

userSchema.pre("save", async function(next) {
    // Only run this function if password was actually modified
    if(!this.isModified("password")) return next();

    // Hash the password with cost of 12
    this.password = await bcrypt.hash(this.password, 12);
    
    next();
});

// Set passwordChangedAt field when password is modified (except for new documents)
userSchema.pre("save", function(next) {
    if(!this.isModified("password") || this.isNew) return next();
    
    // Set passwordChangedAt to current time minus 1 second
    // (to ensure JWT is created after password change)
    this.passwordChangedAt = Date.now() - 1000;
    next();
});

// Instance method to compare passwords during login
userSchema.methods.comparePassword = async function(userPassword) {
    return await bcrypt.compare(userPassword, this.password);
};

userSchema.methods.getJwtToken = function() {
    return jwt.sign(
        {
            id: this._id, //payload
            email: this.email
        },
        process.env.JWT_SECRET, // Secret 64-char string
        {
            expiresIn: process.env.JWT_EXPIRES_IN, //Options: [expiry, issuer, algorithm]
            issuer: process.env.JWT_ISSUER
        }
    )
}

export const User = mongoose.model("Users", userSchema);