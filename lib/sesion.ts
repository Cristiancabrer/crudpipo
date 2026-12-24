import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { obtenerClienteAuth0 } from "@/lib/auth0";
import { firmarTokenSesion, verificarTokenSesion } from "@/lib/seguridad";

export const NOMBRE_COOKIE_SESION = "crud_sesion";
const DURACION_SESION_SEGUNDOS = 60 * 60 * 24 * 7;

export interface UsuarioSesion {
  id: number;
  nombre: string;
  correo: string;
  proveedor: string;
}

/** Crea la cookie HttpOnly de sesión local para un usuario autenticado. */
export async function establecerCookieSesion(usuarioId: number): Promise<void> {
  const exp = Date.now() + DURACION_SESION_SEGUNDOS * 1000;
  const token = firmarTokenSesion({ uid: usuarioId, exp });
  const almacenCookies = await cookies();

  almacenCookies.set(NOMBRE_COOKIE_SESION, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: DURACION_SESION_SEGUNDOS,
  });
}

/** Elimina la cookie HttpOnly de sesión local. */
export async function limpiarCookieSesion(): Promise<void> {
  const almacenCookies = await cookies();
  almacenCookies.delete(NOMBRE_COOKIE_SESION);
}

/** Obtiene el usuario autenticado actual (sesión local o Auth0 sincronizada). */
export async function obtenerUsuarioActual(): Promise<UsuarioSesion | null> {
  const almacenCookies = await cookies();
  const tokenLocal = almacenCookies.get(NOMBRE_COOKIE_SESION)?.value;

  if (tokenLocal) {
    const payload = verificarTokenSesion(tokenLocal);
    if (payload) {
      const usuarioLocal = await prisma.usuario.findUnique({
        where: { id: payload.uid },
        select: {
          id: true,
          nombre: true,
          correo: true,
          proveedor: true,
        },
      });
      if (usuarioLocal) {
        return usuarioLocal;
      }
    }
  }

  const clienteAuth0 = obtenerClienteAuth0();
  if (!clienteAuth0) {
    return null;
  }

  try {
    const sesionAuth0 = await clienteAuth0.getSession();
    const userAuth0 = sesionAuth0?.user;
    if (!userAuth0?.sub) {
      return null;
    }

    const correo =
      typeof userAuth0.email === "string" && userAuth0.email.trim() !== ""
        ? userAuth0.email.trim().toLowerCase()
        : `${userAuth0.sub}@auth0.local`;
    const nombre =
      typeof userAuth0.name === "string" && userAuth0.name.trim() !== ""
        ? userAuth0.name.trim()
        : correo.split("@")[0];

    const existente = await prisma.usuario.findFirst({
      where: {
        OR: [{ auth0Sub: userAuth0.sub }, { correo }],
      },
      select: {
        id: true,
        nombre: true,
        correo: true,
        proveedor: true,
        auth0Sub: true,
      },
    });

    if (existente) {
      if (!existente.auth0Sub) {
        await prisma.usuario.update({
          where: { id: existente.id },
          data: { auth0Sub: userAuth0.sub },
        });
      }
      return {
        id: existente.id,
        nombre: existente.nombre,
        correo: existente.correo,
        proveedor: existente.proveedor,
      };
    }

    const creado = await prisma.usuario.create({
      data: {
        nombre,
        correo,
        auth0Sub: userAuth0.sub,
        proveedor: "auth0",
      },
      select: {
        id: true,
        nombre: true,
        correo: true,
        proveedor: true,
      },
    });

    return creado;
  } catch {
    return null;
  }
}

/** Valida que exista sesión activa en rutas API protegidas. */
export async function requerirUsuarioApi(): Promise<
  | { usuario: UsuarioSesion; respuesta?: never }
  | { usuario?: never; respuesta: Response }
> {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) {
    return {
      respuesta: Response.json(
        { error: "No autorizado. Inicia sesión para continuar." },
        { status: 401 }
      ),
    };
  }
  return { usuario };
}
