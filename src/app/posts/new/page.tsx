"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { PostForm } from "@/components/posts/PostForm";
import { postsService } from "@/services/posts";
import type { CreatePostPayload } from "@/types/post";

export default function NewPostPage() {
  const router = useRouter();

  const handleCreate = async (payload: CreatePostPayload) => {
    const created = await postsService.create(payload);
    router.push(created?.slug ? `/posts/${created.slug}` : "/dashboard");
  };

  return (
    <ProtectedRoute>
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-slate-900">
            Nuevo artículo
          </h1>
          <Link
            href="/dashboard"
            className="text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            ← Volver al panel
          </Link>
        </div>

        <PostForm submitLabel="Publicar artículo" onSubmit={handleCreate} />
      </div>
    </ProtectedRoute>
  );
}