import mongoose from "mongoose";
import validator from "validator";
import slugify from "slugify";
import geoCoder from "../utils/geocoder.js";

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please provide job title"],
      trim: true,
      maxlength: [100, "Job title cannot exceed 100 characters"],
    },
    slug: String,
    description: {
      type: String,
      required: [true, "Please provide job description"],
      maxlength: [1000, "Job description cannot exceed 1000 characters"],
    },
    email: {
      type: String,
      validate: [validator.isEmail, "Please a valid email address"],
    },
    address: {
      type: String,
      required: [true, "Please provide job address"],
      maxlength: [500, "Job address cannot exceed 500 characters"],
    },
    location: {
      type: {
        type: String,
        enum: ["Point"], // Specify the type of the location
      },
      coordinates: {
        type: [Number], // Array of numbers for longitude and latitude
        index: "2dsphere", // Create a 2dsphere index for geospatial queries
      },
      formattedAddress: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    company: {
      type: String,
      required: [true, "Please provide company name"],
    },
    industry: {
      type: [String], // Array of strings
      required: true,
      validate: {
        validator: function (values) {
          const validIndustries = [
            "Business",
            "Information Technology",
            "Finance",
            "Banking",
            "Healthcare",
            "Education/Training",
            "Retail",
            "Manufacturing",
            "Hospitality",
            "Construction",
            "Transportation",
            "Others",
          ];
          return values.every((value) => validIndustries.includes(value)); // Validate each value in the array
        },
        message: "Please make a valid selection from industry",
      },
    },
    jobType: {
      type: String,
      required: [true, "Please provide job type"],
      enum: {
        values: [
          "Full-Time",
          "Part-Time",
          "Contract",
          "Internship",
          "Temporary",
        ],
        message: "Please make a valid selection from job type",
      },
    },
    minEducation: {
      type: String,
      required: [true, "Please provide minimum education required"],
      enum: {
        values: [
          "Bachelors",
          "Masters",
          "PhD",
          "Diploma",
          "Certification",
          "High School",
        ],
        message: "Please make a valid selection for minimum education required",
      },
    },
    positions: {
      type: Number,
      default: 1,
    },
    experience: {
      type: String,
      required: [true, "Please provide experience for this job"],
      enum: {
        values: ["None", "1-2 year", "2-5 year", "5+ year"],
        message: "Please make a valid selection for years of Experience",
      },
    },
    salary: {
      type: Number,
      required: [true, "Please provide salary expected for this job"],
    },
    postingDate: {
      type: Date,
      default: Date.now,
    },
    lastDate: {
      type: Date,
      default: () => {
        const now = new Date();
        now.setDate(now.getDate() + 60); // Add 60 days to the current date
        return now;
      },
    },
    applicantApplied: {
      type: [Object],
      select: false,
    },
  },
  { timestamps: true },
);

//Creating a Job Slug before saving the job.
jobSchema.pre("save", function (next) {
  //Creating slug for the job title before saving it to JobeeDB
  if (this.title) {
    this.slug = slugify(this.title, {
      lower: true,
      strict: true,
    });
  } else {
    this.slug = slugify("Untitled Job", {
      lower: true,
      strict: true,
    });
  }
  next();
});

// Setting up the Location before saving it to DB

jobSchema.pre("save", async function (next) {
  if (!this.address) {
    return next(new Error("Address is required for geocoding"));
  }

  try {
    const loc = await geoCoder.geocode(this.address);
    if (!loc || loc.length === 0) {
      return next(
        new Error("Unable to fetch geolocation for the provided address"),
      );
    }

    this.location = {
      type: "Point",
      coordinates: [loc[0].longitude, loc[0].latitude],
      formattedAddress: loc[0].formattedAddress,
      city: loc[0].city,
      state: loc[0].state,
      zipCode: loc[0].zipcode,
      country: loc[0].country,
    };
  } catch (error) {
    console.error("Geocoding error:", error.message);
    return next(error);
  }

  next();
});

export const Job = mongoose.model("Jobs", jobSchema);

// Sample Job to post with location
// {
//     "title": "Ruby on Rails Developer (Software Engineer)",
//     "description": "We are looking for a Ruby on Rails Developer to join our team and help them both build new products and work on existing processes. You will be part of a range of work streams from improving existing server and operation processes over translating functional requirements to code to developing new products from scratch.",
//     "email": "employeer@gmail.com",
//     "address": "200 Olympic Dr, Stafford, VA, 22554",
//     "company": "Star Tech",
//     "industry": [
//         "Information Technology"
//     ],
//     "jobType": "Full-Time",
//     "minEducation": "Masters",
//     "positions": 1,
//     "experience": "2 year-5 year",
//     "salary": 110000
// }

//Geocoder API - Schema Changes to get the location
// location: {
//         type: {
//             type: String,
//             enum: ["Point"], // Specify the type of the location
//         },
//         coordinates: {
//             type: [Number], // Array of numbers for longitude and latitude
//             index: "2dsphere", // Create a 2dsphere index for geospatial queries
//         },
//         formattedAddress: String,
//         city: String,
//         state: String,
//         zipCode: String,
//         country: String,
//     },

//Sample data to search Jobs in radius
// {
//     "title": "NodeJS Developer",
//     "description": "Must be a Fullstack developer, able to implement Rest APIs in MERN paradigm. Should be able to work with MongoDB, ExpressJS, ReactJS and NodeJS. Should be able to work with Git and Github.",
//     "email": "employeer@gmail.com",
//     "address": "651 Rr 2, Oquawa, IL, 61469",
//     "company": "Knack Tech Ltd",
//     "industry": [
//         "Information Technology"
//     ],
//     "jobType": "Full-Time",
//     "minEducation": "Bachelors",
//     "positions": 5,
//     "experience": "5+ year",
//     "salary": 1050000
// }
