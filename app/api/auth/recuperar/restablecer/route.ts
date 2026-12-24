import { prisma } from "@/lib/prisma";
import { validarCodigoConReintentos } from "@/lib/recuperacion";
import { hashearContrasena } from "@/lib/seguridad";
import { establecerCookieSesion } from "@/lib/sesion";
import {
  leerJson,
  respuestaError,
  validarCodigo6Digitos,
  validarContrasena,
  validarCorreo,
} from "@/lib/validacion";

/** Verifica el código de 6 dígitos con control de reintentos y cambia la contraseña. */
export async function POST(request: Request) {
  const cuerpo = await leerJson(request);
  if (!cuerpo) {
    return respuestaError("El cuerpo de la solicitud JSON no es válido.");
  }

  const correo =
    typeof cuerpo.correo === "string" ? cuerpo.correo.trim().toLowerCase() : "";
  const codigo = typeof cuerpo.codigo === "string" ? cuerpo.codigo.trim() : "";
  const nuevaContrasena =
    typeof cuerpo.nuevaContrasena === "string" ? cuerpo.nuevaContrasena : "";
  const confirmacion =
    typeof cuerpo.confirmacion === "string" ? cuerpo.confirmacion : "";

  if (!correo || !validarCorreo(correo)) {
    return respuestaError("Debes ingresar un correo electrónico válido.");
  }
  if (!validarCodigo6Digitos(codigo)) {
    return respuestaError("El código debe tener exactamente 6 dígitos.");
  }

  const errorContrasena = validarContrasena(nuevaContrasena);
  if (errorContrasena) {
    return respuestaError(errorContrasena);
  }
  if (nuevaContrasena !== confirmacion) {
    return respuestaError("Las contraseñas no coinciden.");
  }

  try {
    const validacion = await validarCodigoConReintentos(correo, codigo);
    if (!validacion.ok) {
      return Response.json(
        {
          error: validacion.error,
          bloqueado: Boolean(validacion.bloqueado),
          ...(validacion.intentosRestantes !== undefined
            ? { intentosRestantes: validacion.intentosRestantes }
            : {}),
        },
        { status: validacion.status }
      );
    }

    await prisma.$transaction([
      prisma.codigoRecuperacion.update({
        where: { id: validacion.registroId },
        data: { usado: true },
      }),
      prisma.usuario.update({
        where: { id: validacion.usuarioId },
        data: {
          contrasenaHash: hashearContrasena(nuevaContrasena),
        },
      }),
    ]);

    await establecerCookieSesion(validacion.usuarioId);

    return Response.json({
      mensaje: "Contraseña actualizada e inicio de sesión completado.",
    });
  } catch (error) {
    console.error("Error al restablecer contraseña:", error);
    return respuestaError("No se pudo actualizar la contraseña.", 500);
  }
}
