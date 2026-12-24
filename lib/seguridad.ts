import {
  createHmac,
  randomBytes,
  randomInt,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

export interface PayloadSesion {
  uid: number;
  exp: number;
}

function obtenerSecreto(): string {
  const secreto = process.env.SESSION_SECRET || process.env.AUTH0_SECRET;
  if (!secreto || secreto.trim().length < 16) {
    throw new Error(
      "Falta AUTH0_SECRET o SESSION_SECRET en las variables de entorno."
    );
  }
  return secreto;
}

/** Genera un hash seguro con sal aleatoria usando scrypt. */
export function hashearContrasena(contrasena: string): string {
  const sal = randomBytes(16).toString("hex");
  const derivado = scryptSync(contrasena, sal, 64).toString("hex");
  return `${sal}:${derivado}`;
}

/** Verifica una contraseña en texto plano contra el hash almacenado. */
export function verificarContrasena(
  contrasena: string,
  hashAlmacenado: string
): boolean {
  const partes = hashAlmacenado.split(":");
  if (partes.length !== 2) return false;

  const [sal, esperadoHex] = partes;
  if (!sal || !esperadoHex) return false;

  const obtenido = scryptSync(contrasena, sal, 64);
  const esperado = Buffer.from(esperadoHex, "hex");
  if (obtenido.length !== esperado.length) return false;

  return timingSafeEqual(obtenido, esperado);
}

/** Genera un código numérico aleatorio de exactamente 6 dígitos. */
export function generarCodigo6Digitos(): string {
  return String(randomInt(100000, 1000000));
}

/** Calcula el HMAC-SHA256 del código de recuperación ligado al usuario. */
export function hashearCodigoRecuperacion(
  codigo: string,
  usuarioId: number
): string {
  return createHmac("sha256", obtenerSecreto())
    .update(`${usuarioId}:${codigo}`)
    .digest("hex");
}

/** Compara dos cadenas hexadecimales en tiempo constante. */
export function compararHashesHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/** Firma un token de sesión local con HMAC-SHA256. */
export function firmarTokenSesion(payload: PayloadSesion): string {
  const cuerpo = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const firma = createHmac("sha256", obtenerSecreto())
    .update(cuerpo)
    .digest("base64url");
  return `${cuerpo}.${firma}`;
}

/** Verifica la firma y vigencia de un token de sesión local. */
export function verificarTokenSesion(token: string): PayloadSesion | null {
  const partes = token.split(".");
  if (partes.length !== 2) return null;

  const [cuerpo, firmaRecibida] = partes;
  if (!cuerpo || !firmaRecibida) return null;

  const firmaEsperada = createHmac("sha256", obtenerSecreto())
    .update(cuerpo)
    .digest("base64url");

  const bufRecibida = Buffer.from(firmaRecibida, "utf8");
  const bufEsperada = Buffer.from(firmaEsperada, "utf8");
  if (bufRecibida.length !== bufEsperada.length) return null;
  if (!timingSafeEqual(bufRecibida, bufEsperada)) return null;

  try {
    const datos = JSON.parse(
      Buffer.from(cuerpo, "base64url").toString("utf8")
    ) as Partial<PayloadSesion>;

    if (
      typeof datos.uid !== "number" ||
      !Number.isInteger(datos.uid) ||
      typeof datos.exp !== "number" ||
      datos.exp <= Date.now()
    ) {
      return null;
    }

    return { uid: datos.uid, exp: datos.exp };
  } catch {
    return null;
  }
}
