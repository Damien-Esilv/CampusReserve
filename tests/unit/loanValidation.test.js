import { describe, it, expect } from "vitest";
import {
  isValidCondition,
  isValidDateValue,
  isValidLoan,
  isValidLoanTimeRange,
  isValidStatus
} from "../../src/utils/loanValidation.js";

describe("loanValidation (unit)", () => {
  it("returns true for a valid loan payload", () => {
    const loan = {
      reservationId: "507f1f77bcf86cd799439012",
      pickupTime: "2026-11-15T10:00:00Z",
      condition: "intact",
      status: "checked_out"
    };
    expect(isValidLoan(loan)).toBe(true);
  });

  it("returns false when data is null or missing required fields", () => {
    expect(isValidLoan(null)).toBe(false);
    expect(isValidLoan({ pickupTime: "2026-11-15T10:00:00Z" })).toBe(false);
    expect(isValidLoan({ reservationId: "507f1f77bcf86cd799439012" })).toBe(false);
  });

  it("returns false when pickupTime is invalid or returnTime is earlier than pickupTime", () => {
    expect(isValidDateValue("not-a-date")).toBe(false);
    expect(isValidLoanTimeRange("2026-11-15T10:00:00Z", "2026-11-15T09:00:00Z")).toBe(false);
    expect(
      isValidLoan({
        reservationId: "507f1f77bcf86cd799439012",
        pickupTime: "2026-11-15T10:00:00Z",
        returnTime: "2026-11-15T09:00:00Z"
      })
    ).toBe(false);
  });

  it("validates allowed loan conditions and statuses", () => {
    expect(isValidCondition("intact")).toBe(true);
    expect(isValidCondition("damaged")).toBe(true);
    expect(isValidCondition("broken")).toBe(false);

    expect(isValidStatus("checked_out")).toBe(true);
    expect(isValidStatus("returned")).toBe(true);
    expect(isValidStatus("cancelled")).toBe(false);
  });
});
