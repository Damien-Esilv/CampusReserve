import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../../src/app.js";
import User from "../../src/models/user.model.js";
import Resource from "../../src/models/resource.model.js";
import Reservation from "../../src/models/reservation.model.js";
import Loan from "../../src/models/loan.model.js";
import { authHeader, createTestToken } from "../helpers/authHelper.js";

let mongoServer;

describe("Auth & RBAC API (integration with in-memory MongoDB)", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }, 60000);

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Resource.deleteMany({}),
      Reservation.deleteMany({}),
      Loan.deleteMany({})
    ]);
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("registers a student, strips passwordHash, rejects privileged role and duplicates", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Alice Martin",
      email: "ALICE@edu.devinci.fr",
      password: "Password123!"
    });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user.email).toBe("alice@edu.devinci.fr");
    expect(res.body.user.role).toBe("student");
    expect(res.body.user).not.toHaveProperty("passwordHash");

    const dupRes = await request(app).post("/api/auth/register").send({
      name: "Alice Again",
      email: "alice@edu.devinci.fr",
      password: "Password123!"
    });
    expect(dupRes.status).toBe(409);

    const adminSelfReg = await request(app).post("/api/auth/register").send({
      name: "Hacker",
      email: "hacker@edu.devinci.fr",
      password: "Password123!",
      role: "admin"
    });
    expect(adminSelfReg.status).toBe(400);

    const managerSelfReg = await request(app).post("/api/auth/register").send({
      name: "Fake Manager",
      email: "manager2@edu.devinci.fr",
      password: "Password123!",
      role: "manager"
    });
    expect(managerSelfReg.status).toBe(400);
  });

  it("logs in with valid credentials, rejects wrong password and inactive accounts", async () => {
    const reg = await request(app).post("/api/auth/register").send({
      name: "Bob Teacher",
      email: "bob@edu.devinci.fr",
      password: "Password123!",
      role: "teacher"
    });
    expect(reg.status).toBe(201);

    const okLogin = await request(app).post("/api/auth/login").send({
      email: "bob@edu.devinci.fr",
      password: "Password123!"
    });
    expect(okLogin.status).toBe(200);
    expect(okLogin.body).toHaveProperty("token");
    expect(okLogin.body.user.role).toBe("teacher");
    expect(okLogin.body.user).not.toHaveProperty("passwordHash");

    const badLogin = await request(app).post("/api/auth/login").send({
      email: "bob@edu.devinci.fr",
      password: "WrongPassword"
    });
    expect(badLogin.status).toBe(401);

    await User.findByIdAndUpdate(reg.body.user._id, { status: "inactive" });
    const inactiveLogin = await request(app).post("/api/auth/login").send({
      email: "bob@edu.devinci.fr",
      password: "Password123!"
    });
    expect(inactiveLogin.status).toBe(403);
  });

  it("returns current user on GET /api/auth/me and rejects unauthenticated requests", async () => {
    const reg = await request(app).post("/api/auth/register").send({
      name: "Claire Student",
      email: "claire@edu.devinci.fr",
      password: "Password123!"
    });

    const noAuth = await request(app).get("/api/auth/me");
    expect(noAuth.status).toBe(401);

    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", authHeader(reg.body.token));
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe("claire@edu.devinci.fr");
    expect(meRes.body.user).not.toHaveProperty("passwordHash");
  });

  it("blocks unauthenticated access to all protected resources", async () => {
    expect((await request(app).get("/api/users")).status).toBe(401);
    expect((await request(app).get("/api/resources")).status).toBe(401);
    expect((await request(app).get("/api/reservations")).status).toBe(401);
    expect((await request(app).get("/api/loans")).status).toBe(401);
  });

  it("enforces RBAC across student, manager, and admin roles", async () => {
    const adminToken = createTestToken({ role: "admin", email: "admin@test.fr" });
    const managerToken = createTestToken({ role: "manager", email: "manager@test.fr" });

    // Admin creates a student user with a password and verifies login works
    const createdStudentRes = await request(app)
      .post("/api/users")
      .set("Authorization", authHeader(adminToken))
      .send({
        name: "Student One",
        email: "student1@edu.devinci.fr",
        role: "student",
        password: "Password123!"
      });
    expect(createdStudentRes.status).toBe(201);
    expect(createdStudentRes.body).not.toHaveProperty("passwordHash");

    const studentLogin = await request(app).post("/api/auth/login").send({
      email: "student1@edu.devinci.fr",
      password: "Password123!"
    });
    expect(studentLogin.status).toBe(200);
    const studentId = studentLogin.body.user._id;
    const studentToken = studentLogin.body.token;

    // Manager creates a resource; student can read it but cannot modify/create
    const resCreateByStudent = await request(app)
      .post("/api/resources")
      .set("Authorization", authHeader(studentToken))
      .send({
        name: "Unauthorized Room",
        category: "room",
        capacity: 10,
        location: "Bâtiment A",
        status: "available"
      });
    expect(resCreateByStudent.status).toBe(403);

    const resCreateByManager = await request(app)
      .post("/api/resources")
      .set("Authorization", authHeader(managerToken))
      .send({
        name: "Salle 101",
        category: "room",
        capacity: 25,
        location: "Bâtiment A",
        status: "available"
      });
    expect(resCreateByManager.status).toBe(201);
    const resourceId = resCreateByManager.body._id;

    expect(
      (await request(app).get("/api/resources").set("Authorization", authHeader(studentToken)))
        .status
    ).toBe(200);

    // Student cannot list users or create loans
    expect(
      (await request(app).get("/api/users").set("Authorization", authHeader(studentToken))).status
    ).toBe(403);
    expect(
      (await request(app).post("/api/loans").set("Authorization", authHeader(studentToken)).send({}))
        .status
    ).toBe(403);

    // Manager can list users but cannot create users
    expect(
      (await request(app).get("/api/users").set("Authorization", authHeader(managerToken))).status
    ).toBe(200);
    expect(
      (
        await request(app)
          .post("/api/users")
          .set("Authorization", authHeader(managerToken))
          .send({ name: "X", email: "x@test.fr" })
      ).status
    ).toBe(403);

    // Student creates a reservation — forced to own userId & pending status
    const fakeOtherUserId = new mongoose.Types.ObjectId().toString();
    const studentReservation = await request(app)
      .post("/api/reservations")
      .set("Authorization", authHeader(studentToken))
      .send({
        userId: fakeOtherUserId,
        resourceId,
        startTime: "2026-12-10T10:00:00.000Z",
        endTime: "2026-12-10T12:00:00.000Z",
        status: "confirmed"
      });
    expect(studentReservation.status).toBe(201);
    expect(studentReservation.body.userId).toBe(studentId);
    expect(studentReservation.body.status).toBe("pending");

    // Another user's reservation is hidden from student
    const otherRes = await Reservation.create({
      userId: fakeOtherUserId,
      resourceId,
      startTime: "2026-12-11T10:00:00.000Z",
      endTime: "2026-12-11T12:00:00.000Z",
      status: "pending"
    });
    const studentListRes = await request(app)
      .get("/api/reservations")
      .set("Authorization", authHeader(studentToken));
    expect(studentListRes.status).toBe(200);
    expect(studentListRes.body).toHaveLength(1);
    expect(studentListRes.body[0]._id).toBe(studentReservation.body._id);

    // Student cannot view other user's reservation or confirm their own
    expect(
      (
        await request(app)
          .get(`/api/reservations/${otherRes._id}`)
          .set("Authorization", authHeader(studentToken))
      ).status
    ).toBe(403);
    expect(
      (
        await request(app)
          .put(`/api/reservations/${studentReservation.body._id}`)
          .set("Authorization", authHeader(studentToken))
          .send({ status: "confirmed" })
      ).status
    ).toBe(403);

    // Manager can confirm the reservation
    const confirmRes = await request(app)
      .put(`/api/reservations/${studentReservation.body._id}`)
      .set("Authorization", authHeader(managerToken))
      .send({ status: "confirmed" });
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.status).toBe("confirmed");

    // Manager creates a loan for student's reservation and another for otherRes
    const studentLoan = await request(app)
      .post("/api/loans")
      .set("Authorization", authHeader(managerToken))
      .send({
        reservationId: studentReservation.body._id,
        pickupTime: "2026-12-10T10:00:00.000Z"
      });
    expect(studentLoan.status).toBe(201);

    await request(app)
      .post("/api/loans")
      .set("Authorization", authHeader(managerToken))
      .send({
        reservationId: String(otherRes._id),
        pickupTime: "2026-12-11T10:00:00.000Z"
      });

    const studentLoans = await request(app)
      .get("/api/loans")
      .set("Authorization", authHeader(studentToken));
    expect(studentLoans.status).toBe(200);
    expect(studentLoans.body).toHaveLength(1);
    expect(studentLoans.body[0]._id).toBe(studentLoan.body._id);
  });
});
