"use client";

import {
  TablaDatos,
  type ColumnaTabla,
} from "@/shared/components/TablaDatos";
import { formatearFecha } from "@/shared/utils/formato";
import type { Cliente } from "../types";

interface TablaClientesProps {
  clientes: Cliente[];
  cargando: boolean;
  alEditar: (cliente: Cliente) => void;
  alSolicitarEliminar: (cliente: Cliente) => void;
}

const COLUMNAS_CLIENTES: ColumnaTabla<Cliente>[] = [
  {
    clave: "id",
    encabezado: "ID",
    renderizar: (c) => (
      <span className="font-mono text-xs text-slate-500">#{c.id}</span>
    ),
  },
  {
    clave: "nombre",
    encabezado: "Nombre",
    renderizar: (c) => (
      <span className="font-medium text-slate-900">{c.nombre}</span>
    ),
  },
  {
    clave: "correo",
    encabezado: "Correo",
    renderizar: (c) => <span className="text-slate-600">{c.correo}</span>,
  },
  {
    clave: "telefono",
    encabezado: "Teléfono",
    renderizar: (c) => (
      <span className="text-slate-600">{c.telefono || "—"}</span>
    ),
  },
  {
    clave: "ordenes",
    encabezado: "Órdenes",
    renderizar: (c) => (
      <span className="text-slate-700">{c._count?.ordenes ?? 0}</span>
    ),
  },
  {
    clave: "creadoEn",
    encabezado: "Creado",
    renderizar: (c) => (
      <span className="text-xs text-slate-500">
        {formatearFecha(c.creadoEn)}
      </span>
    ),
  },
];

/** Tabla de clientes construida sobre el componente reutilizable TablaDatos. */
export function TablaClientes({
  clientes,
  cargando,
  alEditar,
  alSolicitarEliminar,
}: TablaClientesProps) {
  return (
    <TablaDatos
      titulo="Clientes"
      datos={clientes}
      columnas={COLUMNAS_CLIENTES}
      claveFila={(c) => c.id}
      cargando={cargando}
      textoCargando="Cargando clientes..."
      textoVacio="No hay clientes registrados todavía."
      renderAcciones={(c) => (
        <>
          <button
            type="button"
            onClick={() => alEditar(c)}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Editar
          </button>
          <button
            type="button"
            onClick={() => alSolicitarEliminar(c)}
            className="rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
          >
            Eliminar
          </button>
        </>
      )}
    />
  );
}
