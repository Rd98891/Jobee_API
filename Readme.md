# Jobee_API

A comprehensive Node.js REST API for job management with geolocation-based search, advanced filtering, and API key authentication. Built with Express.js, MongoDB, and modern ES modules [[memory:5348716]].

## Table of Contents

- [Features](#features)
- [Technologies Used](#technologies-used)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Usage](#usage)
- [API Endpoints](#api-endpoints)
  - [Job Management](#job-management)
  - [Authentication](#authentication)
- [Request Examples](#request-examples)
- [Error Handling](#error-handling)
- [Contributing](#contributing)
- [License](#license)

## Features

- **Complete Job CRUD Operations**: Create, read, update, and delete job postings
- **Geolocation-Based Search**: Find jobs within a specified radius using zip codes
- **Advanced Filtering & Sorting**: Filter jobs by multiple criteria with MongoDB operators
- **Job Statistics**: Get aggregated statistics by job topics/keywords
- **API Key Authentication**: Secure endpoints with generated API keys
- **Auto-Geocoding**: Automatic location data generation from addresses
- **URL-Friendly Slugs**: SEO-friendly job URLs with auto-generated slugs
- **Comprehensive Error Handling**: Global error handling with detailed error responses
- **Input Validation**: Extensive validation for job data integrity

## Technologies Used

- **Backend Framework**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM [[memory:5348725]]
- **Module System**: ES Modules (type: "module") [[memory:5348716]]
- **Geocoding**: Node-Geocoder for location services
- **Validation**: Mongoose validators and custom validation
- **Slug Generation**: Slugify for URL-friendly job titles
- **Environment Management**: dotenv for configuration
- **Development**: Nodemon for auto-restart during development

## Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/RD2153874/Jobee_API.git
   cd Jobee_API
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables** (see [Environment Configuration](#environment-configuration))

4. **Start the server**:
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm run prod
   
   # Standard start
   npm start
   ```

## Environment Configuration

Create a `config/config.env` file with the following variables:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
MONGO_URI=mongodb://localhost:27017/JobeeDB

# Geocoder Configuration (for location services)
GEOCODER_PROVIDER=mapquest
GEOCODER_API_KEY=your_geocoder_api_key
```

**Required Geocoder Setup**: 
- Sign up for a geocoding service (MapQuest, Google Maps, OpenCage, etc.)
- Get your API key and add it to the environment variables
- The API supports multiple providers through node-geocoder

## Usage

The server runs on `http://localhost:3000` by default. All API endpoints are prefixed with `/api/v1`.

Base URL: `http://localhost:3000/api/v1`

## API Endpoints

### Job Management

#### Get All Jobs
- **GET** `/jobs`
- **Description**: Retrieve all jobs with optional filtering and sorting
- **Query Parameters**:
  - `company`: Filter by company name
  - `jobType`: Filter by job type (Full-Time, Part-Time, Contract, Internship, Temporary)
  - `experience`: Filter by experience level (None, 1-2 year, 2-5 year, 5+ year)
  - `salary[gte]`: Minimum salary filter
  - `salary[lte]`: Maximum salary filter
  - `industry[in]`: Filter by industries (comma-separated)
  - `sort`: Sort fields (comma-separated, use `-` for descending)

#### Get Job by ID and Slug
- **GET** `/job/:id/:slug`
- **Description**: Retrieve a specific job by MongoDB ID and URL slug

#### Get Jobs by Title and Salary
- **GET** `/job/:title/:salary`
- **Description**: Find jobs matching title (case-insensitive) with salary greater than or equal to specified amount

#### Create New Job
- **POST** `/job/new`
- **Description**: Create a new job posting
- **Required Fields**: title, description, address, company, industry, jobType, minEducation, experience, salary

#### Update Job
- **PUT** `/job/:id`
- **Description**: Update an existing job by ID

#### Delete Job
- **DELETE** `/job/:id`
- **Description**: Delete a job by ID

#### Get Jobs Within Radius
- **GET** `/jobs/:zipcode/:radius`
- **Description**: Find all jobs within specified radius (in miles) of a zip code
- **Example**: `/jobs/22554/50` (jobs within 50 miles of zip code 22554)

#### Get Job Statistics
- **GET** `/stats/:topic`
- **Description**: Get aggregated statistics for jobs matching a topic/keyword
- **Returns**: Average salary, job count, salary ranges grouped by experience level

### Authentication

#### Generate API Key
- **GET** `/test/generate-key`
- **Description**: Generate a new API key for authentication

#### Access Protected Data
- **GET** `/test/protected-data`
- **Description**: Access protected endpoint (requires API key in header)
- **Headers**: `x-api-key: your_api_key`

#### Access Public Data
- **GET** `/test/public-data`
- **Description**: Access public endpoint (no authentication required)

## Request Examples

### Create a New Job
```http
POST /api/v1/job/new
Content-Type: application/json

{
  "title": "Senior Full Stack Developer",
  "description": "We are looking for an experienced full stack developer to join our team...",
  "email": "hr@company.com",
  "address": "123 Tech Street, San Francisco, CA, 94105",
  "company": "Tech Innovations Inc",
  "industry": ["Information Technology"],
  "jobType": "Full-Time",
  "minEducation": "Bachelors",
  "positions": 2,
  "experience": "2-5 year",
  "salary": 120000
}
```

### Filter Jobs by Salary Range and Industry
```http
GET /api/v1/jobs?salary[gte]=80000&salary[lte]=150000&industry[in]=Information Technology,Finance&sort=-salary
```

### Get Jobs Within 25 Miles of Zip Code
```http
GET /api/v1/jobs/94105/25
```

### Generate and Use API Key
```http
# 1. Generate API key
GET /api/v1/test/generate-key

# 2. Use API key for protected endpoint
GET /api/v1/test/protected-data
x-api-key: your_generated_api_key
```

## Error Handling

The API includes comprehensive error handling:

- **400 Bad Request**: Invalid input data or malformed requests
- **401 Unauthorized**: Missing API key for protected endpoints
- **403 Forbidden**: Invalid API key
- **404 Not Found**: Resource not found or invalid routes
- **500 Internal Server Error**: Server-side errors with detailed logging

All errors return a consistent JSON format:
```json
{
  "success": false,
  "error": "Error message",
  "message": "Detailed description"
}
```

## Job Schema

The job model includes the following fields:

- **title**: String (required, max 100 chars)
- **slug**: Auto-generated URL-friendly slug
- **description**: String (required, max 1000 chars)
- **email**: Valid email address
- **address**: String (required, max 500 chars)
- **location**: Auto-generated geolocation data
- **company**: String (required)
- **industry**: Array of valid industries
- **jobType**: Enum (Full-Time, Part-Time, Contract, Internship, Temporary)
- **minEducation**: Enum (Bachelors, Masters, PhD, Diploma, Certification, High School)
- **positions**: Number (default: 1)
- **experience**: Enum (None, 1-2 year, 2-5 year, 5+ year)
- **salary**: Number (required)
- **postingDate**: Date (auto-generated)
- **lastDate**: Date (auto-generated, 60 days from posting)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Create a Pull Request

## License

This project is licensed under the ISC License.
