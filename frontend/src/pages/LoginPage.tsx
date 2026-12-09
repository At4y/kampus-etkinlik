import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

type LoginErrors = { email?: string; password?: string };

// Giriş formunda 401, e-posta ya da şifrenin hatalı olduğu anlamına gelir
function loginErrorMessage(err: unknown): string {
  if (isAxiosError(err) && err.response?.status === 401) {
    return "E-posta ya da şifre hatalı.";
  }
  return getErrorMessage(err);
}

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found: LoginErrors = {};
    if (!email.includes("@")) found.email = "Geçerli bir e-posta girin.";
    if (password.length < 6) found.password = "Şifre en az 6 karakter olmalı.";
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await login({ email, password });
      navigate("/admin");
    } catch (err) {
      setFormError(loginErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <>
      {formError && (
        <p className="mesaj mesaj-hata" role="alert">
          {formError}
        </p>
      )}
      <form className="form" onSubmit={handleSubmit} noValidate>
        <p>
          <label htmlFor="email">E-posta</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined}
          />
          <span className="hata-metni">{errors.email}</span>
        </p>
        <p>
          <label htmlFor="password">Şifre</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={errors.password ? true : undefined}
          />
          <span className="hata-metni">{errors.password}</span>
        </p>
        <button type="submit" disabled={submitting}>
          {submitting ? "Giriş yapılıyor…" : "Giriş yap"}
        </button>
      </form>
      <p className="form-linkler">
        <Link to="/forgot-password">Şifremi unuttum</Link>
        <Link to="/register">Hesabın yok mu? Kayıt ol</Link>
      </p>
    </>
  );
}

export default LoginPage;