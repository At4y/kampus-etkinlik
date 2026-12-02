import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";
import mongoose from "mongoose";

// Hash'leme maliyeti: sayı büyüdükçe hash yavaşlar, parolayı tahmin etmek zorlaşır
const SALT_ROUNDS = 10;

function sendError(res, status, message) {
  return res.status(status).json({ error: { message } });
}

function isFilledString(value) {
  return typeof value === "string" && value.trim() !== "";
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    // 1. Üç alan da dolu bir metin olmalı
    if (!isFilledString(name) || !isFilledString(email) || !isFilledString(password)) {
      return sendError(res, 400, "name, email and password are required");
    }

    // 2. Parola en az 6 karakter
    if (password.length < 6) {
      return sendError(res, 400, "password must be at least 6 characters");
    }

    // 3. Aynı e-posta zaten kayıtlıysa 409
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return sendError(res, 409, "Email is already registered");
    }

    // 4. Parolayı hash'le (await unutulursa veritabanına hash değil Promise yazılır)
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // 5. Kaydet, yanıtta passwordHash modeldeki toJSON ayarı sayesinde görünmez
    const user = await User.create({ name, email: normalizedEmail, passwordHash });
    res.status(201).json(user);
  } catch (err) {
    // İki istek aynı anda gelirse unique index hatası verir, onu da 409 sayıyoruz
    if (err.code === 11000) {
      return sendError(res, 409, "Email is already registered");
    }
    if (err.name === "ValidationError") {
      return sendError(res, 400, err.message);
    }
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    const invalid = () => sendError(res, 401, "Invalid email or password");

    if (!isFilledString(email) || !isFilledString(password)) {
      return invalid();
    }

    // Kullanıcı yoksa da parola yanlışsa da aynı yanıt
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return invalid();

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) return invalid();

    // Token'a sadece kullanıcının _id'si konur ("sub" alanı)
    const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });

    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    const { id } = req.user;
    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 401, "User not found");
    }

    const user = await User.findById(id);
    if (!user) {
      return sendError(res, 401, "User not found");
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
}