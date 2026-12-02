import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

await connectDatabase();

// Script her çalışınca temiz başlasın, 6 etkinlik ve 1 kullanıcı kalsın
await Event.deleteMany({});
await User.deleteMany({});

// Şifre kodda yazmaz: rastgele üretilir, hash'lenir ve yazdırılmaz
const randomPassword = crypto.randomBytes(24).toString("hex");
const passwordHash = await bcrypt.hash(randomPassword, 10);

const owner = await User.create({
  name: "Kampüs Etkinlik Yönetimi",
  email: "seed@kampus.local",
  passwordHash,
});

// Her örnek etkinliği bu kullanıcıya bağla
const eventsWithOwner = seedEvents.map((item) => ({ ...item, owner: owner._id }));
const created = await Event.insertMany(eventsWithOwner);

console.log(`${created.length} etkinlik eklendi, 1 kullanıcı oluşturuldu`);
await mongoose.disconnect();