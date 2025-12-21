# Issue with Route Ordering in Jobs API

## Problem
When hitting the URL `/api/v1/job/Developer/1050000`, the `getJobByIdandSlug` controller is called instead of `getJobByTitleandSalary`. This happens because Express matches routes in the order they are defined, and `/api/v1/job/:id/:slug` is defined before `/api/v1/job/:title/:salary`.


### Root Cause
1. Express matches routes sequentially, and `/api/v1/job/:id/:slug` is matched first.
2. The `getJobByIdandSlug` controller tries to cast `"Developer"` (a string) into a MongoDB ObjectId, which fails and results in a `CastError`.

---

## Solution: Use Middleware to Differentiate Between ID and Title

### Middleware: `checkParamType`
The `checkParamType` middleware determines whether the first parameter (`param1`) in the URL is a valid MongoDB ObjectId. Based on this, it decides whether to call the `getJobByIdandSlug` controller or skip to the `getJobByTitleandSalary` controller.

### Implementation

#### Old `jobs.js` File
```javascript
//Router to Controller for getting a job by Id AND Slug
router.route("/job/:id/:slug").get(getJobByIdandSlug);
//Router to Controller for getting a job by title and salary >= 1500000
router.route("/job/:title/:salary").get(getJobByTitleandSalary);
```

#### Updated `jobs.js` File
```javascript
import express from "express";
import { getJobByIdandSlug, getJobByTitleandSalary } from "../controllers/jobsController.js";
import { checkParamType } from "../middlewares/checkParamType.js";

const router = express.Router();

// Route with middleware to differentiate between ID and Title
router.route("/job/:param1/:param2").get(checkParamType, getJobByIdandSlug, getJobByTitleandSalary);

export default router;
```