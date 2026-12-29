import type { User } from "@/types/auth";

export const canCreatePost = (user: User | null): boolean => Boolean(user);

export const canViewAllDrafts = (user: User | null): boolean =>
  user?.role === "admin";

export const canManagePost = (
  user: User | null,
  postAuthorId?: string
): boolean => {
  if (!user) return false;
  if (user.role === "admin") return true;
  return Boolean(postAuthorId && user.id === postAuthorId);
};

export const canCreateComment = (user: User | null): boolean => Boolean(user);