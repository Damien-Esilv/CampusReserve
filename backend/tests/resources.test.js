import { beforeEach, describe, it, expect, vi } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import Resource from "../src/models/resource.model.js";
import { authHeader } from "./helpers/authHelper.js";

const VALID_ID = "507f1f77bcf86cd799439021";
const MISSING_ID = "507f1f77bcf86cd799439099";
const AUTH = authHeader();

const validResource = {
  name: "Salle de test",
  category: "room",
  capacity: 20,
  location: "Bâtiment C",
  status: "available"
};

vi.mock("../src/models/resource.model.js", () => ({
  default: {
    find: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    findByIdAndDelete: vi.fn()
  }
}));

describe("Resources API (/api/resources)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/resources renvoie les ressources", async () => {
    const mockResources = [{ _id: VALID_ID, ...validResource }];
    Resource.find.mockReturnValue({
      sort: vi.fn().mockResolvedValue(mockResources)
    });

    const res = await request(app).get("/api/resources").set("Authorization", AUTH);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockResources);
  });

  it("GET /api/resources/:id renvoie la bonne ressource", async () => {
    const mockResource = { _id: VALID_ID, ...validResource };
    Resource.findById.mockResolvedValue(mockResource);

    const res = await request(app).get(`/api/resources/${VALID_ID}`).set("Authorization", AUTH);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockResource);
  });

  it("GET /api/resources/:id renvoie 400 pour un identifiant invalide", async () => {
    const res = await request(app).get("/api/resources/invalid-id").set("Authorization", AUTH);

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  it("POST crée une ressource et renvoie 201", async () => {
    Resource.create.mockResolvedValue({ _id: VALID_ID, ...validResource });

    const res = await request(app)
      .post("/api/resources")
      .set("Authorization", AUTH)
      .send(validResource);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(validResource);
    expect(res.body._id).toBe(VALID_ID);
  });

  it("PUT modifie une ressource et conserve son identifiant", async () => {
    const updated = { ...validResource, capacity: 40 };
    const mockDoc = {
      _id: VALID_ID,
      ...validResource,
      save: vi.fn().mockImplementation(async function () {
        return {
          _id: this._id,
          name: this.name,
          category: this.category,
          capacity: this.capacity,
          location: this.location,
          status: this.status
        };
      })
    };
    Resource.findById.mockResolvedValue(mockDoc);

    const res = await request(app)
      .put(`/api/resources/${VALID_ID}`)
      .set("Authorization", AUTH)
      .send({ ...updated, _id: "ignored-id" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ...updated, _id: VALID_ID });
  });

  it("DELETE supprime une ressource", async () => {
    Resource.findByIdAndDelete.mockResolvedValue({ _id: VALID_ID });

    const res = await request(app).delete(`/api/resources/${VALID_ID}`).set("Authorization", AUTH);

    expect(res.status).toBe(204);
    expect(res.text).toBe("");
  });

  it.each(["get", "put", "delete"])(
    "%s renvoie 404 pour une ressource inexistante",
    async (method) => {
      Resource.findById.mockResolvedValue(null);
      Resource.findByIdAndDelete.mockResolvedValue(null);

      const req = request(app)[method](`/api/resources/${MISSING_ID}`).set("Authorization", AUTH);
      const res = method === "put" ? await req.send(validResource) : await req;

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: "Resource not found" });
    }
  );

  it.each([
    ["post", "/api/resources"],
    ["put", `/api/resources/${VALID_ID}`]
  ])("%s refuse les champs manquants", async (method, url) => {
    const res = await request(app)[method](url).set("Authorization", AUTH).send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error");
  });

  it.each([0, -1, 1.5, "30"])(
    "POST refuse une capacité invalide : %s",
    async (capacity) => {
      const res = await request(app)
        .post("/api/resources")
        .set("Authorization", AUTH)
        .send({ ...validResource, capacity });

      expect(res.status).toBe(400);
    }
  );
});
