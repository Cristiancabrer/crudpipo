import { prisma } from "@/lib/prisma";
import { enviarCodigoRecuperacion } from "@/lib/correo";
import {
  MAX_REINTENTOS_CODIGO,
  MINUTOS_EXPIRACION_CODIGO,
  minutosRestantesBloqueo,
  obtenerBloqueoVigente,
} from "@/lib/recuperacion";
import {
  generarCodigo6Digitos,
  hashearCodigoRecuperacion,
} from "@/lib/seguridad";
import { leerJson, respuestaError, validarCorreo } from "@/lib/validacion";

/** Genera y envía un código de 6 dígitos para recuperar la contraseña. */
export async function POST(request: Request) {
  const cuerpo = await leerJson(request);
  if (!cuerpo) {
    return respuestaError("El cuerpo de la solicitud JSON no es válido.");
  }

  const correo =
    typeof cuerpo.correo === "string" ? cuerpo.correo.trim().toLowerCase() : "";

  if (!correo || !validarCorreo(correo)) {
    return respuestaError("Debes ingresar un correo electrónico válido.");
  }

  try {
    const usuario = await prisma.usuario.findUnique({
      where: { correo },
      select: { id: true, nombre: true, correo: true },
    });

    if (!usuario) {
      return Response.json({
        mensaje:
          "Si el correo está registrado, recibirás un código de 6 dígitos en los próximos instantes.",
      });
    }

    const bloqueo = await obtenerBloqueoVigente(usuario.id);
    if (bloqueo) {
      const mins = minutosRestantesBloqueo(bloqueo);
      return respuestaError(
        `Superaste el límite de reintentos. Intenta nuevamente en ${mins} minuto(s).`,
        429
      );
    }

    const codigo = generarCodigo6Digitos();
    const codigoHash = hashearCodigoRecuperacion(codigo, usuario.id);
    const expiraEn = new Date(
      Date.now() + MINUTOS_EXPIRACION_CODIGO * 60_000
    );

    await prisma.$transaction([
      prisma.codigoRecuperacion.updateMany({
        where: { usuarioId: usuario.id, usado: false },
        data: { usado: true },
      }),
      prisma.codigoRecuperacion.create({
        data: {
          usuarioId: usuario.id,
          codigoHash,
          intentos: 0,
          maxIntentos: MAX_REINTENTOS_CODIGO,
          expiraEn,
        },
      }),
    ]);

    const resultadoEnvio = await enviarCodigoRecuperacion(
      usuario.correo,
      usuario.nombre,
      codigo
    );

    return Response.json({
      mensaje: resultadoEnvio.enviadoPorCorreo
        ? "Enviamos un código de 6 dígitos a tu correo electrónico."
        : "Código generado (modo desarrollo sin SMTP: revisa la consola del servidor).",
      maxIntentos: MAX_REINTENTOS_CODIGO,
      ...(resultadoEnvio.codigoDesarrollo
        ? { codigoDesarrollo: resultadoEnvio.codigoDesarrollo }
        : {}),
    });
  } catch (error) {
    console.error("Error al solicitar código de recuperación:", error);
    return respuestaError(
      "No se pudo generar el código de recuperación.",
      500
    );
  }
}
