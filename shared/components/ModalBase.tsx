"use client";

import { useEffect, useId, type ReactNode } from "react";

interface ModalBaseProps {
  abierto: boolean;
  titulo: string;
  alCerrar: () => void;
  children: ReactNode;
  pie?: ReactNode;
  cerrarAlClickFuera?: boolean;
}

/** Contenedor modal accesible y minimalista reutilizable. */
export function ModalBase({
  abierto,
  titulo,
  alCerrar,
  children,
  pie,
  cerrarAlClickFuera = true,
}: ModalBaseProps) {
  const tituloId = useId();

  useEffect(() => {
    if (!abierto) return;

    const manejarTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        alCerrar();
      }
    };

    window.addEventListener("keydown", manejarTecla);
    return () => {
      window.removeEventListener("keydown", manejarTecla);
    };
  }, [abierto, alCerrar]);

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (cerrarAlClickFuera && e.target === e.currentTarget) {
          alCerrar();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-lg"
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 id={tituloId} className="text-base font-semibold text-slate-900">
            {titulo}
          </h3>
          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar ventana"
            className="rounded-md px-1.5 py-0.5 text-xs text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <div className="text-sm text-slate-600">{children}</div>

        {pie && <div className="mt-5 flex justify-end gap-2">{pie}</div>}
      </div>
    </div>
  );
}
