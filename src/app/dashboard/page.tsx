"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { canManagePost, canViewAllDrafts } from "@/lib/permissions";
import { postsService } from "@/services/posts";
import type { Post } from "@/types/post";

export default function DashboardPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadDashboardPosts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Pedimos publicados y borradores en paralelo y deduplicamos por id
      const [allList, draftList] = await Promise.all([
        postsService.list({ limit: 50 }),
        postsService.list({ status: "draft", limit: 50 }).catch(() => []),
      ]);

      const merged = new Map<string, Post>();
      [...allList, ...draftList].forEach((item) => merged.set(item.id, item));
      setPosts(Array.from(merged.values()));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar tus artículos."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadDashboardPosts();
  }, [user, loadDashboardPosts]);

  const visiblePosts = useMemo(() => {
    const isAdmin = canViewAllDrafts(user);

    return posts.filter((post) => {
      const authorId = post.authorId || post.author?.id;
      const belongsToScope = isAdmin || canManagePost(user, authorId);
      if (!belongsToScope) return false;

      if (filter === "draft") return post.status === "draft";
      if (filter === "published") return post.status !== "draft";
      return true;
    });
  }, [posts, user, filter]);

  const handleDelete = async (post: Post) => {
    if (!confirm(`¿Eliminar "${post.title}"? Esta acción no se puede deshacer.`)) {
      return;
    }
    setDeletingId(post.id);
    try {
      await postsService.remove(post.id);
      setPosts((prev) => prev.filter((item) => item.id !== post.id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudo eliminar.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Encabezado y rol */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">
                Panel editorial
              </h1>
              {user && (
                <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-semibold uppercase text-white">
                  {user.role}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600">
              {canViewAllDrafts(user)
                ? "Acceso total: puedes ver todos los borradores y gestionar cualquier artículo."
                : "Aquí puedes gestionar tus propios artículos publicados y borradores."}
            </p>
          </div>

          <Link
            href="/posts/new"
            className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            + Nuevo artículo
          </Link>
        </div>

        {/* Pestañas de estado */}
        <div className="flex items-center gap-2">
          {(
            [
              { key: "all", label: "Todos" },
              { key: "published", label: "Publicados" },
              { key: "draft", label: "Borradores" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === tab.key
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Estados y tabla */}
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="mb-3 text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={loadDashboardPosts}
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Reintentar
            </button>
          </div>
        ) : visiblePosts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="mb-2 text-base font-semibold text-slate-800">
              No hay artículos en esta vista
            </p>
            <p className="mb-4 text-sm text-slate-500">
              Crea tu primer artículo o cambia el filtro superior.
            </p>
            <Link
              href="/posts/new"
              className="inline-block rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
            >
              + Crear artículo
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <ul className="divide-y divide-slate-100">
              {visiblePosts.map((post) => {
                const isDraft = post.status === "draft";
                return (
                  <li
                    key={post.id}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-6"
                  >
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            isDraft
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {isDraft ? "Borrador" : "Publicado"}
                        </span>
                        {post.category && (
                          <span className="text-xs text-slate-400">
                            {post.category.name}
                          </span>
                        )}
                      </div>
                      <Link
                        href={`/posts/${post.slug}`}
                        className="block truncate font-semibold text-slate-900 hover:underline"
                      >
                        {post.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        Autor: {post.author?.name || post.author?.email || "—"}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/posts/${post.slug}`}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Ver
                      </Link>
                      <Link
                        href={`/posts/${post.slug}/edit`}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                      >
                        Editar
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(post)}
                        disabled={deletingId === post.id}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {deletingId === post.id ? "..." : "Eliminar"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}