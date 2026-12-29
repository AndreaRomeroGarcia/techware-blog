import { apiRequest } from "./apiClient";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/types/auth";

// Normaliza la respuesta por si el backend envuelve en { data } o usa accessToken
function normalizeAuthResponse(raw: Record<string, unknown>): AuthResponse {
  const payload = (raw.data as Record<string, unknown>) ?? raw;
  const token = (payload.token ?? payload.accessToken ?? payload.access_token) as string;
  const user = payload.user as User;
  return { token, user };
}

function normalizeUserResponse(raw: Record<string, unknown>): User {
  const payload = (raw.data as Record<string, unknown>) ?? raw;
  return ((payload.user as User) ?? (payload as unknown as User));
}

export const authService = {
  async login(credentials: LoginPayload): Promise<AuthResponse> {
    const raw = await apiRequest<Record<string, unknown>>("/auth/login", {
      method: "POST",
      auth: false,
      body: JSON.stringify(credentials),
    });
    return normalizeAuthResponse(raw);
  },

  async register(data: RegisterPayload): Promise<AuthResponse> {
    const raw = await apiRequest<Record<string, unknown>>("/auth/register", {
      method: "POST",
      auth: false,
      body: JSON.stringify(data),
    });
    return normalizeAuthResponse(raw);
  },

  async me(): Promise<User> {
    const raw = await apiRequest<Record<string, unknown>>("/auth/me", {
      method: "GET",
    });
    return normalizeUserResponse(raw);
  },

  async updateProfile(data: Partial<Pick<User, "name" | "bio" | "avatar">>): Promise<User> {
    const raw = await apiRequest<Record<string, unknown>>("/auth/me", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    return normalizeUserResponse(raw);
  },

  async logout(): Promise<void> {
    await apiRequest<void>("/auth/logout", {
      method: "POST",
    });
  },
};