import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { isAxiosError } from "axios";
import type { User } from "../types/campus-event";
import { TOKEN_KEY } from "../api/client";
import * as authService from "../api/auth-service";
import type { LoginData } from "../api/auth-service";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (data: LoginData) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Token varsa kontrol bitene kadar bekleriz, yoksa beklenecek bir şey yok
  const [loading, setLoading] = useState(
    () => localStorage.getItem(TOKEN_KEY) !== null
  );

  // Uygulama açılırken: token varsa kullanıcıyı /auth/me'den geri yükle
  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY) === null) return;

    authService
      .getCurrentUser()
      .then((me) => setUser(me))
      .catch((err) => {
        // 401: token'ın süresi dolmuş ya da geçersiz, silinir
        if (isAxiosError(err) && err.response?.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(data: LoginData) {
    const result = await authService.login(data);
    localStorage.setItem(TOKEN_KEY, result.token);
    setUser(result.user);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (value === null) throw new Error("AuthProvider yok");
  return value;
}