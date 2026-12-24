"use client";

import { useState } from "react";
import type { Cliente, DatosCliente } from "../types";

interface FormularioClienteProps {
  clienteEditando: Cliente | null;
  alGuardar: (datos: DatosCliente, clienteId: number | null) => Promise<boolean>;
  alCancelarEdicion: () => void;
}

/** Formulario minimalista para crear o editar un cliente. */
export function FormularioCliente({
  clienteEditando,
  alGuardar,
  alCancelarEdicion,
}: FormularioClienteProps) {
  const [nombre, setNombre] = useState(clienteEditando?.nombre ?? "");
  const [correo, setCorreo] = useState(clienteEditando?.correo ?? "");
  const [telefono, setTelefono] = useState(clienteEditando?.telefono ?? "");
  const [enviando, setEnviando] = useState(false);

  async function manejarSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    try {
      const ok = await alGuardar(
        { nombre, correo, telefono },
        clienteEditando?.id ?? null
      );
      if (ok && !clienteEditando) {
        setNombre("");
        setCorreo("");
        setTelefono("");
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <h2 className="mb-4 text-base font-semibold text-slate-900">
        {clienteEditando
          ? `Editar cliente #${clienteEditando.id}`
          : "Nuevo cliente"}
      </h2>

      <form onSubmit={manejarSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="cliente-nombre"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Nombre *
          </label>
          <input
            id="cliente-nombre"
            type="text"
            required
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Ana García"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="cliente-correo"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Correo electrónico *
          </label>
          <input
            id="cliente-correo"
            type="email"
            required
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="ana@ejemplo.com"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="cliente-telefono"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Teléfono (opcional)
          </label>
          <input
            id="cliente-telefono"
            type="text"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="+57 300 000 0000"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
          />
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            disabled={enviando}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {enviando
              ? "Guardando..."
              : clienteEditando
                ? "Actualizar cliente"
                : "Crear cliente"}
          </button>
          {clienteEditando && (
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
