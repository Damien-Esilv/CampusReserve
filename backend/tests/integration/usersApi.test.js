import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../../src/app.js";
import User from "../../src/models/user.model.js";
import { authHeader } from "../helpers/authHelper.js";

const AUTH = authHeader();
let mongoServer;

describe("Users API (integration with in-memory MongoDB)", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }, 60000);

  beforeEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("creates a user, lists it, gets it by ID, updates it, and deletes it", async () => {
    // Create
    const createRes = await request(app)
      .post("/api/users")
      .set("Authorization", AUTH)
      .send({
        name: "Alice Martin",
        email: "alice@edu.devinci.fr"
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body).toHaveProperty("_id");
    expect(createRes.body.role).toBe("student");
    expect(createRes.body.status).toBe("active");

    const userId = createRes.body._id;

    // List
    const listRes = await request(app).get("/api/users").set("Authorization", AUTH);
    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body)).toBe(true);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0]._id).toBe(userId);

    // Get by ID
    const getRes = await request(app).get(`/api/users/${userId}`).set("Authorization", AUTH);
    expect(getRes.status).toBe(200);
    expect(getRes.body.email).toBe("alice@edu.devinci.fr");

    // Update
    const updateRes = await request(app)
      .put(`/api/users/${userId}`)
      .set("Authorization", AUTH)
      .send({ role: "manager", status: "inactive" });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.role).toBe("manager");
    expect(updateRes.body.status).toBe("inactive");

    // Delete
    const deleteRes = await request(app).delete(`/api/users/${userId}`).set("Authorization", AUTH);
    expect(deleteRes.status).toBe(204);

    const afterDeleteRes = await request(app).get(`/api/users/${userId}`).set("Authorization", AUTH);
    expect(afterDeleteRes.status).toBe(404);
  });

  it("applies Mongoose pre-save middleware and query helpers", async () => {
    // pre-save trims name and normalizes email to lowercase
    const teacherRes = await request(app)
      .post("/api/users")
      .set("Authorization", AUTH)
      .send({
        name: "  Baptiste Watier  ",
        email: "  BAPTISTE@EDU.DEVINCI.FR ",
        role: "teacher",
        status: "active"
      });
    expect(teacherRes.status).toBe(201);
    expect(teacherRes.body.name).toBe("Baptiste Watier");
    expect(teacherRes.body.email).toBe("baptiste@edu.devinci.fr");

    await request(app)
      .post("/api/users")
      .set("Authorization", AUTH)
      .send({
        name: "Inactive Student",
        email: "inactive@edu.devinci.fr",
        role: "student",
        status: "inactive"
      });

    // Query helpers via HTTP query params (?role=teacher)
    const filteredRes = await request(app).get("/api/users?role=teacher").set("Authorization", AUTH);
    expect(filteredRes.status).toBe(200);
    expect(filteredRes.body).toHaveLength(1);
    expect(filteredRes.body[0].role).toBe("teacher");

    // Direct query helpers .active() and .byRole()
    const activeUsers = await User.find().active();
    expect(activeUsers).toHaveLength(1);
    expect(activeUsers[0].email).toBe("baptiste@edu.devinci.fr");

    const students = await User.find().byRole("student");
    expect(students).toHaveLength(1);
    expect(students[0].status).toBe("inactive");
  });

  it("rejects duplicate emails with 409 and invalid payloads with 400", async () => {
    await request(app)
      .post("/api/users")
      .set("Authorization", AUTH)
      .send({
        name: "Emilie Arrive",
        email: "emilie@edu.devinci.fr"
      });

    const dupRes = await request(app)
      .post("/api/users")
      .set("Authorization", AUTH)
      .send({
        name: "Emilie Duplicate",
        email: "EMILIE@edu.devinci.fr"
      });
    expect(dupRes.status).toBe(409);
    expect(dupRes.body).toHaveProperty("error");

    const badEmailRes = await request(app)
      .post("/api/users")
      .set("Authorization", AUTH)
      .send({
        name: "Invalid User",
        email: "not-an-email"
      });
    expect(badEmailRes.status).toBe(400);
    expect(badEmailRes.body).toHaveProperty("error");
  });
});
