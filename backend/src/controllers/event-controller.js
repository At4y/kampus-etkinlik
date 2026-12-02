import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

const PROTECTED_FIELDS = ["_id", "owner", "createdAt", "updatedAt", "__v"];

function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

function badRequest(res, message) {
  return res.status(400).json({ error: { message } });
}

function forbidden(res) {
  return res
    .status(403)
    .json({ error: { message: "You can only change your own events" } });
}

export async function getEvents(req, res, next) {
  try {
    const filter = {};
    const { search, category } = req.query;

    if (typeof category === "string" && category.trim() !== "") {
      filter.category = category.trim();
    }
    if (typeof search === "string" && search.trim() !== "") {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: escaped, $options: "i" };
    }

    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({ date: { $gte: todayStart() } }).sort({
      date: 1,
      time: 1,
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

export async function getEventById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    // owner her zaman token'dan gelir, body'dekini ezeriz
    const event = await Event.create({ ...(req.body ?? {}), owner: req.user.id });
    res.status(201).json(event);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
      return badRequest(res, err.message);
    }
    next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return notFound(res);

    const existing = await Event.findById(id);
    if (!existing) return notFound(res);
    if (String(existing.owner) !== req.user.id) return forbidden(res);

    const body = req.body ?? {};
    if (Object.keys(body).length === 0) return badRequest(res, "Body is empty");

    const blocked = PROTECTED_FIELDS.filter((field) => field in body);
    if (blocked.length > 0) {
      return badRequest(res, `${blocked.join(", ")} cannot be changed`);
    }

    const event = await Event.findByIdAndUpdate(id, body, {
      returnDocument: "after",
      runValidators: true,
    });
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
      return badRequest(res, err.message);
    }
    next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return notFound(res);

    const existing = await Event.findById(id);
    if (!existing) return notFound(res);
    if (String(existing.owner) !== req.user.id) return forbidden(res);

    await Event.findByIdAndDelete(id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}