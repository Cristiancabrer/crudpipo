import { connection } from "next/server";
import { estaAuth0Configurado } from "@/lib/auth0";
import { obtenerUsuarioActual } from "@/lib/sesion";

/** Devuelve el estado de la sesión actual y si Auth0 está configurado. */
export async function GET() {
  await connection();

  const usuario = await obtenerUsuarioActual();
  const auth0Disponible = estaAuth0Configurado();

  if (!usuario) {
    return Response.json(
      {
        autenticado: false,
        usuario: null,
        auth0Disponible,
      },
      { status: 401 }
    );
  }

  return Response.json({
    autenticado: true,
    usuario,
    auth0Disponible,
  });
}
