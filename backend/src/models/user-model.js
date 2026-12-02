import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // unique: aynı e-posta iki kez kaydedilemez
    // lowercase + trim: "Ayse@X.com" ile "ayse@x.com" aynı kişi sayılsın
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Düz parola asla saklanmaz, alanın adı da içindekinin hash olduğunu söyler
    passwordHash: { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: {
      // Kullanıcıyı res.json ile döndürürken hash ve __v otomatik silinir,
      // böylece hiçbir controller'da tek tek silmeyi unutma riski kalmaz
      transform(doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const User = mongoose.model("User", userSchema);