export const USER_ROLES = ["student", "manager", "admin", "teacher"];
export const USER_STATUSES = ["active", "inactive"];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Checks whether a value is a non-empty string after trimming.
 */
export function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

/**
 * Checks whether a value is a valid email address string.
 */
export function isValidEmail(email) {
  return isNonEmptyString(email) && EMAIL_REGEX.test(email.trim());
}

export function isValidRole(role) {
  return typeof role === "string" && USER_ROLES.includes(role.trim());
}

export function isValidStatus(status) {
  return typeof status === "string" && USER_STATUSES.includes(status.trim());
}

/**
 * Validates a full User creation payload (pure unit-testable helper).
 */
export function isValidUser(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }
  if (!isNonEmptyString(data.name) || !isValidEmail(data.email)) {
    return false;
  }
  if (data.role !== undefined && !isValidRole(data.role)) {
    return false;
  }
  if (data.status !== undefined && !isValidStatus(data.status)) {
    return false;
  }
  return true;
}
