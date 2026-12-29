import { apiRequest } from "./apiClient";
import type { Comment } from "@/types/comment";

function extractComments(raw: unknown): Comment[] {
  if (Array.isArray(raw)) return raw as Comment[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    for (const key of ["comments", "data", "items"]) {
      if (Array.isArray(obj[key])) return obj[key] as Comment[];
    }
  }
  return [];
}

function extractComment(raw: unknown): Comment {
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (obj.comment && typeof obj.comment === "object") {
      return obj.comment as Comment;
    }
    if (obj.data && typeof obj.data === "object") {
      return obj.data as Comment;
    }
  }
  return raw as Comment;
}

export const commentsService = {
  async list(slugOrId: string): Promise<Comment[]> {
    const raw = await apiRequest<unknown>(
      `/posts/${encodeURIComponent(slugOrId)}/comments`,
      { auth: false }
    );
    return extractComments(raw);
  },

  async create(slugOrId: string, content: string): Promise<Comment> {
    const raw = await apiRequest<unknown>(
      `/posts/${encodeURIComponent(slugOrId)}/comments`,
      {
        method: "POST",
        body: JSON.stringify({ content }),
      }
    );
    return extractComment(raw);
  },
};