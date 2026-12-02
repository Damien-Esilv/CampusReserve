import { describe, it, expect } from "vitest";
import {
  isValidDateValue,
  isValidStatus,
  isValidTimeWindow
} from "../../src/utils/reservationValidation.js";

describe("reservationValidation (unit)", () => {
  it("accepts valid dates and rejects the others", () => {
    expect(isValidDateValue("2026-12-01T10:00:00Z")).toBe(true);
    expect(isValidDateValue(new Date())).toBe(true);
    expect(isValidDateValue("not-a-date")).toBe(false);
    expect(isValidDateValue("")).toBe(false);
    expect(isValidDateValue(undefined)).toBe(false);
  });

  it("accepts a time window where endTime is after startTime", () => {
    expect(isValidTimeWindow("2026-12-01T10:00:00Z", "2026-12-01T12:00:00Z")).toBe(true);
  });

  it("rejects a reversed, empty or invalid time window", () => {
    expect(isValidTimeWindow("2026-12-01T12:00:00Z", "2026-12-01T10:00:00Z")).toBe(false);
    expect(isValidTimeWindow("2026-12-01T10:00:00Z", "2026-12-01T10:00:00Z")).toBe(false);
    expect(isValidTimeWindow("not-a-date", "2026-12-01T10:00:00Z")).toBe(false);
  });

  it("only accepts the known statuses", () => {
    expect(isValidStatus("pending")).toBe(true);
    expect(isValidStatus("confirmed")).toBe(true);
    expect(isValidStatus("cancelled")).toBe(true);
    expect(isValidStatus("done")).toBe(false);
  });
});
