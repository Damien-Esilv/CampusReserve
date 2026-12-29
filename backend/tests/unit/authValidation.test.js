import { describe, expect, it } from "vitest";
import {
  isValidLoginPayload,
  isValidPassword,
  isValidRegisterPayload,
  isValidSelfRegisterRole
} from "../../src/utils/authValidation.js";

describe("authValidation helpers", () => {
  it("validates passwords with at least 6 characters", () => {
    expect(isValidPassword("Campus123!")).toBe(true);
    expect(isValidPassword("123456")).toBe(true);
    expect(isValidPassword("12345")).toBe(false);
    expect(isValidPassword("")).toBe(false);
    expect(isValidPassword(123456)).toBe(false);
  });

  it("allows only student and teacher for self-registration role", () => {
    expect(isValidSelfRegisterRole("student")).toBe(true);
    expect(isValidSelfRegisterRole("teacher")).toBe(true);
    expect(isValidSelfRegisterRole("manager")).toBe(false);
    expect(isValidSelfRegisterRole("admin")).toBe(false);
    expect(isValidSelfRegisterRole("")).toBe(false);
  });

  it("validates registration payloads", () => {
    expect(
      isValidRegisterPayload({
        name: "Alice Martin",
        email: "alice@edu.devinci.fr",
        password: "Password1"
      })
    ).toBe(true);

    expect(
      isValidRegisterPayload({
        name: "Prof Bob",
        email: "bob@edu.devinci.fr",
        password: "Password1",
        role: "teacher"
      })
    ).toBe(true);

    expect(
      isValidRegisterPayload({
        name: "Eve",
        email: "eve@edu.devinci.fr",
        password: "Password1",
        role: "admin"
      })
    ).toBe(false);

    expect(
      isValidRegisterPayload({
        name: "Alice",
        email: "not-an-email",
        password: "Password1"
      })
    ).toBe(false);

    expect(
      isValidRegisterPayload({
        name: "Alice",
        email: "alice@edu.devinci.fr",
        password: "short"
      })
    ).toBe(false);
  });

  it("validates login payloads", () => {
    expect(
      isValidLoginPayload({
        email: "alice@edu.devinci.fr",
        password: "Password1"
      })
    ).toBe(true);

    expect(isValidLoginPayload({ email: "invalid", password: "Password1" })).toBe(false);
    expect(isValidLoginPayload({ email: "alice@edu.devinci.fr", password: "" })).toBe(false);
    expect(isValidLoginPayload(null)).toBe(false);
  });
});
