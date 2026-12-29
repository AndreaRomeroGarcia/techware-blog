"use client";

import { FormEvent, useEffect, useState } from "react";
import { postsService } from "@/services/posts";
import type { Category, CreatePostPayload, Post } from "@/types/post";

interface PostFormProps {
  initialData?: Post;
  submitLabel: string;
  onSubmit: (payload: CreatePostPayload) => Promise<void>;
}

export function PostForm({
  initialData,
  submitLabel,
  onSubmit,
}: PostFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [excerpt, setExcerpt] = useState(
    initialData?.excerpt ?? initialData?.summary ?? ""
  );
  const [content, setContent] = useState(initialData?.content ?? "");
  const [coverImage, setCoverImage] = useState(
    initialData?.coverImage ?? initialData?.featuredImage ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    initialData?.category?.id ?? ""
  );
  const [status, setStatus] = useState<"draft" | "published">(
    initialData?.status === "draft" ? "draft" : "published"
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    postsService
      .listCategories()
      .then((cats) => setCategories(cats))
      .catch(() => setCategories([]));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const payload: CreatePostPayload = {
        title: title.trim(),
        content: content.trim(),
        status,
        ...(excerpt.trim() ? { excerpt: excerpt.trim() } : {}),
        ...(coverImage.trim() ? { coverImage: coverImage.trim() } : {}),
        ...(categoryId ? { categoryId } : {}),
      };
      await onSubmit(payload);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo guardar el artículo."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Título *
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej. Arquitectura limpia en Next.js"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Resumen
        </label>
        <input
          type="text"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Breve descripción del artículo..."
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Categoría
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-slate-900 focus:outline-none"
          >
            <option value="">Selecciona una categoría</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Estado
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as "draft" | "published")
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-slate-900 focus:outline-none"
          >
            <option value="published">Publicado</option>
            <option value="draft">Borrador</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          URL de imagen destacada (opcional)
        </label>
        <input
          type="url"
          value={coverImage}
          onChange={(e) => setCoverImage(e.target.value)}
          placeholder="https://..."
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Contenido *
        </label>
        <textarea
          rows={10}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Escribe el contenido completo del artículo..."
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
      >
        {isSubmitting ? "Guardando..." : submitLabel}
      </button>
    </form>
  );
}