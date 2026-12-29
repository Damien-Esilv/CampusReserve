import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../../src/app.js";
import Loan from "../../src/models/loan.model.js";
import { authHeader } from "../helpers/authHelper.js";

const AUTH = authHeader();
const RESERVATION_ID = new mongoose.Types.ObjectId().toString();
const MANAGER_ID = new mongoose.Types.ObjectId().toString();

let mongoServer;

describe("Loans API (integration with in-memory MongoDB)", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }, 60000);

  beforeEach(async () => {
    await Loan.deleteMany({});
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("creates a loan, lists it, updates it, and deletes it", async () => {
    // Create
    const createRes = await request(app)
      .post("/api/loans")
      .set("Authorization", AUTH)
      .send({
        reservationId: RESERVATION_ID,
        managerId: MANAGER_ID,
        pickupTime: "2026-11-15T10:00:00.000Z"
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body).toHaveProperty("_id");
    expect(createRes.body.status).toBe("checked_out");

    const loanId = createRes.body._id;

    // List
    const listRes = await request(app).get("/api/loans").set("Authorization", AUTH);
    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body)).toBe(true);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0]._id).toBe(loanId);

    // Get by ID
    const getRes = await request(app).get(`/api/loans/${loanId}`).set("Authorization", AUTH);
    expect(getRes.status).toBe(200);
    expect(getRes.body.reservationId).toBe(RESERVATION_ID);

    // Update
    const updateRes = await request(app)
      .put(`/api/loans/${loanId}`)
      .set("Authorization", AUTH)
      .send({ status: "returned", condition: "damaged" });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.status).toBe("returned");
    expect(updateRes.body.condition).toBe("damaged");

    // Delete
    const deleteRes = await request(app).delete(`/api/loans/${loanId}`).set("Authorization", AUTH);
    expect(deleteRes.status).toBe(204);

    const afterDeleteRes = await request(app).get(`/api/loans/${loanId}`).set("Authorization", AUTH);
    expect(afterDeleteRes.status).toBe(404);
  });

  it("applies Mongoose pre-save middleware and query helpers", async () => {
    // pre-save auto-sets returnTime when status is 'returned'
    const returnedRes = await request(app)
      .post("/api/loans")
      .set("Authorization", AUTH)
      .send({
        reservationId: RESERVATION_ID,
        pickupTime: "2026-11-15T10:00:00.000Z",
        status: "returned"
      });
    expect(returnedRes.status).toBe(201);
    expect(returnedRes.body.returnTime).not.toBeNull();

    // Active loan
    await request(app)
      .post("/api/loans")
      .set("Authorization", AUTH)
      .send({
        reservationId: RESERVATION_ID,
        pickupTime: "2026-11-16T10:00:00.000Z",
        status: "checked_out"
      });

    // Query helper via controller filter ?status=returned
    const filteredRes = await request(app).get("/api/loans?status=returned").set("Authorization", AUTH);
    expect(filteredRes.status).toBe(200);
    expect(filteredRes.body).toHaveLength(1);
    expect(filteredRes.body[0].status).toBe("returned");

    // Direct query helper .active()
    const activeLoans = await Loan.find().active();
    expect(activeLoans).toHaveLength(1);
    expect(activeLoans[0].status).toBe("checked_out");
  });

  it("rejects creating a loan when returnTime is before pickupTime", async () => {
    const res = await request(app)
      .post("/api/loans")
      .set("Authorization", AUTH)
      .send({
        reservationId: RESERVATION_ID,
        pickupTime: "2026-11-15T10:00:00.000Z",
        returnTime: "2026-11-15T08:00:00.000Z"
      });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  it("rejects updating a loan with returnTime earlier than stored pickupTime", async () => {
    const createRes = await request(app)
      .post("/api/loans")
      .set("Authorization", AUTH)
      .send({
        reservationId: RESERVATION_ID,
        pickupTime: "2026-11-15T10:00:00.000Z"
      });
    expect(createRes.status).toBe(201);

    const updateRes = await request(app)
      .put(`/api/loans/${createRes.body._id}`)
      .set("Authorization", AUTH)
      .send({ returnTime: "2026-11-15T09:00:00.000Z" });
    expect(updateRes.status).toBe(400);
    expect(updateRes.body).toHaveProperty("error");
  });
});
