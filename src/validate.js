const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EVENT_FIELDS = ['title', 'city', 'date', 'capacity'];

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    return false;
  }
  const date = new Date(value + 'T00:00:00Z');
  return !isNaN(date) && date.toISOString().startsWith(value);
}

function validateEvent(body, partial = false) {
  const errors = [];
  const has = (field) => Object.hasOwn(body, field);

  for (const field of ['title', 'city']) {
    if (!has(field)) {
      if (!partial) errors.push(`${field} is required`);
    } else if (!isNonEmptyString(body[field])) {
      errors.push(`${field} must be a non-empty string`);
    }
  }

  if (!has('date')) {
    if (!partial) errors.push('date is required');
  } else if (!isValidDate(body.date)) {
    errors.push('date must be a valid date in YYYY-MM-DD format');
  }

  if (has('capacity') && !(Number.isInteger(body.capacity) && body.capacity > 0)) {
    errors.push('capacity must be an integer greater than 0');
  }

  return errors;
}

function pickEventFields(body) {
  const result = {};
  for (const field of EVENT_FIELDS) {
    if (Object.hasOwn(body, field)) {
      const value = body[field];
      result[field] = typeof value === 'string' ? value.trim() : value;
    }
  }
  return result;
}

module.exports = { validateEvent, pickEventFields };
