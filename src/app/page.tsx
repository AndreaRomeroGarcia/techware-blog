"use client";

import { useCallback, useEffect, useState } from "react";
import { postsService } from "@/services/posts";
import { PostCard } from "@/components/posts/PostCard";
import type { Category, Post, Tag } from "@/types/post";

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce de búsqueda (300ms) para evitar peticiones en cada tecla
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Cargar categorías y etiquetas una sola vez
  useEffect(() => {
    Promise.all([
      postsService.listCategories().catch(() => []),
      postsService.listTags().catch(() => []),
    ]).then(([cats, tgs]) => {
      setCategories(cats);
      setTags(tgs);
    });
  }, []);

  // Cargar artículos según búsqueda y filtros
  const loadPosts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await postsService.list({
        search: debouncedSearch || undefined,
        category: selectedCategory || undefined,
        tag: selectedTag || undefined,
      });
      setPosts(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los artículos."
      );
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, selectedCategory, selectedTag]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const hasActiveFilters = Boolean(search || selectedCategory || selectedTag);

  const clearFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setSelectedTag("");
  };

  return (
    <div className="space-y-8">
      {/* Encabezado editorial */}
      <section className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Artículos recientes
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
          Ingeniería, diseño y tecnología desde el equipo editorial de TECHWARE.
        </p>
      </section>

      {/* Barra de búsqueda y filtros */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar artículos por título o contenido..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none sm:col-span-2"
          />

          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            aria-label="Filtrar por etiqueta"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none"
          >
            <option value="">Todas las etiquetas</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.slug}>
                #{tag.name}
              </option>
            ))}
          </select>
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("")}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedCategory === ""
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Todas
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === cat.slug ? "" : cat.slug
                  )
                }
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  selectedCategory === cat.slug
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat.name}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto text-xs font-semibold text-slate-500 underline hover:text-slate-900"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        )}
      </section>

      {/* Estado de carga */}
      {isLoading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="mb-4 h-36 rounded-lg bg-slate-200" />
              <div className="mb-2 h-4 w-1/3 rounded bg-slate-200" />
              <div className="mb-2 h-5 w-4/5 rounded bg-slate-200" />
              <div className="h-4 w-2/3 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {/* Estado de error */}
      {!isLoading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="mb-3 text-sm font-medium text-red-700">{error}</p>
          <button
            type="button"
            onClick={loadPosts}
            className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Estado vacío */}
      {!isLoading && !error && posts.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="mb-2 text-base font-semibold text-slate-800">
            No encontramos artículos con esos criterios
          </p>
          <p className="mb-4 text-sm text-slate-500">
            Prueba con otra palabra clave o quita los filtros activos.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
            >
              Ver todos los artículos
            </button>
          )}
        </div>
      )}

      {/* Grid de artículos */}
      {!isLoading && !error && posts.length > 0 && (
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </section>
      )}
    </div>
  );
}