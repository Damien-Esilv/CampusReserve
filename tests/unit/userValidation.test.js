import { describe, it, expect } from "vitest";
import {
  isNonEmptyString,
  isValidEmail,
  isValidRole,
  isValidStatus,
  isValidUser
} from "../../src/utils/userValidation.js";

describe("userValidation (unit)", () => {
  it("returns true for a valid user payload", () => {
    const user = {
      name: "Alice Martin",
      email: "alice@edu.devinci.fr",
      role: "student",
      status: "active"
    };
    expect(isValidUser(user)).toBe(true);
  });

  it("returns false when data is null or missing required fields", () => {
    expect(isValidUser(null)).toBe(false);
    expect(isValidUser({ email: "alice@edu.devinci.fr" })).toBe(false);
    expect(isValidUser({ name: "Alice Martin" })).toBe(false);
    expect(isNonEmptyString("   ")).toBe(false);
  });

  it("validates email format", () => {
    expect(isValidEmail("alice@edu.devinci.fr")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);
    expect(isValidEmail("")).toBe(false);
    expect(
      isValidUser({
        name: "Alice Martin",
        email: "invalid-email"
      })
    ).toBe(false);
  });

  it("validates allowed user roles and statuses", () => {
    expect(isValidRole("student")).toBe(true);
    expect(isValidRole("manager")).toBe(true);
    expect(isValidRole("admin")).toBe(true);
    expect(isValidRole("teacher")).toBe(true);
    expect(isValidRole("guest")).toBe(false);

    expect(isValidStatus("active")).toBe(true);
    expect(isValidStatus("inactive")).toBe(true);
    expect(isValidStatus("suspended")).toBe(false);
  });
});
