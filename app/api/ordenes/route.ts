import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitirEvento } from "@/lib/eventos";
import { requerirUsuarioApi } from "@/lib/sesion";
import {
  ESTADOS_ORDEN,
  esErrorPrisma,
  leerJson,
  respuestaError,
  type EstadoOrden,
} from "@/lib/validacion";

/** Lista todas las órdenes con los datos básicos de su cliente. */
export async function GET() {
  await connection();
  const auth = await requerirUsuarioApi();
  if (auth.respuesta) return auth.respuesta;

  try {
    const ordenes = await prisma.orden.findMany({
      orderBy: { id: "desc" },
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
    return Response.json({ ordenes });
  } catch (error) {
    console.error("Error al listar órdenes:", error);
    return respuestaError("No se pudieron obtener las órdenes.", 500);
  }
}

/** Crea una nueva orden asociada a un cliente y notifica en tiempo real. */
export async function POST(request: Request) {
  const auth = await requerirUsuarioApi();
  if (auth.respuesta) return auth.respuesta;

  const cuerpo = await leerJson(request);
  if (!cuerpo) {
    return respuestaError("El cuerpo de la solicitud JSON no es válido.");
  }

  const clienteId = Number(cuerpo.clienteId);
  const descripcion =
    typeof cuerpo.descripcion === "string" ? cuerpo.descripcion.trim() : "";
  const totalNumero = Number(cuerpo.total);
  const estado =
    typeof cuerpo.estado === "string" && cuerpo.estado.trim() !== ""
      ? cuerpo.estado.trim()
      : "pendiente";

  if (!Number.isInteger(clienteId) || clienteId <= 0) {
    return respuestaError("Debes seleccionar un cliente válido.");
  }
  if (!descripcion) {
    return respuestaError("La descripción de la orden es obligatoria.");
  }
  if (!Number.isFinite(totalNumero) || totalNumero <= 0) {
    return respuestaError("El total debe ser un número mayor que cero.");
  }
  if (!ESTADOS_ORDEN.includes(estado as EstadoOrden)) {
    return respuestaError(
      `Estado inválido. Valores permitidos: ${ESTADOS_ORDEN.join(", ")}.`
    );
  }

  try {
    const clienteExiste = await prisma.cliente.findUnique({
      where: { id: clienteId },
      select: { id: true, nombre: true },
    });

    if (!clienteExiste) {
      return respuestaError("El cliente seleccionado no existe.", 404);
    }

    const orden = await prisma.orden.create({
      data: {
        clienteId,
        descripcion,
        total: totalNumero.toFixed(2),
        estado,
      },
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
      "orden_creada",
      "ordenes",
      `Se creó la orden #${orden.id} para "${clienteExiste.nombre}".`
    );

    return Response.json(
      { mensaje: "Orden creada correctamente.", orden },
      { status: 201 }
    );
  } catch (error) {
    if (esErrorPrisma(error, "P2003")) {
      return respuestaError("El cliente seleccionado no existe.", 404);
    }
    console.error("Error al crear orden:", error);
    return respuestaError("No se pudo crear la orden.", 500);
  }
}
