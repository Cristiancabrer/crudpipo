"use client";

import type { ReactNode } from "react";

export interface ColumnaTabla<T> {
  clave: string;
  encabezado: string;
  alineacion?: "izquierda" | "derecha";
  renderizar: (fila: T) => ReactNode;
}

interface TablaDatosProps<T> {
  titulo: string;
  datos: T[];
  columnas: ColumnaTabla<T>[];
  claveFila: (fila: T) => string | number;
  cargando?: boolean;
  textoCargando?: string;
  textoVacio?: string;
  renderAcciones?: (fila: T) => ReactNode;
}

/** Tabla minimalista y reutilizable para listados de cualquier feature. */
export function TablaDatos<T>({
  titulo,
  datos,
  columnas,
  claveFila,
  cargando = false,
  textoCargando = "Cargando registros...",
  textoVacio = "No hay registros todavía.",
  renderAcciones,
}: TablaDatosProps<T>) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <h2 className="text-base font-semibold text-slate-900">{titulo}</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          {datos.length}
        </span>
      </div>

      {cargando ? (
        <p className="px-6 py-6 text-sm text-slate-500">{textoCargando}</p>
      ) : datos.length === 0 ? (
        <p className="px-6 py-6 text-sm text-slate-500">{textoVacio}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-medium tracking-wide text-slate-500 uppercase">
                {columnas.map((col) => (
                  <th
                    key={col.clave}
                    className={`px-6 py-3 ${
                      col.alineacion === "derecha" ? "text-right" : ""
                    }`}
                  >
                    {col.encabezado}
                  </th>
                ))}
                {renderAcciones && (
                  <th className="px-6 py-3 text-right">Acciones</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {datos.map((fila) => (
                <tr
                  key={claveFila(fila)}
                  className="transition hover:bg-slate-50/70"
                >
                  {columnas.map((col) => (
                    <td
                      key={col.clave}
                      className={`px-6 py-3 ${
                        col.alineacion === "derecha" ? "text-right" : ""
                      }`}
                    >
                      {col.renderizar(fila)}
                    </td>
                  ))}
                  {renderAcciones && (
                    <td className="px-6 py-3">
                      <div className="flex justify-end gap-2">
                        {renderAcciones(fila)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
