/**
 * Checks whether a value is a non-empty string after trimming.
 */
export function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Checks whether a value is a strictly positive integer (rejects strings/floats).
 */
export function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

/**
 * Validates a Resource creation or full update payload (pure unit-testable helper).
 */
export function isValidResource(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }
  return (
    isNonEmptyString(data.name) &&
    isNonEmptyString(data.category) &&
    isPositiveInteger(data.capacity) &&
    isNonEmptyString(data.location) &&
    isNonEmptyString(data.status)
  );
}
