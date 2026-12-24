import { prisma } from "@/lib/prisma";
import { verificarContrasena } from "@/lib/seguridad";
import { establecerCookieSesion } from "@/lib/sesion";
import { leerJson, respuestaError, validarCorreo } from "@/lib/validacion";

/** Inicia sesión con correo y contraseña y crea cookie HttpOnly. */
export async function POST(request: Request) {
  const cuerpo = await leerJson(request);
  if (!cuerpo) {
    return respuestaError("El cuerpo de la solicitud JSON no es válido.");
  }

  const correo =
    typeof cuerpo.correo === "string" ? cuerpo.correo.trim().toLowerCase() : "";
  const contrasena =
    typeof cuerpo.contrasena === "string" ? cuerpo.contrasena : "";

  if (!correo || !validarCorreo(correo)) {
    return respuestaError("Debes ingresar un correo electrónico válido.");
  }
  if (!contrasena) {
    return respuestaError("Debes ingresar tu contraseña.");
  }

  try {
    const usuario = await prisma.usuario.findUnique({
      where: { correo },
      select: {
        id: true,
        nombre: true,
        correo: true,
        proveedor: true,
        contrasenaHash: true,
      },
    });

    if (!usuario) {
      return respuestaError("Correo o contraseña incorrectos.", 401);
    }

    if (!usuario.contrasenaHash) {
      return respuestaError(
        "Esta cuenta fue creada con Auth0. Usa el botón de Auth0 o restablece una contraseña.",
        401
      );
    }

    if (!verificarContrasena(contrasena, usuario.contrasenaHash)) {
      return respuestaError("Correo o contraseña incorrectos.", 401);
    }

    await establecerCookieSesion(usuario.id);

    return Response.json({
      mensaje: "Inicio de sesión exitoso.",
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        proveedor: usuario.proveedor,
      },
    });
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    return respuestaError("No se pudo iniciar sesión.", 500);
  }
}
