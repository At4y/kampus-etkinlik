import { Router } from "express";
import {
  getEvents,
  getUpcomingEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../controllers/event-controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Okuma herkese açık
router.get("/", getEvents);
// Sabit adres, /:id'den önce olmak zorunda
router.get("/upcoming", getUpcomingEvents);
router.get("/:id", getEventById);

// Yazma işlemleri için önce token kontrol edilir
router.post("/", requireAuth, createEvent);
router.patch("/:id", requireAuth, updateEvent);
router.delete("/:id", requireAuth, deleteEvent);

export default router;