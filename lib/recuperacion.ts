import { prisma } from "@/lib/prisma";
import {
  compararHashesHex,
  hashearCodigoRecuperacion,
} from "@/lib/seguridad";

export const MAX_REINTENTOS_CODIGO = 5;
export const MINUTOS_EXPIRACION_CODIGO = 10;
export const MINUTOS_BLOQUEO_REINTENTOS = 15;

export type ResultadoValidacionCodigo =
  | { ok: true; usuarioId: number; registroId: number }
  | {
      ok: false;
      status: number;
      error: string;
      bloqueado?: boolean;
      intentosRestantes?: number;
    };

/** Calcula los minutos restantes de bloqueo redondeados hacia arriba. */
export function minutosRestantesBloqueo(hasta: Date): number {
  return Math.max(1, Math.ceil((hasta.getTime() - Date.now()) / 60_000));
}

/** Verifica si un usuario tiene un bloqueo vigente por exceso de reintentos. */
export async function obtenerBloqueoVigente(
  usuarioId: number
): Promise<Date | null> {
  const ahora = new Date();
  const bloqueado = await prisma.codigoRecuperacion.findFirst({
    where: {
      usuarioId,
      bloqueadoHasta: { gt: ahora },
    },
    orderBy: { bloqueadoHasta: "desc" },
    select: { bloqueadoHasta: true },
  });
  return bloqueado?.bloqueadoHasta ?? null;
}

/** Valida un código de 6 dígitos controlando expiración y reintentos del usuario. */
export async function validarCodigoConReintentos(
  correo: string,
  codigo: string
): Promise<ResultadoValidacionCodigo> {
  const usuario = await prisma.usuario.findUnique({
    where: { correo },
    select: { id: true },
  });

  if (!usuario) {
    return {
      ok: false,
      status: 400,
      error: "Código inválido o expirado.",
    };
  }

  const bloqueo = await obtenerBloqueoVigente(usuario.id);
  if (bloqueo) {
    const mins = minutosRestantesBloqueo(bloqueo);
    return {
      ok: false,
      status: 429,
      error: `Superaste el límite de reintentos. Intenta nuevamente en ${mins} minuto(s).`,
      bloqueado: true,
      intentosRestantes: 0,
    };
  }

  const registro = await prisma.codigoRecuperacion.findFirst({
    where: {
      usuarioId: usuario.id,
      usado: false,
    },
    orderBy: { creadoEn: "desc" },
  });

  if (!registro) {
    return {
      ok: false,
      status: 400,
      error: "No hay un código activo para este correo. Solicita uno nuevo.",
    };
  }

  const ahora = new Date();
  if (registro.expiraEn <= ahora) {
    await prisma.codigoRecuperacion.update({
      where: { id: registro.id },
      data: { usado: true },
    });
    return {
      ok: false,
      status: 400,
      error: "El código de 6 dígitos ha expirado. Solicita uno nuevo.",
    };
  }

  const hashRecibido = hashearCodigoRecuperacion(codigo, usuario.id);
  const coincide = compararHashesHex(hashRecibido, registro.codigoHash);

  if (!coincide) {
    const nuevosIntentos = registro.intentos + 1;
    const restantes = Math.max(0, registro.maxIntentos - nuevosIntentos);

    if (nuevosIntentos >= registro.maxIntentos) {
      const bloqueadoHasta = new Date(
        Date.now() + MINUTOS_BLOQUEO_REINTENTOS * 60_000
      );
      await prisma.codigoRecuperacion.update({
        where: { id: registro.id },
        data: {
          intentos: nuevosIntentos,
          usado: true,
          bloqueadoHasta,
        },
      });
      return {
        ok: false,
        status: 429,
        error: `Código incorrecto. Alcanzaste el límite de ${registro.maxIntentos} reintentos; recuperación bloqueada por ${MINUTOS_BLOQUEO_REINTENTOS} minutos.`,
        bloqueado: true,
        intentosRestantes: 0,
      };
    }

    await prisma.codigoRecuperacion.update({
      where: { id: registro.id },
      data: { intentos: nuevosIntentos },
    });

    return {
      ok: false,
      status: 400,
      error: `Código incorrecto. Te quedan ${restantes} intento(s).`,
      intentosRestantes: restantes,
    };
  }

  return {
    ok: true,
    usuarioId: usuario.id,
    registroId: registro.id,
  };
}
