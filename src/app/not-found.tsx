import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
      <span className="mb-3 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold tracking-widest text-slate-600">
        ERROR 404
      </span>
      <h1 className="mb-2 text-2xl font-extrabold text-slate-900">
        Página o artículo no encontrado
      </h1>
      <p className="mb-6 text-sm text-slate-600">
        El enlace que abriste no existe o el artículo fue eliminado.
      </p>
      <Link
        href="/"
        className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
      >
        Volver al inicio
      </Link>
    </div>
  );
}