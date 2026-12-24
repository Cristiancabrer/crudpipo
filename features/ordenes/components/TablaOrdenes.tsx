"use client";

import {
  TablaDatos,
  type ColumnaTabla,
} from "@/shared/components/TablaDatos";
import { formatearFecha, formatearMoneda } from "@/shared/utils/formato";
import { ESTADOS_ORDEN, type EstadoOrden, type Orden } from "../types";

interface TablaOrdenesProps {
  ordenes: Orden[];
  cargando: boolean;
  alCambiarEstado: (ordenId: number, nuevoEstado: EstadoOrden) => void;
  alEditar: (orden: Orden) => void;
  alSolicitarEliminar: (orden: Orden) => void;
}

/** Tabla de órdenes construida sobre el componente reutilizable TablaDatos. */
export function TablaOrdenes({
  ordenes,
  cargando,
  alCambiarEstado,
  alEditar,
  alSolicitarEliminar,
}: TablaOrdenesProps) {
  const columnas: ColumnaTabla<Orden>[] = [
    {
      clave: "id",
      encabezado: "ID",
      renderizar: (o) => (
        <span className="font-mono text-xs text-slate-500">#{o.id}</span>
      ),
    },
    {
      clave: "cliente",
      encabezado: "Cliente",
      renderizar: (o) => (
        <span className="font-medium text-slate-900">
          {o.cliente?.nombre || `#${o.clienteId}`}
        </span>
      ),
    },
    {
      clave: "descripcion",
      encabezado: "Descripción",
      renderizar: (o) => (
        <span className="text-slate-700">{o.descripcion}</span>
      ),
    },
    {
      clave: "total",
      encabezado: "Total",
      renderizar: (o) => (
        <span className="font-mono text-slate-900">
          {formatearMoneda(o.total)}
        </span>
      ),
    },
    {
      clave: "estado",
      encabezado: "Estado",
      renderizar: (o) => (
        <select
          aria-label={`Estado de orden #${o.id}`}
          value={o.estado}
          onChange={(e) =>
            alCambiarEstado(o.id, e.target.value as EstadoOrden)
          }
          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-slate-900 focus:outline-none"
        >
          {ESTADOS_ORDEN.map((item) => (
            <option key={item.valor} value={item.valor}>
              {item.etiqueta}
            </option>
          ))}
        </select>
      ),
    },
    {
      clave: "creadoEn",
      encabezado: "Creado",
      renderizar: (o) => (
        <span className="text-xs text-slate-500">
          {formatearFecha(o.creadoEn)}
        </span>
      ),
    },
  ];

  return (
    <TablaDatos
      titulo="Órdenes"
      datos={ordenes}
      columnas={columnas}
      claveFila={(o) => o.id}
      cargando={cargando}
      textoCargando="Cargando órdenes..."
      textoVacio="No hay órdenes registradas todavía."
      renderAcciones={(o) => (
        <>
          <button
            type="button"
            onClick={() => alEditar(o)}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Editar
          </button>
          <button
            type="button"
            onClick={() => alSolicitarEliminar(o)}
            className="rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
          >
            Eliminar
          </button>
        </>
      )}
    />
  );
}
