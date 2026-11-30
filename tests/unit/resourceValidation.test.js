import { describe, it, expect } from "vitest";
import {
  isNonEmptyString,
  isPositiveInteger,
  isValidResource
} from "../../src/utils/resourceValidation.js";

describe("resourceValidation (unit)", () => {
  const validResource = {
    name: "Amphithéâtre A",
    category: "room",
    capacity: 150,
    location: "Bâtiment A - RDC",
    status: "available"
  };

  it("returns true for a valid resource payload", () => {
    expect(isValidResource(validResource)).toBe(true);
  });

  it("returns false when data is null or missing required strings", () => {
    expect(isValidResource(null)).toBe(false);
    expect(isValidResource({ ...validResource, name: "   " })).toBe(false);
    expect(isValidResource({ ...validResource, category: undefined })).toBe(false);
    expect(isValidResource({ ...validResource, location: "" })).toBe(false);
    expect(isValidResource({ ...validResource, status: 123 })).toBe(false);
  });

  it("validates strictly positive integer capacity", () => {
    expect(isPositiveInteger(1)).toBe(true);
    expect(isPositiveInteger(0)).toBe(false);
    expect(isPositiveInteger(-5)).toBe(false);
    expect(isPositiveInteger(2.5)).toBe(false);
    expect(isPositiveInteger("30")).toBe(false);
    expect(isValidResource({ ...validResource, capacity: 0 })).toBe(false);
    expect(isValidResource({ ...validResource, capacity: "30" })).toBe(false);
  });

  it("validates non-empty strings", () => {
    expect(isNonEmptyString("room")).toBe(true);
    expect(isNonEmptyString("   ")).toBe(false);
    expect(isNonEmptyString(42)).toBe(false);
  });
});
