import { client } from "./client";
import type { User } from "../types/campus-event";

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface LoginResult {
  token: string;
  user: User;
}

export async function register(data: RegisterData): Promise<User> {
  const res = await client.post<User>("/auth/register", data);
  return res.data;
}

export async function login(data: LoginData): Promise<LoginResult> {
  const res = await client.post<LoginResult>("/auth/login", data);
  return res.data;
}

// Token'ın sahibi olan kullanıcıyı döndürür (token interceptor ile eklenir)
export async function getCurrentUser(): Promise<User> {
  const res = await client.get<User>("/auth/me");
  return res.data;
}