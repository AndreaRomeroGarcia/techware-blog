"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { canCreatePost } from "@/lib/permissions";

export function Navbar() {
  const { user, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-slate-900">
          <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">
            TECHWARE
          </span>
          <span className="text-lg">Blog</span>
        </Link>

        {/* Navegación escritorio */}
        <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 md:flex">
          <Link href="/" className="transition hover:text-slate-900">
            Artículos
          </Link>

          {!isLoading && user ? (
            <>
              <Link href="/dashboard" className="transition hover:text-slate-900">
                Panel
              </Link>
              {canCreatePost(user) && (
                <Link
                  href="/posts/new"
                  className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-white transition hover:bg-slate-700"
                >
                  + Nuevo artículo
                </Link>
              )}
              <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-700">
                  {user.role}
                </span>
                <span className="max-w-[140px] truncate text-xs text-slate-500">
                  {user.name || user.email}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="ml-1 text-xs font-semibold text-red-600 transition hover:text-red-700"
                >
                  Salir
                </button>
              </div>
            </>
          ) : !isLoading ? (
            <div className="flex items-center gap-3">
              <Link href="/login" className="transition hover:text-slate-900">
                Iniciar sesión
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-white transition hover:bg-slate-700"
              >
                Registrarse
              </Link>
            </div>
          ) : null}
        </nav>

        {/* Botón menú móvil */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded-md border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-700 md:hidden"
          aria-label="Abrir menú"
        >
          {menuOpen ? "Cerrar" : "Menú"}
        </button>
      </div>

      {/* Menú móvil */}
      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-slate-700">
            <Link href="/" onClick={() => setMenuOpen(false)}>
              Artículos
            </Link>

            {!isLoading && user ? (
              <>
                <Link href="/dashboard" onClick={() => setMenuOpen(false)}>
                  Panel ({user.role})
                </Link>
                {canCreatePost(user) && (
                  <Link href="/posts/new" onClick={() => setMenuOpen(false)}>
                    + Nuevo artículo
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                  className="text-left text-red-600"
                >
                  Cerrar sesión
                </button>
              </>
            ) : !isLoading ? (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)}>
                  Iniciar sesión
                </Link>
                <Link href="/register" onClick={() => setMenuOpen(false)}>
                  Registrarse
                </Link>
              </>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}