import express from "express";
import {
  listReservations,
  getReservationById,
  createReservation,
  updateReservation,
  deleteReservation
} from "../controllers/reservation.controller.js";

const router = express.Router();

router.get("/", listReservations);
router.get("/:id", getReservationById);
router.post("/", createReservation);
router.put("/:id", updateReservation);
router.delete("/:id", deleteReservation);

export default router;
