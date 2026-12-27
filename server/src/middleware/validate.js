import mongoose from 'mongoose';
import { SEVERITY_VALUES, STATUS_VALUES } from '../models/Incident.js';

const ENVIRONMENT_VALUES = ['production', 'staging', 'development'];

/**
 * Helper to create an HTTP error with optional field-level validation details.
 */
export function createHttpError(status, message, details = null) {
  const err = new Error(message);
  err.status = status;
  if (details) {
    err.details = details;
  }
  return err;
}

/**
 * Middleware validating `:id` as a MongoDB ObjectId.
 */
export function validateObjectId(req, res, next) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(createHttpError(400, 'Invalid incident ID format'));
  }
  return next();
}

/**
 * Sanitizes and validates tags array from incoming request payload.
 * Returns null if tags is not an array or contains non-string elements.
 */
function normalizeTags(rawTags) {
  if (rawTags === undefined) return undefined;
  if (!Array.isArray(rawTags)) return null;
  if (rawTags.some((t) => typeof t !== 'string')) return null;

  const cleaned = [
    ...new Set(
      rawTags
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];
  return cleaned;
}

/**
 * Validates payload for creating a new incident.
 */
export function validateCreateIncident(req, res, next) {
  const { title, description, service, severity, status, assignee, environment, tags } = req.body ?? {};
  const errors = {};

  if (typeof title !== 'string' || title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters.';
  } else if (title.trim().length > 140) {
    errors.title = 'Title cannot exceed 140 characters.';
  }

  if (typeof description !== 'string' || description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  } else if (description.trim().length > 2000) {
    errors.description = 'Description cannot exceed 2000 characters.';
  }

  if (typeof service !== 'string' || service.trim().length < 2) {
    errors.service = 'Service name must be at least 2 characters.';
  } else if (service.trim().length > 60) {
    errors.service = 'Service name cannot exceed 60 characters.';
  }

  if (severity !== undefined && !SEVERITY_VALUES.includes(severity)) {
    errors.severity = `Severity must be one of: ${SEVERITY_VALUES.join(', ')}.`;
  }

  if (status !== undefined && !STATUS_VALUES.includes(status)) {
    errors.status = `Status must be one of: ${STATUS_VALUES.join(', ')}.`;
  }

  if (environment !== undefined && !ENVIRONMENT_VALUES.includes(environment)) {
    errors.environment = `Environment must be one of: ${ENVIRONMENT_VALUES.join(', ')}.`;
  }

  if (assignee !== undefined && (typeof assignee !== 'string' || assignee.trim().length > 80)) {
    errors.assignee = 'Assignee name cannot exceed 80 characters.';
  }

  const normalizedTags = normalizeTags(tags);
  if (tags !== undefined) {
    if (normalizedTags === null) {
      errors.tags = 'Tags must be an array of strings.';
    } else if (normalizedTags.length > 6) {
      errors.tags = 'A maximum of 6 tags is allowed.';
    } else if (normalizedTags.some((tag) => tag.length > 24)) {
      errors.tags = 'Each tag must be 24 characters or fewer.';
    }
  }

  if (Object.keys(errors).length > 0) {
    return next(createHttpError(400, 'Validation failed', errors));
  }

  req.validatedBody = {
    title: title.trim(),
    description: description.trim(),
    service: service.trim(),
    severity: severity ?? 'medium',
    status: status ?? 'open',
    assignee: assignee && assignee.trim() ? assignee.trim() : 'Unassigned',
    environment: environment ?? 'production',
    tags: normalizedTags ?? [],
  };

  return next();
}

/**
 * Validates partial or full update payload for an existing incident.
 */
export function validateUpdateIncident(req, res, next) {
  const body = req.body;
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return next(createHttpError(400, 'Request body must be a JSON object.'));
  }

  const allowedFields = [
    'title',
    'description',
    'service',
    'severity',
    'status',
    'assignee',
    'environment',
    'tags',
  ];

  const updates = {};
  const errors = {};

  for (const field of allowedFields) {
    if (body[field] === undefined) continue;

    switch (field) {
      case 'title':
        if (typeof body.title !== 'string' || body.title.trim().length < 3 || body.title.trim().length > 140) {
          errors.title = 'Title must be between 3 and 140 characters.';
        } else {
          updates.title = body.title.trim();
        }
        break;
      case 'description':
        if (
          typeof body.description !== 'string' ||
          body.description.trim().length < 10 ||
          body.description.trim().length > 2000
        ) {
          errors.description = 'Description must be between 10 and 2000 characters.';
        } else {
          updates.description = body.description.trim();
        }
        break;
      case 'service':
        if (typeof body.service !== 'string' || body.service.trim().length < 2 || body.service.trim().length > 60) {
          errors.service = 'Service name must be between 2 and 60 characters.';
        } else {
          updates.service = body.service.trim();
        }
        break;
      case 'severity':
        if (!SEVERITY_VALUES.includes(body.severity)) {
          errors.severity = `Severity must be one of: ${SEVERITY_VALUES.join(', ')}.`;
        } else {
          updates.severity = body.severity;
        }
        break;
      case 'status':
        if (!STATUS_VALUES.includes(body.status)) {
          errors.status = `Status must be one of: ${STATUS_VALUES.join(', ')}.`;
        } else {
          updates.status = body.status;
        }
        break;
      case 'environment':
        if (!ENVIRONMENT_VALUES.includes(body.environment)) {
          errors.environment = `Environment must be one of: ${ENVIRONMENT_VALUES.join(', ')}.`;
        } else {
          updates.environment = body.environment;
        }
        break;
      case 'assignee':
        if (typeof body.assignee !== 'string' || body.assignee.trim().length > 80) {
          errors.assignee = 'Assignee name cannot exceed 80 characters.';
        } else {
          updates.assignee = body.assignee.trim() || 'Unassigned';
        }
        break;
      case 'tags': {
        const normalizedTags = normalizeTags(body.tags);
        if (normalizedTags === null) {
          errors.tags = 'Tags must be an array of strings.';
        } else if (normalizedTags.length > 6) {
          errors.tags = 'A maximum of 6 tags is allowed.';
        } else if (normalizedTags.some((tag) => tag.length > 24)) {
          errors.tags = 'Each tag must be 24 characters or fewer.';
        } else {
          updates.tags = normalizedTags;
        }
        break;
      }
      default:
        break;
    }
  }

  if (Object.keys(errors).length > 0) {
    return next(createHttpError(400, 'Validation failed', errors));
  }

  if (Object.keys(updates).length === 0) {
    return next(createHttpError(400, 'Provide at least one valid field to update.'));
  }

  req.validatedBody = updates;
  return next();
}

/**
 * Validates payload for adding a note to an incident timeline.
 */
export function validateNote(req, res, next) {
  const { author, message } = req.body ?? {};
  const errors = {};

  if (typeof author !== 'string' || author.trim().length < 2) {
    errors.author = 'Author name must be at least 2 characters.';
  } else if (author.trim().length > 80) {
    errors.author = 'Author name cannot exceed 80 characters.';
  }

  if (typeof message !== 'string' || message.trim().length < 2) {
    errors.message = 'Note message must be at least 2 characters.';
  } else if (message.trim().length > 1000) {
    errors.message = 'Note message cannot exceed 1000 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return next(createHttpError(400, 'Validation failed', errors));
  }

  req.validatedNote = {
    author: author.trim(),
    message: message.trim(),
    type: 'comment',
  };

  return next();
}

