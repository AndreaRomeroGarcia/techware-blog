"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ApiError } from "@/services/apiClient";
import { postsService } from "@/services/posts";
import { useAuth } from "@/context/AuthContext";
import { canManagePost } from "@/lib/permissions";
import { PostCard } from "@/components/posts/PostCard";
import type { Post } from "@/types/post";
import { CommentSection } from "@/components/comments/CommentSection";

function formatDate(dateStr?: string | null) {
  if (!dateStr) return "Sin fecha";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "Sin fecha";
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function estimateReadingTime(content?: string, apiReadingTime?: number) {
  if (apiReadingTime && apiReadingTime > 0) return apiReadingTime;
  const words = (content ?? "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export default function PostDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [related, setRelated] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const slug = params?.slug;

  useEffect(() => {
    if (!slug) return;

    let active = true;
    setIsLoading(true);
    setError(null);
    setNotFoundError(false);

    postsService
      .getBySlugOrId(slug)
      .then(async (fetchedPost) => {
        if (!active) return;
        setPost(fetchedPost);

        // Cargar artículos relacionados de la misma categoría (o recientes)
        try {
          const candidates = fetchedPost.category?.slug
            ? await postsService.listByCategory(fetchedPost.category.slug)
            : await postsService.list({ limit: 4 });
          if (active) {
            setRelated(
              candidates.filter((item) => item.id !== fetchedPost.id).slice(0, 3)
            );
          }
        } catch {
          // Si fallan los relacionados, no bloqueamos el artículo
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) {
          setNotFoundError(true);
        } else {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar el artículo."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const readingMinutes = useMemo(
    () => estimateReadingTime(post?.content, post?.readingTime),
    [post?.content, post?.readingTime]
  );

  const authorId = post?.authorId || post?.author?.id;
  const canManage = canManagePost(user, authorId);

  const handleDelete = async () => {
    if (!post || !confirm("¿Seguro que deseas eliminar este artículo?")) return;
    setIsDeleting(true);
    try {
      await postsService.remove(post.id);
      router.push("/");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al eliminar artículo.");
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse space-y-5 rounded-2xl border border-slate-200 bg-white p-8">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="h-9 w-4/5 rounded bg-slate-200" />
        <div className="h-64 rounded-xl bg-slate-200" />
        <div className="space-y-2">
          <div className="h-4 rounded bg-slate-100" />
          <div className="h-4 rounded bg-slate-100" />
          <div className="h-4 w-3/4 rounded bg-slate-100" />
        </div>
      </div>
    );
  }

  if (notFoundError) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <p className="mb-2 text-xs font-bold tracking-widest text-slate-500">404</p>
        <h1 className="mb-2 text-xl font-bold text-slate-900">Artículo no encontrado</h1>
        <p className="mb-5 text-sm text-slate-600">
          No existe ningún artículo con esa dirección.
        </p>
        <Link
          href="/"
          className="inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
        >
          Volver al listado
        </Link>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="mb-3 text-sm font-medium text-red-700">
          {error || "Ocurrió un error al cargar el artículo."}
        </p>
        <Link
          href="/"
          className="inline-block rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
        >
          Volver al inicio
        </Link>
      </div>
    );
  }

  const imageUrl = post.coverImage || post.featuredImage || post.image;
  const authorName = post.author?.name || post.author?.email || "Equipo TECHWARE";

  return (
    <div className="space-y-12">
      <article className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="p-6 sm:p-10">
          {/* Volver + acciones de rol */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="text-xs font-semibold text-slate-500 transition hover:text-slate-900"
            >
              ← Volver a artículos
            </Link>

            {canManage && (
              <div className="flex items-center gap-2">
                <Link
                  href={`/posts/${post.slug}/edit`}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Editar
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                >
                  {isDeleting ? "Eliminando..." : "Eliminar"}
                </button>
              </div>
            )}
          </div>

          {/* Metadatos */}
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            {post.category && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                {post.category.name}
              </span>
            )}
            {post.status === "draft" && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">
                Borrador
              </span>
            )}
            <span>•</span>
            <time>{formatDate(post.publishedAt || post.createdAt)}</time>
            <span>•</span>
            <span>{readingMinutes} min de lectura</span>
          </div>

          <h1 className="mb-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {post.title}
          </h1>

          {(post.excerpt || post.summary) && (
            <p className="mb-6 text-base leading-relaxed text-slate-600">
              {post.excerpt || post.summary}
            </p>
          )}

          <div className="mb-8 flex items-center gap-3 border-y border-slate-100 py-3 text-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
              {authorName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-slate-900">{authorName}</p>
              {post.author?.role && (
                <p className="text-xs uppercase text-slate-400">{post.author.role}</p>
              )}
            </div>
          </div>

          {imageUrl && (
            <div className="mb-8 overflow-hidden rounded-xl bg-slate-100">
              <img
                src={imageUrl}
                alt={post.title}
                className="max-h-[420px] w-full object-cover"
              />
            </div>
          )}

          {/* Contenido completo */}
          <div className="space-y-4 whitespace-pre-line text-base leading-8 text-slate-800">
            {post.content || "Este artículo aún no tiene contenido."}
          </div>

          {/* Etiquetas */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2 border-t border-slate-100 pt-6">
              {post.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600"
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>
          <CommentSection slugOrId={post.slug} />
      {/* Artículos relacionados */}
      {related.length > 0 && (
        <section className="mx-auto max-w-5xl space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Artículos relacionados</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <PostCard key={item.id} post={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}