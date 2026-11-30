export const RESERVATION_STATUSES = ["pending", "confirmed", "cancelled"];

/**
 * Checks whether a value can be parsed as a valid Date.
 */
export function isValidDateValue(value) {
  if (value instanceof Date) {
    return !Number.isNaN(value.getTime());
  }
  if (typeof value !== "string" || value.trim() === "") {
    return false;
  }
  return !Number.isNaN(Date.parse(value));
}

/**
 * Both dates must be valid and endTime must be strictly after startTime.
 */
export function isValidTimeWindow(startTime, endTime) {
  if (!isValidDateValue(startTime) || !isValidDateValue(endTime)) {
    return false;
  }
  return new Date(endTime).getTime() > new Date(startTime).getTime();
}

export function isValidStatus(status) {
  return typeof status === "string" && RESERVATION_STATUSES.includes(status);
}
