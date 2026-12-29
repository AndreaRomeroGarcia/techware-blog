export interface Category {
  id: string;
  name: string;
  slug: string;
  postsCount?: number;
  _count?: { posts: number };
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  postsCount?: number;
  _count?: { posts: number };
}

export interface PostAuthor {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  avatar?: string | null;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  summary?: string | null;
  content?: string;
  coverImage?: string | null;
  featuredImage?: string | null;
  image?: string | null;
  status?: "draft" | "published" | string;
  published?: boolean;
  readingTime?: number;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  authorId?: string;
  author?: PostAuthor;
  category?: Category | null;
  tags?: Tag[];
}

export interface PostFiltersParams {
  search?: string;
  category?: string;
  tag?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface CreatePostPayload {
  title: string;
  excerpt?: string;
  content: string;
  coverImage?: string;
  categoryId?: string;
  tagIds?: string[];
  status?: "draft" | "published";
}