import { beforeEach, describe, it, expect, vi } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import Loan from "../src/models/loan.model.js";
import { authHeader } from "./helpers/authHelper.js";

const VALID_ID = "507f1f77bcf86cd799439011";
const RESERVATION_ID = "507f1f77bcf86cd799439012";
const MANAGER_ID = "507f1f77bcf86cd799439013";
const MISSING_ID = "507f1f77bcf86cd799439099";
const AUTH = authHeader();

vi.mock("../src/models/loan.model.js", () => ({
  default: {
    find: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn()
  }
}));

describe("Loans API (/api/loans) - SCRUM-35", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // US-01: SCRUM-37
  it("GET /api/loans returns array of loans", async () => {
    const mockLoans = [
      {
        _id: VALID_ID,
        reservationId: RESERVATION_ID,
        managerId: MANAGER_ID,
        pickupTime: "2026-11-10T13:55:00.000Z",
        returnTime: null,
        condition: "intact",
        status: "checked_out"
      }
    ];
    Loan.find.mockReturnValue({
      sort: vi.fn().mockResolvedValue(mockLoans)
    });

    const res = await request(app).get("/api/loans").set("Authorization", AUTH);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]._id).toBe(VALID_ID);
  });

  // US-02: SCRUM-39
  it("GET /api/loans/:id returns a loan when found", async () => {
    Loan.findById.mockResolvedValue({
      _id: VALID_ID,
      reservationId: RESERVATION_ID,
      status: "checked_out"
    });

    const res = await request(app).get(`/api/loans/${VALID_ID}`).set("Authorization", AUTH);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("_id", VALID_ID);
    expect(res.body).toHaveProperty("reservationId", RESERVATION_ID);
  });

  it("GET /api/loans/:id returns 404 when not found", async () => {
    Loan.findById.mockResolvedValue(null);

    const res = await request(app).get(`/api/loans/${MISSING_ID}`).set("Authorization", AUTH);
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error");
  });

  it("GET /api/loans/:id returns 400 when id is invalid", async () => {
    const res = await request(app).get("/api/loans/not-an-object-id").set("Authorization", AUTH);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  // US-03: SCRUM-40
  it("POST /api/loans creates a new loan", async () => {
    const newLoan = {
      reservationId: RESERVATION_ID,
      pickupTime: "2026-11-15T10:00:00Z"
    };
    Loan.create.mockResolvedValue({
      _id: VALID_ID,
      ...newLoan,
      managerId: null,
      returnTime: null,
      condition: "intact",
      status: "checked_out"
    });

    const res = await request(app)
      .post("/api/loans")
      .set("Authorization", AUTH)
      .send(newLoan);
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("_id", VALID_ID);
    expect(res.body.status).toBe("checked_out");
  });

  it("POST /api/loans returns 400 when missing required fields", async () => {
    const res = await request(app)
      .post("/api/loans")
      .set("Authorization", AUTH)
      .send({ managerId: MANAGER_ID });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  it("POST /api/loans returns 400 when reservationId is not a valid ObjectId", async () => {
    const res = await request(app)
      .post("/api/loans")
      .set("Authorization", AUTH)
      .send({ reservationId: "123", pickupTime: "2026-11-15T10:00:00Z" });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  // US-04: SCRUM-41
  it("PUT /api/loans/:id updates loan status", async () => {
    const mockLoan = {
      _id: VALID_ID,
      reservationId: RESERVATION_ID,
      pickupTime: "2026-11-15T10:00:00.000Z",
      returnTime: null,
      status: "checked_out",
      condition: "intact",
      save: vi.fn().mockImplementation(async function () {
        return {
          _id: this._id,
          reservationId: this.reservationId,
          pickupTime: this.pickupTime,
          returnTime: this.returnTime,
          status: this.status,
          condition: this.condition
        };
      })
    };
    Loan.findById.mockResolvedValue(mockLoan);

    const res = await request(app)
      .put(`/api/loans/${VALID_ID}`)
      .set("Authorization", AUTH)
      .send({ status: "returned", condition: "intact" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("returned");
    expect(res.body.condition).toBe("intact");
  });

  it("PUT /api/loans/:id returns 400 when returnTime is earlier than pickupTime", async () => {
    Loan.findById.mockResolvedValue({
      _id: VALID_ID,
      reservationId: RESERVATION_ID,
      pickupTime: "2026-11-15T10:00:00.000Z",
      returnTime: null,
      save: vi.fn()
    });

    const res = await request(app)
      .put(`/api/loans/${VALID_ID}`)
      .set("Authorization", AUTH)
      .send({ returnTime: "2026-11-15T09:00:00.000Z" });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  // US-05: SCRUM-42
  it("DELETE /api/loans/:id deletes a loan", async () => {
    Loan.findByIdAndDelete.mockResolvedValue({ _id: VALID_ID });

    const res = await request(app).delete(`/api/loans/${VALID_ID}`).set("Authorization", AUTH);
    expect(res.status).toBe(204);
  });
});
