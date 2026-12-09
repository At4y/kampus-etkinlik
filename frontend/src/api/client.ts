import axios, { isAxiosError } from "axios";

// Token'ın localStorage'daki anahtarı, AuthContext de bunu kullanacak
export const TOKEN_KEY = "token";

// Adres sadece .env'den gelir, kodda yedek adres yok
export const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Her istekten hemen önce çalışır: token varsa başlığa ekler
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Yakalanan hatayı ekranda gösterilecek tek cümleye çevirir
export function getErrorMessage(err: unknown): string {
  if (!isAxiosError(err)) {
    return "Beklenmeyen bir hata oluştu.";
  }
  // response yoksa istek sunucuya hiç ulaşmamıştır
  if (!err.response) {
    return "Sunucuya ulaşılamadı.";
  }
  const status = err.response.status;
  if (status === 401) return "Giriş yapmalısınız.";
  if (status === 403) return "Bu etkinlik size ait değil.";
  if (status === 404) return "Kayıt bulunamadı.";
  const message = err.response.data?.error?.message;
  return typeof message === "string" ? message : "Bir hata oluştu.";
}