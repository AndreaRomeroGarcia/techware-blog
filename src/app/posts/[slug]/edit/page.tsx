"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { PostForm } from "@/components/posts/PostForm";
import { postsService } from "@/services/posts";
import { useAuth } from "@/context/AuthContext";
import { canManagePost } from "@/lib/permissions";
import type { CreatePostPayload, Post } from "@/types/post";

export default function EditPostPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params?.slug) return;
    postsService
      .getBySlugOrId(params.slug)
      .then((data) => setPost(data))
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "No se pudo cargar el artículo."
        )
      )
      .finally(() => setIsLoading(false));
  }, [params?.slug]);

  const authorId = post?.authorId || post?.author?.id;
  const allowed = post ? canManagePost(user, authorId) : false;

  const handleUpdate = async (payload: CreatePostPayload) => {
    if (!post) return;
    const updated = await postsService.update(post.id, payload);
    router.push(`/posts/${updated?.slug || post.slug}`);
  };

  return (
    <ProtectedRoute>
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-slate-900">
            Editar artículo
          </h1>
          <Link
            href={post ? `/posts/${post.slug}` : "/dashboard"}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            ← Cancelar
          </Link>
        </div>

        {isLoading ? (
          <p className="text-sm text-slate-500">Cargando artículo...</p>
        ) : error || !post ? (
          <p className="text-sm text-red-600">{error || "Artículo no encontrado."}</p>
        ) : !allowed ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
            No tienes permisos para editar este artículo.
          </div>
        ) : (
          <PostForm
            initialData={post}
            submitLabel="Guardar cambios"
            onSubmit={handleUpdate}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}