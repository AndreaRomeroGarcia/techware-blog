import Link from "next/link";
import type { Post } from "@/types/post";

function formatDate(dateStr?: string | null) {
  if (!dateStr) return "Sin fecha";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "Sin fecha";
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function PostCard({ post }: { post: Post }) {
  const imageUrl = post.coverImage || post.featuredImage || post.image;
  const summary = post.excerpt || post.summary || "";
  const authorName = post.author?.name || post.author?.email || "Equipo TECHWARE";
  const date = formatDate(post.publishedAt || post.createdAt);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/posts/${post.slug}`} className="block aspect-video w-full overflow-hidden bg-slate-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={post.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 px-4 text-center">
            <span className="text-xs font-semibold tracking-widest uppercase text-slate-300">
              {post.category?.name || "TECHWARE Blog"}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          {post.category ? (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
              {post.category.name}
            </span>
          ) : (
            <span className="text-slate-400">General</span>
          )}
          <time className="text-slate-400">{date}</time>
        </div>

        <Link href={`/posts/${post.slug}`}>
          <h2 className="mb-2 line-clamp-2 text-lg font-bold tracking-tight text-slate-900 transition group-hover:text-slate-600">
            {post.title}
          </h2>
        </Link>

        {summary && (
          <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-slate-600">
            {summary}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="truncate font-medium text-slate-700">{authorName}</span>
          <Link
            href={`/posts/${post.slug}`}
            className="font-semibold text-slate-900 transition hover:underline"
          >
            Leer más →
          </Link>
        </div>
      </div>
    </article>
  );
}