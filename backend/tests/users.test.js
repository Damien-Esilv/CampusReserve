import { beforeEach, describe, it, expect, vi } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import User from "../src/models/user.model.js";
import { authHeader } from "./helpers/authHelper.js";

const VALID_ID = "507f1f77bcf86cd799439021";
const MISSING_ID = "507f1f77bcf86cd799439099";
const AUTH = authHeader();

vi.mock("../src/models/user.model.js", () => ({
  default: {
    find: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn()
  }
}));

describe("Users API (/api/users) - SCRUM-53", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // US-01: SCRUM-54
  it("GET /api/users returns array of users", async () => {
    const mockUsers = [
      {
        _id: VALID_ID,
        name: "Damien Catau",
        email: "damien@edu.devinci.fr",
        role: "admin",
        status: "active"
      }
    ];
    User.find.mockReturnValue({
      sort: vi.fn().mockResolvedValue(mockUsers)
    });

    const res = await request(app).get("/api/users").set("Authorization", AUTH);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]._id).toBe(VALID_ID);
  });

  it("GET /api/users?role=student filters users via query helper", async () => {
    const mockUsers = [
      {
        _id: VALID_ID,
        name: "Alice Martin",
        email: "alice@edu.devinci.fr",
        role: "student",
        status: "active"
      }
    ];
    const sortMock = vi.fn().mockResolvedValue(mockUsers);
    const byRoleMock = vi.fn().mockReturnValue({ sort: sortMock });
    User.find.mockReturnValue({ byRole: byRoleMock });

    const res = await request(app).get("/api/users?role=student").set("Authorization", AUTH);
    expect(res.status).toBe(200);
    expect(byRoleMock).toHaveBeenCalledWith("student");
    expect(res.body).toHaveLength(1);
  });

  it("GET /api/users returns 400 for an invalid role filter", async () => {
    const res = await request(app).get("/api/users?role=unknown").set("Authorization", AUTH);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  // US-02: SCRUM-55
  it("GET /api/users/:id returns a user when found", async () => {
    User.findById.mockResolvedValue({
      _id: VALID_ID,
      name: "Damien Catau",
      email: "damien@edu.devinci.fr",
      role: "admin",
      status: "active"
    });

    const res = await request(app).get(`/api/users/${VALID_ID}`).set("Authorization", AUTH);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("_id", VALID_ID);
    expect(res.body).toHaveProperty("email", "damien@edu.devinci.fr");
  });

  it("GET /api/users/:id returns 404 when not found", async () => {
    User.findById.mockResolvedValue(null);

    const res = await request(app).get(`/api/users/${MISSING_ID}`).set("Authorization", AUTH);
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error");
  });

  it("GET /api/users/:id returns 400 when id is invalid", async () => {
    const res = await request(app).get("/api/users/not-an-object-id").set("Authorization", AUTH);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  // US-03: SCRUM-56
  it("POST /api/users creates a new user with defaults", async () => {
    User.create.mockResolvedValue({
      _id: VALID_ID,
      name: "Alice Martin",
      email: "alice@edu.devinci.fr",
      role: "student",
      status: "active"
    });

    const res = await request(app)
      .post("/api/users")
      .set("Authorization", AUTH)
      .send({ name: "Alice Martin", email: "alice@edu.devinci.fr" });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("_id", VALID_ID);
    expect(res.body.role).toBe("student");
    expect(res.body.status).toBe("active");
  });

  it("POST /api/users returns 400 when name or email is missing", async () => {
    const res = await request(app)
      .post("/api/users")
      .set("Authorization", AUTH)
      .send({ name: "Alice" });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  it("POST /api/users returns 400 when email is invalid", async () => {
    const res = await request(app)
      .post("/api/users")
      .set("Authorization", AUTH)
      .send({ name: "Alice", email: "invalid-email" });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  // US-04: SCRUM-57
  it("PUT /api/users/:id updates user details", async () => {
    User.findByIdAndUpdate.mockResolvedValue({
      _id: VALID_ID,
      name: "Barthelemi Stoltz",
      email: "barthelemi@edu.devinci.fr",
      role: "manager",
      status: "inactive"
    });

    const res = await request(app)
      .put(`/api/users/${VALID_ID}`)
      .set("Authorization", AUTH)
      .send({ role: "manager", status: "inactive" });

    expect(res.status).toBe(200);
    expect(res.body._id).toBe(VALID_ID);
    expect(res.body.role).toBe("manager");
    expect(res.body.status).toBe("inactive");
  });

  // US-05: SCRUM-58
  it("DELETE /api/users/:id deletes a user", async () => {
    User.findByIdAndDelete.mockResolvedValue({ _id: VALID_ID });

    const res = await request(app).delete(`/api/users/${VALID_ID}`).set("Authorization", AUTH);
    expect(res.status).toBe(204);
  });
});
