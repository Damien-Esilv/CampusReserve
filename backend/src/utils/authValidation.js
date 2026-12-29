import { isNonEmptyString, isValidEmail } from "./userValidation.js";

export const SELF_REGISTER_ROLES = ["student", "teacher"];

export function isValidPassword(password) {
  return typeof password === "string" && password.length >= 6;
}

export function isValidSelfRegisterRole(role) {
  return typeof role === "string" && SELF_REGISTER_ROLES.includes(role.trim());
}

/**
 * Validates a public registration payload (pure unit-testable helper).
 * Self-registration is restricted to student and teacher roles.
 */
export function isValidRegisterPayload(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }
  if (!isNonEmptyString(data.name) || !isValidEmail(data.email)) {
    return false;
  }
  if (!isValidPassword(data.password)) {
    return false;
  }
  if (data.role !== undefined && !isValidSelfRegisterRole(data.role)) {
    return false;
  }
  return true;
}

/**
 * Validates a login payload (pure unit-testable helper).
 */
export function isValidLoginPayload(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }
  return isValidEmail(data.email) && isNonEmptyString(data.password);
}
