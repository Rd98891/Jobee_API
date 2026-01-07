class APIFilter {
  constructor(mongoQuery, queryStr) {
    this.mongoQuery = mongoQuery;
    this.queryStr = queryStr;
  }

  // Filtering jobs based on query parameters
  // Example: /api/v1/jobs?location=Chicago
  queryfilter() {
    // 1. Filtering
    const queryObj = { ...this.queryStr };

    // Exclude reserved fields
    const excludedFields = ["sort", "page", "limit", "fields", "search"];
    excludedFields.forEach((field) => delete queryObj[field]);
    
    // 2. Process operator parameters (e.g., salary[gt])
    const processedQuery = {};

    for (const key in queryObj) {
      // Check if it's an operator pattern (e.g., salary[gt])
      if (key.includes("[") && key.includes("]")) {
        const fieldName = key.split("[")[0];
        const operator = key.split("[")[1].replace("]", "");

        // Initialize nested object if needed
        if (!processedQuery[fieldName]) {
          processedQuery[fieldName] = {};
        }

        if (operator === "in") {
          try {
            // First try parsing as JSON
            let arrayValue;
            try {
              arrayValue = JSON.parse(queryObj[key]);
            } catch {
              // If direct parsing fails, try wrapping in square brackets
              try {
                arrayValue = JSON.parse(`[${queryObj[key]}]`);
              } catch {
                // If still fails, fall back to splitting
                throw new Error("Parse failed");
              }
            }

            // Ensure it's an array
            processedQuery[fieldName]["$" + operator] = Array.isArray(
              arrayValue,
            )
              ? arrayValue
              : [arrayValue];
          } catch (error) {
            // Fall back to comma-separated logic, strip any quotes
            processedQuery[fieldName]["$" + operator] = queryObj[key]
              .split(",")
              .map((item) => item.trim().replace(/^["'](.*)["']$/, "$1"));
          }
        } else {
          // Add operator with $ prefix
          processedQuery[fieldName]["$" + operator] = !isNaN(queryObj[key])
            ? Number(queryObj[key])
            : queryObj[key];
        }
      } else {
        // Regular field, no processing needed
        processedQuery[key] = queryObj[key];
      }
    }

    console.log("Processed query:", processedQuery);

    this.mongoQuery = this.mongoQuery.find(processedQuery);

    return this;
  }

  //  Sorting jobs based on query parameters
  // Example: /api/v1/jobs?sort=salary,jobType
  querySort() {
    if (this.queryStr.sort) {
      // Split by comma and process each field
      const sortBy = this.queryStr.sort.split(",").join(" ");
      console.log(sortBy);
      this.mongoQuery = this.mongoQuery.sort(sortBy);
    } else {
      // Default sort by creation date (newest first)
      this.mongoQuery = this.mongoQuery.sort("-createdAt");
    }
    return this;
  }

  // Limits the fields to be returned
  // Example: /api/v1/jobs?fields=title,salary
  queryFields() {
    if (this.queryStr.fields) {
      const fields = this.queryStr.fields.split(",").join(" ");
      this.mongoQuery = this.mongoQuery.select(fields);
    }
    else {
      this.mongoQuery = this.mongoQuery.select("-__v");
    }
    return this;
  } 

  // Search by query
  // Example: /api/v1/jobs?search=developer
  querySearch() {
    if (this.queryStr.search) {
      const searchText = this.queryStr.search.split("-").join(" ");
      this.mongoQuery = this.mongoQuery.find({ $text: { $search: searchText } });
    }
    return this;
  }

  // Pagination
  // Example: /api/v1/jobs?page=2&limit=10
  queryPagination() {
    const page = (this.queryStr.page * 1) || 1;
    const limit = this.queryStr.limit * 1 || 10;
    const skip = (page - 1) * limit;

    this.mongoQuery = this.mongoQuery.skip(skip).limit(limit);

    return this;
  }
}

export default APIFilter;
