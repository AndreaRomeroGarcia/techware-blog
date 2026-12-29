export type UserRole = "admin" | "author" | "user";

export interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  avatar?: string | null;
  bio?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}