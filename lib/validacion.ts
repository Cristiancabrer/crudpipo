export const ESTADOS_ORDEN = [
  "pendiente",
  "en_proceso",
  "completada",
  "cancelada",
] as const;

export type EstadoOrden = (typeof ESTADOS_ORDEN)[number];

/** Convierte un parámetro de ruta en un entero positivo o devuelve null. */
export function parsearId(valor: string): number | null {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) {
    return null;
  }
  return numero;
}

/** Lee el cuerpo JSON de una petición de forma segura. */
export async function leerJson(
  request: Request
): Promise<Record<string, unknown> | null> {
  try {
    const cuerpo = await request.json();
    if (typeof cuerpo !== "object" || cuerpo === null || Array.isArray(cuerpo)) {
      return null;
    }
    return cuerpo as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Construye una respuesta JSON de error en español. */
export function respuestaError(mensaje: string, status = 400): Response {
  return Response.json({ error: mensaje }, { status });
}

/** Comprueba si un error corresponde a un código conocido de Prisma. */
export function esErrorPrisma(error: unknown, codigo: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === codigo
  );
}

/** Valida un formato básico de correo electrónico. */
export function validarCorreo(correo: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

/** Valida que la contraseña tenga mínimo 8 caracteres, una letra y un número. */
export function validarContrasena(contrasena: string): string | null {
  if (contrasena.length < 8) {
    return "La contraseña debe tener al menos 8 caracteres.";
  }
  if (!/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(contrasena) || !/\d/.test(contrasena)) {
    return "La contraseña debe incluir al menos una letra y un número.";
  }
  return null;
}

/** Valida que el código tenga exactamente 6 dígitos numéricos. */
export function validarCodigo6Digitos(codigo: string): boolean {
  return /^\d{6}$/.test(codigo);
}
