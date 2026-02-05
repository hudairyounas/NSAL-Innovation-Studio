/**
 * Safe Data Access Utilities
 * Provides helper functions to safely access nested data with fallbacks
 */

/**
 * Safely get a nested property from an object
 * @param {Object} obj - The object to access
 * @param {String} path - Dot-notation path (e.g., "user.profile.name")
 * @param {*} defaultValue - Default value if path doesn't exist
 * @returns {*} Value at path or defaultValue
 */
export const safeGet = (obj, path, defaultValue = "") => {
  if (!obj) return defaultValue;

  try {
    const value = path.split(".").reduce((current, key) => current?.[key], obj);
    return value !== undefined && value !== null ? value : defaultValue;
  } catch (error) {
    return defaultValue;
  }
};

/**
 * Safely access array with default empty array
 * @param {Array} arr - Array to access
 * @returns {Array} Original array or empty array
 */
export const safeArray = (arr) => {
  return Array.isArray(arr) ? arr : [];
};

/**
 * Safely get string with default
 * @param {String} str - String value
 * @param {String} defaultValue - Default if falsy
 * @returns {String}
 */
export const safeString = (str, defaultValue = "Not Available") => {
  return str || defaultValue;
};

/**
 * Safely get number with default
 * @param {Number} num - Number value
 * @param {Number} defaultValue - Default if not a number
 * @returns {Number}
 */
export const safeNumber = (num, defaultValue = 0) => {
  const parsed = typeof num === "number" ? num : parseFloat(num);
  return isNaN(parsed) ? defaultValue : parsed;
};

/**
 * Safely format date with fallback
 * @param {Date|String} date - Date to format
 * @param {String} defaultValue - Default if invalid date
 * @returns {String}
 */
export const safeDate = (date, defaultValue = "N/A") => {
  if (!date) return defaultValue;

  try {
    const d = new Date(date);
    return isNaN(d.getTime()) ? defaultValue : d.toLocaleDateString();
  } catch (error) {
    return defaultValue;
  }
};

/**
 * Safely get image URL with fallback placeholder
 * @param {String} imageUrl - Image URL
 * @param {String} placeholder - Placeholder image
 * @returns {String}
 */
export const safeImageUrl = (imageUrl, placeholder = "/placeholder.png") => {
  return imageUrl || placeholder;
};

/**
 * Check if object has schema version (indicates new vs old data)
 * @param {Object} obj - Object to check
 * @returns {Boolean}
 */
export const hasSchemaVersion = (obj) => {
  return obj && typeof obj.schemaVersion === "number";
};

/**
 * Get schema version with default
 * @param {Object} obj - Object to check
 * @returns {Number} Schema version (0 = old data, 1+ = versioned data)
 */
export const getSchemaVersion = (obj) => {
  return safeNumber(obj?.schemaVersion, 0);
};

/**
 * Safe object spread with defaults
 * Useful for ensuring objects have required fields
 * @param {Object} obj - Source object
 * @param {Object} defaults - Default values
 * @returns {Object} Merged object with defaults
 */
export const withDefaults = (obj, defaults) => {
  return { ...defaults, ...obj };
};

export default {
  safeGet,
  safeArray,
  safeString,
  safeNumber,
  safeDate,
  safeImageUrl,
  hasSchemaVersion,
  getSchemaVersion,
  withDefaults,
};
