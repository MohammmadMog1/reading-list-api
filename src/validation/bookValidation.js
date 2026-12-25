const ALLOWED_FIELDS = ["title", "author", "status", "rating", "tags"];

const ALLOWED_STATUSES = ["planned", "reading", "completed"];

function validateCreateBook(body) {
  const errors = [];

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return {
      valid: false,
      errors: [
        {
          field: "body",
          message: "Request body must be a JSON object",
        },
      ],
    };
  }

  // Unknown fields
  const unknownFields = Object.keys(body).filter(
    (key) => !ALLOWED_FIELDS.includes(key),
  );

  for (const field of unknownFields) {
    errors.push({
      field,
      message: `${field} is not allowed`,
    });
  }

  // Title
  if (typeof body.title !== "string" || body.title.trim() === "") {
    errors.push({
      field: "title",
      message: "title is required and must be a non-empty string",
    });
  }

  // Author
  if (typeof body.author !== "string" || body.author.trim() === "") {
    errors.push({
      field: "author",
      message: "author is required and must be a non-empty string",
    });
  }

  // Status
  if (!ALLOWED_STATUSES.includes(body.status)) {
    errors.push({
      field: "status",
      message: "status must be planned, reading, or completed",
    });
  }

  // Rating
  if (body.rating !== undefined) {
    if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) {
      errors.push({
        field: "rating",
        message: "rating must be an integer between 1 and 5",
      });
    }
  }

  // Tags
  if (body.tags !== undefined) {
    if (
      !Array.isArray(body.tags) ||
      !body.tags.every((tag) => typeof tag === "string" && tag.trim() !== "")
    ) {
      errors.push({
        field: "tags",
        message: "tags must be an array of non-empty strings",
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function validateUpdateBook(body) {
  const errors = [];

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return {
      valid: false,
      errors: [
        {
          field: "body",
          message: "Request body must be a JSON object",
        },
      ],
    };
  }

  const fields = Object.keys(body);

  if (fields.length === 0) {
    errors.push({
      field: "body",
      message: "Request body cannot be empty",
    });
  }

  const unknownFields = fields.filter(
    (field) => !ALLOWED_FIELDS.includes(field),
  );

  for (const field of unknownFields) {
    errors.push({
      field,
      message: `${field} is not allowed`,
    });
  }

  if (
    "title" in body &&
    (typeof body.title !== "string" || body.title.trim() === "")
  ) {
    errors.push({
      field: "title",
      message: "title must be a non-empty string",
    });
  }

  if (
    "author" in body &&
    (typeof body.author !== "string" || body.author.trim() === "")
  ) {
    errors.push({
      field: "author",
      message: "author must be a non-empty string",
    });
  }

  if ("status" in body && !ALLOWED_STATUSES.includes(body.status)) {
    errors.push({
      field: "status",
      message: "Invalid status",
    });
  }

  if (
    "rating" in body &&
    (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5)
  ) {
    errors.push({
      field: "rating",
      message: "rating must be an integer between 1 and 5",
    });
  }

  if (
    "tags" in body &&
    (!Array.isArray(body.tags) ||
      !body.tags.every((tag) => typeof tag === "string" && tag.trim() !== ""))
  ) {
    errors.push({
      field: "tags",
      message: "tags must be an array of non-empty strings",
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function validateBookQuery(query) {
  const errors = [];

  const allowedStatuses = ["planned", "reading", "completed"];
  const allowedSortFields = ["createdAt", "title", "rating"];
  const allowedOrders = ["asc", "desc"];

  if (query.status && !allowedStatuses.includes(query.status)) {
    errors.push({
      field: "status",
      message: "Invalid status",
    });
  }

  if (query.tag !== null && query.tag.trim() === "") {
    errors.push({
      field: "tag",
      message: "tag cannot be empty",
    });
  }

  if (query.search !== null && query.search.trim() === "") {
    errors.push({
      field: "search",
      message: "search cannot be empty",
    });
  }

  if (query.page !== null) {
    const page = Number(query.page);

    if (!Number.isInteger(page) || page < 1) {
      errors.push({
        field: "page",
        message: "page must be a positive integer",
      });
    }
  }

  if (query.limit !== null) {
    const limit = Number(query.limit);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      errors.push({
        field: "limit",
        message: "limit must be between 1 and 100",
      });
    }
  }

  if (query.sort && !allowedSortFields.includes(query.sort)) {
    errors.push({
      field: "sort",
      message: "Invalid sort field",
    });
  }

  if (query.order && !allowedOrders.includes(query.order)) {
    errors.push({
      field: "order",
      message: "order must be asc or desc",
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
module.exports = { validateCreateBook, validateUpdateBook, validateBookQuery };
