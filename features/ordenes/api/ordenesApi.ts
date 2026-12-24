import { solicitarJson } from "@/shared/api/clienteHttp";
import type { DatosOrden, EstadoOrden, Orden } from "../types";

export function listarOrdenes() {
  return solicitarJson<{ ordenes: Orden[] }>("/api/ordenes");
}

export function crearOrden(datos: DatosOrden) {
  return solicitarJson<{ mensaje: string; orden: Orden }>("/api/ordenes", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

export function actualizarOrden(
  id: number,
  datos: Partial<DatosOrden> & { estado?: EstadoOrden }
) {
  return solicitarJson<{ mensaje: string; orden: Orden }>(
    `/api/ordenes/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(datos),
    }
  );
}

export function eliminarOrden(id: number) {
  return solicitarJson<{ mensaje: string; id: number }>(
    `/api/ordenes/${id}`,
    {
      method: "DELETE",
    }
  );
}
