import { prisma } from "@/lib/prisma";
import { hashearContrasena } from "@/lib/seguridad";
import { establecerCookieSesion } from "@/lib/sesion";
import {
  esErrorPrisma,
  leerJson,
  respuestaError,
  validarContrasena,
  validarCorreo,
} from "@/lib/validacion";

/** Registra un nuevo usuario en PostgreSQL e inicia su sesión. */
export async function POST(request: Request) {
  const cuerpo = await leerJson(request);
  if (!cuerpo) {
    return respuestaError("El cuerpo de la solicitud JSON no es válido.");
  }

  const nombre = typeof cuerpo.nombre === "string" ? cuerpo.nombre.trim() : "";
  const correo =
    typeof cuerpo.correo === "string" ? cuerpo.correo.trim().toLowerCase() : "";
  const contrasena =
    typeof cuerpo.contrasena === "string" ? cuerpo.contrasena : "";
  const confirmacion =
    typeof cuerpo.confirmacion === "string" ? cuerpo.confirmacion : "";

  if (!nombre) {
    return respuestaError("El nombre es obligatorio.");
  }
  if (!correo || !validarCorreo(correo)) {
    return respuestaError("Debes ingresar un correo electrónico válido.");
  }

  const errorContrasena = validarContrasena(contrasena);
  if (errorContrasena) {
    return respuestaError(errorContrasena);
  }
  if (contrasena !== confirmacion) {
    return respuestaError("Las contraseñas no coinciden.");
  }

  try {
    const usuario = await prisma.usuario.create({
      data: {
        nombre,
        correo,
        contrasenaHash: hashearContrasena(contrasena),
        proveedor: "local",
      },
      select: {
        id: true,
        nombre: true,
        correo: true,
        proveedor: true,
      },
    });

    await establecerCookieSesion(usuario.id);

    return Response.json(
      { mensaje: "Cuenta creada e inicio de sesión exitoso.", usuario },
      { status: 201 }
    );
  } catch (error) {
    if (esErrorPrisma(error, "P2002")) {
      return respuestaError(
        "Ya existe una cuenta registrada con ese correo.",
        409
      );
    }
    console.error("Error al registrar usuario:", error);
    return respuestaError("No se pudo completar el registro.", 500);
  }
}
