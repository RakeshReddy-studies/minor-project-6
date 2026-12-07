const FIELD_RULES = {
  title: { label: "Title", min: 3, max: 160 },
  content: { label: "Content", min: 10, max: 20000 },
  author: { label: "Author Name", min: 2, max: 80 },
  category: { label: "Category", min: 2, max: 50 }
};

/**
 * Normalizes incoming payload fields (supporting `authorName` as an alias for `author`).
 * @param {Object} body
 * @returns {Object}
 */
function normalizePayload(body = {}) {
  const normalized = { ...body };
  if (normalized.author === undefined && normalized.authorName !== undefined) {
    normalized.author = normalized.authorName;
  }
  return normalized;
}

/**
 * Validates a single string field against length rules.
 * @param {string} field
 * @param {unknown} value
 * @returns {string|null} Error message or null if valid.
 */
function validateStringField(field, value) {
  const { label, min, max } = FIELD_RULES[field];

  if (typeof value !== "string") {
    return `${label} must be a valid string.`;
  }

  const trimmed = value.trim();
  if (trimmed.length < min) {
    return `${label} must be at least ${min} characters long.`;
  }

  if (trimmed.length > max) {
    return `${label} must not exceed ${max} characters.`;
  }

  return null;
}

/**
 * Validates POST /posts requests. All 4 core fields are required.
 */
function validateCreatePost(req, res, next) {
  const payload = normalizePayload(req.body);
  const errors = [];
  const sanitized = {};

  for (const field of Object.keys(FIELD_RULES)) {
    const rawValue = payload[field];

    if (rawValue === undefined || rawValue === null || String(rawValue).trim() === "") {
      errors.push(`${FIELD_RULES[field].label} is required.`);
      continue;
    }

    const fieldError = validateStringField(field, rawValue);
    if (fieldError) {
      errors.push(fieldError);
    } else {
      sanitized[field] = rawValue.trim();
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: "Validation failed",
      details: errors
    });
  }

  req.validatedBody = sanitized;
  next();
}

/**
 * Validates PUT /posts/:id requests.
 * At least one modifiable field (title, content, category, or author) must be supplied.
 */
function validateUpdatePost(req, res, next) {
  const payload = normalizePayload(req.body);
  const errors = [];
  const sanitized = {};

  for (const field of Object.keys(FIELD_RULES)) {
    if (payload[field] !== undefined) {
      const fieldError = validateStringField(field, payload[field]);
      if (fieldError) {
        errors.push(fieldError);
      } else {
        sanitized[field] = payload[field].trim();
      }
    }
  }

  if (Object.keys(sanitized).length === 0 && errors.length === 0) {
    errors.push("Provide at least one field to update: title, content, category, or author.");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: "Validation failed",
      details: errors
    });
  }

  req.validatedBody = sanitized;
  next();
}

module.exports = {
  validateCreatePost,
  validateUpdatePost
};
