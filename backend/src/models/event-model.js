import mongoose from "mongoose";
import { formatDate, parseDate } from "../utils/date.js";

// Bir etkinlik kaydının alanları ve geçerlilik kuralları
const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
    category: {
      type: String,
      required: true,
      enum: ["Seminer", "Atölye", "Söyleşi", "Yarışma"],
    },
    capacity: { type: Number, min: 0, default: 0 },
    // API'de "GG-AA-YYYY", veritabanında gerçek Date olarak tutulur
    date: { type: Date, required: true, set: parseDate, get: formatDate },
    time: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true, toJSON: { getters: true }, id: false }
);

export const Event = mongoose.model("Event", eventSchema);