import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../../src/app.js";
import Reservation from "../../src/models/reservation.model.js";
import { authHeader } from "../helpers/authHelper.js";

const AUTH = authHeader();
const USER_ID = new mongoose.Types.ObjectId().toString();
const RESOURCE_ID = new mongoose.Types.ObjectId().toString();
const MISSING_ID = new mongoose.Types.ObjectId().toString();

const validReservation = {
  userId: USER_ID,
  resourceId: RESOURCE_ID,
  startTime: "2026-12-01T10:00:00.000Z",
  endTime: "2026-12-01T12:00:00.000Z"
};

const createReservation = (overrides = {}) =>
  request(app)
    .post("/api/reservations")
    .set("Authorization", AUTH)
    .send({ ...validReservation, ...overrides });

let mongoServer;

describe("Reservations API (integration with in-memory MongoDB)", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }, 60000);

  beforeEach(async () => {
    await Reservation.deleteMany({});
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  // US-01 and US-03
  it("creates a reservation with a pending status and returns it in the list", async () => {
    const createRes = await createReservation();
    expect(createRes.status).toBe(201);
    expect(createRes.body).toHaveProperty("_id");
    expect(createRes.body.status).toBe("pending");

    const listRes = await request(app).get("/api/reservations").set("Authorization", AUTH);
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0]._id).toBe(createRes.body._id);
  });

  // US-02
  it("retrieves a reservation by ID", async () => {
    const { body } = await createReservation();

    const res = await request(app).get(`/api/reservations/${body._id}`).set("Authorization", AUTH);
    expect(res.status).toBe(200);
    expect(res.body.userId).toBe(USER_ID);
    expect(res.body.resourceId).toBe(RESOURCE_ID);
  });

  // US-04
  it("updates a reservation", async () => {
    const { body } = await createReservation();

    const res = await request(app)
      .put(`/api/reservations/${body._id}`)
      .set("Authorization", AUTH)
      .send({ status: "confirmed", endTime: "2026-12-01T13:00:00.000Z" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("confirmed");
    expect(res.body.endTime).toBe("2026-12-01T13:00:00.000Z");
  });

  // US-05
  it("deletes a reservation", async () => {
    const { body } = await createReservation();

    const res = await request(app).delete(`/api/reservations/${body._id}`).set("Authorization", AUTH);
    expect(res.status).toBe(204);

    const afterRes = await request(app).get(`/api/reservations/${body._id}`).set("Authorization", AUTH);
    expect(afterRes.status).toBe(404);
  });

  it("returns 400 when required fields are missing or invalid", async () => {
    const missing = await request(app)
      .post("/api/reservations")
      .set("Authorization", AUTH)
      .send({ userId: USER_ID });
    expect(missing.status).toBe(400);

    expect((await createReservation({ userId: 3 })).status).toBe(400);
    expect((await createReservation({ resourceId: "123" })).status).toBe(400);
    expect((await createReservation({ status: "done" })).status).toBe(400);
    expect((await createReservation({ startTime: "not-a-date" })).status).toBe(400);
    expect(await Reservation.countDocuments()).toBe(0);
  });

  it("rejects an end before the start, on creation and on update", async () => {
    const reversed = await createReservation({ endTime: "2026-12-01T09:00:00.000Z" });
    expect(reversed.status).toBe(400);

    const { body } = await createReservation();
    const res = await request(app)
      .put(`/api/reservations/${body._id}`)
      .set("Authorization", AUTH)
      .send({ endTime: "2026-12-01T09:00:00.000Z" });
    expect(res.status).toBe(400);

    const unchanged = await Reservation.findById(body._id);
    expect(unchanged.endTime.toISOString()).toBe("2026-12-01T12:00:00.000Z");
  });

  it("returns 404 for an unknown ID and 400 for a malformed one", async () => {
    const url = `/api/reservations/${MISSING_ID}`;
    expect((await request(app).get(url).set("Authorization", AUTH)).status).toBe(404);
    expect((await request(app).put(url).set("Authorization", AUTH).send({ status: "confirmed" })).status).toBe(404);
    expect((await request(app).delete(url).set("Authorization", AUTH)).status).toBe(404);
    expect((await request(app).get("/api/reservations/abc").set("Authorization", AUTH)).status).toBe(400);
  });

  it("applies the query helpers", async () => {
    await createReservation();
    await createReservation({ status: "confirmed" });
    await createReservation({
      status: "cancelled",
      startTime: "2026-12-02T10:00:00.000Z",
      endTime: "2026-12-02T12:00:00.000Z"
    });

    const filtered = await request(app).get("/api/reservations?status=confirmed").set("Authorization", AUTH);
    expect(filtered.status).toBe(200);
    expect(filtered.body).toHaveLength(1);
    expect(filtered.body[0].status).toBe("confirmed");

    const upcoming = await Reservation.find().upcoming(new Date("2026-11-30T00:00:00Z"));
    expect(upcoming).toHaveLength(2);

    const badFilter = await request(app).get("/api/reservations?status=done").set("Authorization", AUTH);
    expect(badFilter.status).toBe(400);
  });

  it("applies the pre-save middleware even without the controller checks", async () => {
    await expect(
      Reservation.create({ ...validReservation, endTime: "2026-12-01T09:00:00.000Z" })
    ).rejects.toThrow("endTime must be after startTime");
  });
});
