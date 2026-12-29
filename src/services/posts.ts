import { apiRequest } from "./apiClient";
import type {
  Category,
  CreatePostPayload,
  Post,
  PostFiltersParams,
  Tag,
} from "@/types/post";

// Extrae arrays tanto si la API responde [...] como { data: [...] } o { items: [...] }
function extractArray<T>(raw: unknown, keys: string[] = []): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    for (const key of [...keys, "data", "items", "results"]) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
  }
  return [];
}

function extractItem<T>(raw: unknown, key?: string): T {
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (key && obj[key]) return obj[key] as T;
    if (obj.data && typeof obj.data === "object") return obj.data as T;
  }
  return raw as T;
}

export const postsService = {
  async list(params: PostFiltersParams = {}): Promise<Post[]> {
    const query = new URLSearchParams();
    if (params.search?.trim()) query.set("search", params.search.trim());
    if (params.category) query.set("category", params.category);
    if (params.tag) query.set("tag", params.tag);
    if (params.status) query.set("status", params.status);
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));

    const qs = query.toString();
    const raw = await apiRequest<unknown>(`/posts/${qs ? `?${qs}` : ""}`);
    return extractArray<Post>(raw, ["posts"]);
  },

  async getBySlugOrId(slugOrId: string): Promise<Post> {
    const raw = await apiRequest<unknown>(`/posts/${encodeURIComponent(slugOrId)}`);
    return extractItem<Post>(raw, "post");
  },

  async create(payload: CreatePostPayload): Promise<Post> {
    const raw = await apiRequest<unknown>("/posts/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return extractItem<Post>(raw, "post");
  },

  async update(id: string, payload: Partial<CreatePostPayload>): Promise<Post> {
    const raw = await apiRequest<unknown>(`/posts/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return extractItem<Post>(raw, "post");
  },

  async remove(id: string): Promise<void> {
    await apiRequest<void>(`/posts/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  async listCategories(): Promise<Category[]> {
    const raw = await apiRequest<unknown>("/categories/", { auth: false });
    return extractArray<Category>(raw, ["categories"]);
  },

  async listByCategory(slug: string): Promise<Post[]> {
    const raw = await apiRequest<unknown>(
      `/categories/${encodeURIComponent(slug)}/posts`,
      { auth: false }
    );
    return extractArray<Post>(raw, ["posts"]);
  },

  async listTags(): Promise<Tag[]> {
    const raw = await apiRequest<unknown>("/tags/", { auth: false });
    return extractArray<Tag>(raw, ["tags"]);
  },

  async listByTag(slug: string): Promise<Post[]> {
    const raw = await apiRequest<unknown>(
      `/tags/${encodeURIComponent(slug)}/posts`,
      { auth: false }
    );
    return extractArray<Post>(raw, ["posts"]);
  },
};