import mongoose from "mongoose";
import Resource from "../models/resource.model.js";
import { isNonEmptyString, isValidResource } from "../utils/resourceValidation.js";

// GET /api/resources
export async function listResources(req, res, next) {
  try {
    const { category, available } = req.query ?? {};

    if (category !== undefined) {
      if (!isNonEmptyString(category)) {
        return res.status(400).json({ error: "Invalid category filter" });
      }
      const resources = await Resource.find().byCategory(category.trim()).sort({ createdAt: -1 });
      return res.status(200).json(resources);
    }

    if (available === "true") {
      const resources = await Resource.find().available().sort({ createdAt: -1 });
      return res.status(200).json(resources);
    }

    const resources = await Resource.find().sort({ createdAt: -1 });
    res.status(200).json(resources);
  } catch (err) {
    next(err);
  }
}

// GET /api/resources/:id
export async function getResourceById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid resource ID" });
    }

    const resource = await Resource.findById(id);
    if (!resource) {
      return res.status(404).json({ error: "Resource not found" });
    }

    res.status(200).json(resource);
  } catch (err) {
    next(err);
  }
}

// POST /api/resources
export async function createResource(req, res, next) {
  try {
    const body = req.body ?? {};
    if (!isValidResource(body)) {
      return res.status(400).json({
        error: "Name, category, location and status are required; capacity must be a positive integer"
      });
    }

    const created = await Resource.create({
      name: body.name.trim(),
      category: body.category.trim(),
      capacity: body.capacity,
      location: body.location.trim(),
      status: body.status.trim()
    });

    res.status(201).json(created);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
}

// PUT /api/resources/:id
export async function updateResource(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid resource ID" });
    }

    const body = req.body ?? {};
    if (!isValidResource(body)) {
      return res.status(400).json({
        error: "Name, category, location and status are required; capacity must be a positive integer"
      });
    }

    const resource = await Resource.findById(id);
    if (!resource) {
      return res.status(404).json({ error: "Resource not found" });
    }

    resource.name = body.name.trim();
    resource.category = body.category.trim();
    resource.capacity = body.capacity;
    resource.location = body.location.trim();
    resource.status = body.status.trim();

    const updated = await resource.save();
    res.status(200).json(updated);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
}

// DELETE /api/resources/:id
export async function deleteResource(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid resource ID" });
    }

    const deleted = await Resource.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Resource not found" });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
