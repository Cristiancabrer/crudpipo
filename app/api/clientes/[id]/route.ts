import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitirEvento } from "@/lib/eventos";
import { requerirUsuarioApi } from "@/lib/sesion";
import {
  esErrorPrisma,
  leerJson,
  parsearId,
  respuestaError,
  validarCorreo,
} from "@/lib/validacion";

/** Actualiza los datos de un cliente existente y notifica en tiempo real. */
export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/clientes/[id]">
) {
  const auth = await requerirUsuarioApi();
  if (auth.respuesta) return auth.respuesta;

  const { id: idTexto } = await ctx.params;
  const id = parsearId(idTexto);
  if (!id) {
    return respuestaError("El identificador del cliente no es válido.");
  }

  const cuerpo = await leerJson(request);
  if (!cuerpo) {
    return respuestaError("El cuerpo de la solicitud JSON no es válido.");
  }

  const datos: { nombre?: string; correo?: string; telefono?: string | null } =
    {};

  if ("nombre" in cuerpo) {
    const nombre = typeof cuerpo.nombre === "string" ? cuerpo.nombre.trim() : "";
    if (!nombre) {
      return respuestaError("El nombre del cliente no puede estar vacío.");
    }
    datos.nombre = nombre;
  }

  if ("correo" in cuerpo) {
    const correo =
      typeof cuerpo.correo === "string" ? cuerpo.correo.trim().toLowerCase() : "";
    if (!correo || !validarCorreo(correo)) {
      return respuestaError("Debes ingresar un correo electrónico válido.");
    }
    datos.correo = correo;
  }

  if ("telefono" in cuerpo) {
    datos.telefono =
      typeof cuerpo.telefono === "string" && cuerpo.telefono.trim() !== ""
        ? cuerpo.telefono.trim()
        : null;
  }

  if (Object.keys(datos).length === 0) {
    return respuestaError("No se enviaron campos para actualizar.");
  }

  try {
    const cliente = await prisma.cliente.update({
      where: { id },
      data: datos,
      include: {
        _count: {
          select: { ordenes: true },
        },
      },
    });

    emitirEvento(
      "cliente_actualizado",
      "clientes",
      `Se actualizó al cliente "${cliente.nombre}".`
    );

    return Response.json({
      mensaje: "Cliente actualizado correctamente.",
      cliente,
    });
  } catch (error) {
    if (esErrorPrisma(error, "P2025")) {
      return respuestaError("Cliente no encontrado.", 404);
    }
    if (esErrorPrisma(error, "P2002")) {
      return respuestaError("Ya existe otro cliente con ese correo.", 409);
    }
    console.error("Error al actualizar cliente:", error);
    return respuestaError("No se pudo actualizar el cliente.", 500);
  }
}

/** Elimina un cliente (y en cascada sus órdenes) y notifica en tiempo real. */
export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<"/api/clientes/[id]">
) {
  const auth = await requerirUsuarioApi();
  if (auth.respuesta) return auth.respuesta;

  const { id: idTexto } = await ctx.params;
  const id = parsearId(idTexto);
  if (!id) {
    return respuestaError("El identificador del cliente no es válido.");
  }

  try {
    const eliminado = await prisma.cliente.delete({
      where: { id },
    });

    emitirEvento(
      "cliente_eliminado",
      "clientes",
      `Se eliminó al cliente "${eliminado.nombre}" y sus órdenes asociadas.`
    );

    return Response.json({
      mensaje: "Cliente eliminado correctamente.",
      id: eliminado.id,
    });
  } catch (error) {
    if (esErrorPrisma(error, "P2025")) {
      return respuestaError("Cliente no encontrado.", 404);
    }
    console.error("Error al eliminar cliente:", error);
    return respuestaError("No se pudo eliminar el cliente.", 500);
  }
}
