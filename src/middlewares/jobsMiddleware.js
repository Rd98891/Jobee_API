import mongoose from "mongoose";

export const checkParamType = (req, res, next) => {
  const { param1, param2 } = req.params;
  console.log("Param1:", param1);
  console.log("Param2:", param2);

  if (mongoose.Types.ObjectId.isValid(param1)) {
    req.params.id = param1; // Treat param1 as ID
    req.params.slug = param2; // Treat param2 as Slug
    return next(); // Continue with the current route (getJobByIdandSlug)
  }

  req.params.title = param1; // Treat param1 as Title
  req.params.salary = param2; // Treat param2 as Salary
  return next("route"); // Skip to the next matching route (getJobByTitleandSalary)
};
