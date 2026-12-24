import { estaAuth0Configurado } from "@/lib/auth0";
import { limpiarCookieSesion } from "@/lib/sesion";

/** Cierra la sesión local e indica si debe cerrarse también en Auth0. */
export async function POST() {
  await limpiarCookieSesion();
  return Response.json({
    mensaje: "Sesión cerrada correctamente.",
    auth0LogoutUrl: estaAuth0Configurado() ? "/auth/logout" : null,
  });
}
