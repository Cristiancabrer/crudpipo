"use client";

import { useState } from "react";
import type { Cliente } from "@/features/clientes/types";
import {
  ESTADOS_ORDEN,
  type DatosOrden,
  type EstadoOrden,
  type Orden,
} from "../types";

interface FormularioOrdenProps {
  clientes: Cliente[];
  ordenEditando: Orden | null;
  alGuardar: (datos: DatosOrden, ordenId: number | null) => Promise<boolean>;
  alCancelarEdicion: () => void;
}

/** Formulario minimalista para crear o editar una orden. */
export function FormularioOrden({
  clientes,
  ordenEditando,
  alGuardar,
  alCancelarEdicion,
}: FormularioOrdenProps) {
  const [clienteId, setClienteId] = useState(
    ordenEditando ? String(ordenEditando.clienteId) : ""
  );
  const [descripcion, setDescripcion] = useState(
    ordenEditando?.descripcion ?? ""
  );
  const [total, setTotal] = useState(
    ordenEditando ? String(Number(ordenEditando.total)) : ""
  );
  const [estado, setEstado] = useState<EstadoOrden>(
    ordenEditando?.estado ?? "pendiente"
  );
  const [enviando, setEnviando] = useState(false);

  async function manejarSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    try {
      const ok = await alGuardar(
        {
          clienteId: Number(clienteId),
          descripcion,
          total: Number(total),
          estado,
        },
        ordenEditando?.id ?? null
      );
      if (ok && !ordenEditando) {
        setClienteId("");
        setDescripcion("");
        setTotal("");
        setEstado("pendiente");
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <h2 className="mb-4 text-base font-semibold text-slate-900">
        {ordenEditando ? `Editar orden #${ordenEditando.id}` : "Nueva orden"}
      </h2>

      <form onSubmit={manejarSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="orden-cliente"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Cliente *
          </label>
          <select
            id="orden-cliente"
            required
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
          >
            <option value="">Selecciona un cliente...</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                #{c.id} — {c.nombre} ({c.correo})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="orden-descripcion"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Descripción *
          </label>
          <input
            id="orden-descripcion"
            type="text"
            required
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Ej. Servicio de mantenimiento"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="orden-total"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Total *
            </label>
            <input
              id="orden-total"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={total}
              onChange={(e) => setTotal(e.target.value)}
              placeholder="150.00"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="orden-estado"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Estado
            </label>
            <select
              id="orden-estado"
              value={estado}
              onChange={(e) => setEstado(e.target.value as EstadoOrden)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
            >
              {ESTADOS_ORDEN.map((item) => (
                <option key={item.valor} value={item.valor}>
                  {item.etiqueta}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={enviando || clientes.length === 0}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {enviando
              ? "Guardando..."
              : ordenEditando
                ? "Actualizar orden"
                : "Crear orden"}
          </button>
          {ordenEditando && (
            <button
              type="button"
              onClick={alCancelarEdicion}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
