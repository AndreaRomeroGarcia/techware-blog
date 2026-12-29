"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { commentsService } from "@/services/comments";
import { useAuth } from "@/context/AuthContext";
import { canCreateComment } from "@/lib/permissions";
import type { Comment } from "@/types/comment";

function formatDate(dateStr?: string) {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function CommentSection({ slugOrId }: { slugOrId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const loadComments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await commentsService.list(slugOrId);
      setComments(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los comentarios."
      );
    } finally {
      setIsLoading(false);
    }
  }, [slugOrId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    setError(null);
    setSubmitMessage(null);

    try {
      const created = await commentsService.create(slugOrId, content.trim());
      setContent("");
      setComments((prev) => [created, ...prev]);
      setSubmitMessage("Comentario publicado.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo publicar el comentario."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <h2 className="text-xl font-bold text-slate-900">
        Comentarios ({comments.length})
      </h2>

      {/* Formulario solo para usuarios autenticados */}
      {canCreateComment(user) ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            rows={3}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Escribe tu comentario..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />

          <div className="flex items-center justify-between gap-3">
            {submitMessage ? (
              <span className="text-xs font-medium text-emerald-700">
                {submitMessage}
              </span>
            ) : (
              <span className="text-xs text-slate-400">
                Comentando como {user?.name || user?.email}
              </span>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
            >
              {isSubmitting ? "Publicando..." : "Publicar comentario"}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          <Link href="/login" className="font-semibold text-slate-900 underline">
            Inicia sesión
          </Link>{" "}
          para publicar un comentario en este artículo.
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Listado de comentarios */}
      {isLoading ? (
        <div className="space-y-3">
          <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
          <div className="h-16 animate-pulse rounded-lg bg-slate-100" />
        </div>
      ) : comments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
          Aún no hay comentarios. ¡Sé el primero en comentar!
        </div>
      ) : (
        <ul className="space-y-4">
          {comments.map((comment) => {
            const author =
              comment.author?.name ||
              comment.author?.email ||
              comment.authorName ||
              "Usuario";
            const text = comment.content || comment.body || "";

            return (
              <li
                key={comment.id}
                className="rounded-xl border border-slate-100 bg-slate-50 p-4"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900">{author}</span>
                  <time className="text-slate-400">
                    {formatDate(comment.createdAt)}
                  </time>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {text}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}