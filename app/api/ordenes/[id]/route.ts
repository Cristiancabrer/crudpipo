import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitirEvento } from "@/lib/eventos";
import { requerirUsuarioApi } from "@/lib/sesion";
import {
  ESTADOS_ORDEN,
  esErrorPrisma,
  leerJson,
  parsearId,
  respuestaError,
  type EstadoOrden,
} from "@/lib/validacion";

/** Actualiza una orden existente y notifica en tiempo real. */
export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/ordenes/[id]">
) {
  const auth = await requerirUsuarioApi();
  if (auth.respuesta) return auth.respuesta;

  const { id: idTexto } = await ctx.params;
  const id = parsearId(idTexto);
  if (!id) {
    return respuestaError("El identificador de la orden no es válido.");
  }

  const cuerpo = await leerJson(request);
  if (!cuerpo) {
    return respuestaError("El cuerpo de la solicitud JSON no es válido.");
  }

  const datos: {
    clienteId?: number;
    descripcion?: string;
    total?: string;
    estado?: string;
  } = {};

  if ("clienteId" in cuerpo) {
    const clienteId = Number(cuerpo.clienteId);
    if (!Number.isInteger(clienteId) || clienteId <= 0) {
      return respuestaError("Debes seleccionar un cliente válido.");
    }
    datos.clienteId = clienteId;
  }

  if ("descripcion" in cuerpo) {
    const descripcion =
      typeof cuerpo.descripcion === "string" ? cuerpo.descripcion.trim() : "";
    if (!descripcion) {
      return respuestaError("La descripción de la orden no puede estar vacía.");
    }
    datos.descripcion = descripcion;
  }

  if ("total" in cuerpo) {
    const totalNumero = Number(cuerpo.total);
    if (!Number.isFinite(totalNumero) || totalNumero <= 0) {
      return respuestaError("El total debe ser un número mayor que cero.");
    }
    datos.total = totalNumero.toFixed(2);
  }

  if ("estado" in cuerpo) {
    const estado = typeof cuerpo.estado === "string" ? cuerpo.estado.trim() : "";
    if (!ESTADOS_ORDEN.includes(estado as EstadoOrden)) {
      return respuestaError(
        `Estado inválido. Valores permitidos: ${ESTADOS_ORDEN.join(", ")}.`
      );
    }
    datos.estado = estado;
  }

  if (Object.keys(datos).length === 0) {
    return respuestaError("No se enviaron campos para actualizar.");
  }

  try {
    const orden = await prisma.orden.update({
      where: { id },
      data: datos,
      include: {
        cliente: {
          select: {
            id: true,
            nombre: true,
            correo: true,
          },
        },
      },
    });

    emitirEvento(
      "orden_actualizada",
      "ordenes",
      `Se actualizó la orden #${orden.id} (${orden.estado}).`
    );

    return Response.json({
      mensaje: "Orden actualizada correctamente.",
      orden,
    });
  } catch (error) {
    if (esErrorPrisma(error, "P2025")) {
      return respuestaError("Orden no encontrada.", 404);
    }
    if (esErrorPrisma(error, "P2003")) {
      return respuestaError("El cliente seleccionado no existe.", 404);
    }
    console.error("Error al actualizar orden:", error);
    return respuestaError("No se pudo actualizar la orden.", 500);
  }
}

/** Elimina una orden y notifica en tiempo real. */
export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<"/api/ordenes/[id]">
) {
  const auth = await requerirUsuarioApi();
  if (auth.respuesta) return auth.respuesta;

  const { id: idTexto } = await ctx.params;
  const id = parsearId(idTexto);
  if (!id) {
    return respuestaError("El identificador de la orden no es válido.");
  }

  try {
    const eliminada = await prisma.orden.delete({
      where: { id },
    });

    emitirEvento(
      "orden_eliminada",
      "ordenes",
      `Se eliminó la orden #${eliminada.id}.`
    );

    return Response.json({
      mensaje: "Orden eliminada correctamente.",
      id: eliminada.id,
    });
  } catch (error) {
    if (esErrorPrisma(error, "P2025")) {
      return respuestaError("Orden no encontrada.", 404);
    }
    console.error("Error al eliminar orden:", error);
    return respuestaError("No se pudo eliminar la orden.", 500);
  }
}
