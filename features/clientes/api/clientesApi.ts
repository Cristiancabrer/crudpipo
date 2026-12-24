import { solicitarJson } from "@/shared/api/clienteHttp";
import type { Cliente, DatosCliente } from "../types";

export function listarClientes() {
  return solicitarJson<{ clientes: Cliente[] }>("/api/clientes");
}

export function crearCliente(datos: DatosCliente) {
  return solicitarJson<{ mensaje: string; cliente: Cliente }>(
    "/api/clientes",
    {
      method: "POST",
      body: JSON.stringify(datos),
    }
  );
}

export function actualizarCliente(id: number, datos: DatosCliente) {
  return solicitarJson<{ mensaje: string; cliente: Cliente }>(
    `/api/clientes/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(datos),
    }
  );
}

export function eliminarCliente(id: number) {
  return solicitarJson<{ mensaje: string; id: number }>(
    `/api/clientes/${id}`,
    {
      method: "DELETE",
    }
  );
}
