import jwt from "jsonwebtoken";

function unauthorized(res, message) {
  return res.status(401).json({ error: { message } });
}

// İstek başlığı: Authorization: Bearer <token>
export function requireAuth(req, res, next) {
  const header = req.headers.authorization;

  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return unauthorized(res, "Authorization header with a Bearer token is required");
  }

  // "Bearer " kısmını atıp geriye kalan token'ı alıyoruz
  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    return unauthorized(res, "Authorization header with a Bearer token is required");
  }

  try {
    // verify: imza, secret ve süre kontrol edilir, hata varsa fırlatır
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    if (!payload.sub) {
      return unauthorized(res, "Invalid or expired token");
    }

    // Bundan sonraki fonksiyonlar isteği kimin gönderdiğini req.user.id ile bilir
    req.user = { id: payload.sub };
    next();
  } catch {
    return unauthorized(res, "Invalid or expired token");
  }
}