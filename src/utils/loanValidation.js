export const LOAN_CONDITIONS = ["intact", "damaged", "missing"];
export const LOAN_STATUSES = ["checked_out", "returned", "overdue"];

/**
 * Checks whether a value can be parsed as a valid Date.
 */
export function isValidDateValue(value) {
  if (value instanceof Date) {
    return !Number.isNaN(value.getTime());
  }
  if (typeof value !== "string" && typeof value !== "number") {
    return false;
  }
  if (typeof value === "string" && value.trim() === "") {
    return false;
  }
  const timestamp = new Date(value).getTime();
  return !Number.isNaN(timestamp);
}

export function isValidCondition(condition) {
  return typeof condition === "string" && LOAN_CONDITIONS.includes(condition);
}

export function isValidStatus(status) {
  return typeof status === "string" && LOAN_STATUSES.includes(status);
}

/**
 * Validates that returnTime is not earlier than pickupTime when both are provided.
 */
export function isValidLoanTimeRange(pickupTime, returnTime) {
  if (!isValidDateValue(pickupTime)) {
    return false;
  }
  if (returnTime === undefined || returnTime === null) {
    return true;
  }
  if (!isValidDateValue(returnTime)) {
    return false;
  }
  return new Date(returnTime).getTime() >= new Date(pickupTime).getTime();
}

/**
 * Validates a full Loan creation payload (pure unit-testable helper).
 */
export function isValidLoan(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }
  if (!data.reservationId || !data.pickupTime) {
    return false;
  }
  if (!isValidLoanTimeRange(data.pickupTime, data.returnTime)) {
    return false;
  }
  if (data.condition !== undefined && !isValidCondition(data.condition)) {
    return false;
  }
  if (data.status !== undefined && !isValidStatus(data.status)) {
    return false;
  }
  return true;
}
