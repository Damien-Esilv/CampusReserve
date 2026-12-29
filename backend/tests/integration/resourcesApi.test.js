import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../../src/app.js";
import Resource from "../../src/models/resource.model.js";
import { authHeader } from "../helpers/authHelper.js";

const AUTH = authHeader();
let mongoServer;

describe("Resources API (integration with in-memory MongoDB)", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }, 60000);

  beforeEach(async () => {
    await Resource.deleteMany({});
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("creates a resource, lists it, updates it, and deletes it", async () => {
    const createRes = await request(app)
      .post("/api/resources")
      .set("Authorization", AUTH)
      .send({
        name: "  Salle TD 204  ",
        category: "room",
        capacity: 35,
        location: "Bâtiment B",
        status: "available"
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body).toHaveProperty("_id");
    expect(createRes.body.name).toBe("Salle TD 204");

    const resourceId = createRes.body._id;

    const listRes = await request(app).get("/api/resources").set("Authorization", AUTH);
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0]._id).toBe(resourceId);

    const getRes = await request(app).get(`/api/resources/${resourceId}`).set("Authorization", AUTH);
    expect(getRes.status).toBe(200);
    expect(getRes.body.capacity).toBe(35);

    const updateRes = await request(app)
      .put(`/api/resources/${resourceId}`)
      .set("Authorization", AUTH)
      .send({
        name: "Salle TD 204",
        category: "room",
        capacity: 40,
        location: "Bâtiment B",
        status: "maintenance"
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.capacity).toBe(40);
    expect(updateRes.body.status).toBe("maintenance");

    const deleteRes = await request(app).delete(`/api/resources/${resourceId}`).set("Authorization", AUTH);
    expect(deleteRes.status).toBe(204);

    const afterDeleteRes = await request(app).get(`/api/resources/${resourceId}`).set("Authorization", AUTH);
    expect(afterDeleteRes.status).toBe(404);
  });

  it("filters resources using Mongoose query helpers", async () => {
    await request(app)
      .post("/api/resources")
      .set("Authorization", AUTH)
      .send({
        name: "Vidéoprojecteur HD-1",
        category: "equipment",
        capacity: 1,
        location: "Accueil matériel",
        status: "available"
      });
    await request(app)
      .post("/api/resources")
      .set("Authorization", AUTH)
      .send({
        name: "Amphithéâtre A",
        category: "room",
        capacity: 150,
        location: "Bâtiment A",
        status: "maintenance"
      });

    const equipmentRes = await request(app).get("/api/resources?category=equipment").set("Authorization", AUTH);
    expect(equipmentRes.status).toBe(200);
    expect(equipmentRes.body).toHaveLength(1);
    expect(equipmentRes.body[0].name).toBe("Vidéoprojecteur HD-1");

    const availableRes = await request(app).get("/api/resources?available=true").set("Authorization", AUTH);
    expect(availableRes.status).toBe(200);
    expect(availableRes.body).toHaveLength(1);
    expect(availableRes.body[0].status).toBe("available");
  });

  it("rejects invalid capacity values", async () => {
    const res = await request(app)
      .post("/api/resources")
      .set("Authorization", AUTH)
      .send({
        name: "Casque VR",
        category: "equipment",
        capacity: "30",
        location: "Lab Innovation",
        status: "available"
      });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });
});
