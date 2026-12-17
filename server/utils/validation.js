// server/utils/validation.js

const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const isPlainObject = (value) =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const normalizeEmail = (email) => email.trim().toLowerCase();

const isValidEmail = (email) => {
  if (!isNonEmptyString(email)) return false;
  const trimmed = email.trim();
  return trimmed.length <= 254 && EMAIL_REGEX.test(trimmed);
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isValidObjectId = (id) =>
  typeof id === 'string' &&
  OBJECT_ID_REGEX.test(id) &&
  mongoose.Types.ObjectId.isValid(id);

const parseOptionalDate = (value) => {
  if (value === undefined || value === null || value === '') {
    return { valid: true, value: null };
  }
  if (typeof value !== 'string' && typeof value !== 'number' && !(value instanceof Date)) {
    return { valid: false, value: null };
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return { valid: false, value: null };
  }
  return { valid: true, value: date };
};

module.exports = {
  isPlainObject,
  isNonEmptyString,
  normalizeEmail,
  isValidEmail,
  escapeRegex,
  isValidObjectId,
  parseOptionalDate,
};
