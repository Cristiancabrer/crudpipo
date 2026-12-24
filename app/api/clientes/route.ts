import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { emitirEvento } from "@/lib/eventos";
import { requerirUsuarioApi } from "@/lib/sesion";
import {
  esErrorPrisma,
  leerJson,
  respuestaError,
  validarCorreo,
} from "@/lib/validacion";

/** Lista todos los clientes ordenados del más reciente al más antiguo. */
export async function GET() {
  await connection();
  const auth = await requerirUsuarioApi();
  if (auth.respuesta) return auth.respuesta;

  try {
    const clientes = await prisma.cliente.findMany({
      orderBy: { id: "desc" },
      include: {
        _count: {
          select: { ordenes: true },
        },
      },
    });
    return Response.json({ clientes });
  } catch (error) {
    console.error("Error al listar clientes:", error);
    return respuestaError("No se pudieron obtener los clientes.", 500);
  }
}

/** Crea un nuevo cliente y notifica en tiempo real. */
export async function POST(request: Request) {
  const auth = await requerirUsuarioApi();
  if (auth.respuesta) return auth.respuesta;

  const cuerpo = await leerJson(request);
  if (!cuerpo) {
    return respuestaError("El cuerpo de la solicitud JSON no es válido.");
  }

  const nombre = typeof cuerpo.nombre === "string" ? cuerpo.nombre.trim() : "";
  const correo =
    typeof cuerpo.correo === "string" ? cuerpo.correo.trim().toLowerCase() : "";
  const telefono =
    typeof cuerpo.telefono === "string" && cuerpo.telefono.trim() !== ""
      ? cuerpo.telefono.trim()
      : null;

  if (!nombre) {
    return respuestaError("El nombre del cliente es obligatorio.");
  }
  if (!correo || !validarCorreo(correo)) {
    return respuestaError("Debes ingresar un correo electrónico válido.");
  }

  try {
    const cliente = await prisma.cliente.create({
      data: { nombre, correo, telefono },
      include: {
        _count: {
          select: { ordenes: true },
        },
      },
    });

    emitirEvento(
      "cliente_creado",
      "clientes",
      `Se registró al cliente "${cliente.nombre}".`
    );

    return Response.json(
      { mensaje: "Cliente creado correctamente.", cliente },
      { status: 201 }
    );
  } catch (error) {
    if (esErrorPrisma(error, "P2002")) {
      return respuestaError("Ya existe un cliente registrado con ese correo.", 409);
    }
    console.error("Error al crear cliente:", error);
    return respuestaError("No se pudo crear el cliente.", 500);
  }
}
