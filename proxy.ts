import { NextRequest, NextResponse } from "next/server";
import { obtenerClienteAuth0 } from "@/lib/auth0";
import { verificarTokenSesion } from "@/lib/seguridad";

const RUTAS_PUBLICAS_AUTH = new Set(["/acceso", "/registro", "/recuperar"]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const clienteAuth0 = obtenerClienteAuth0();

  // Rutas de Auth0 (/auth/login, /auth/callback, /auth/logout, /auth/profile)
  if (pathname.startsWith("/auth")) {
    if (!clienteAuth0) {
      const destino = new URL("/acceso", request.url);
      destino.searchParams.set("error", "auth0_no_configurado");
      return NextResponse.redirect(destino);
    }
    return await clienteAuth0.middleware(request);
  }

  const respuestaAuth0 = clienteAuth0
    ? await clienteAuth0.middleware(request)
    : NextResponse.next();

  // Las rutas /api/* validan la sesión en cada Route Handler y responden JSON 401
  if (pathname.startsWith("/api/")) {
    return respuestaAuth0;
  }

  const tokenLocal = request.cookies.get("crud_sesion")?.value;
  const tieneSesionLocal = Boolean(
    tokenLocal && verificarTokenSesion(tokenLocal)
  );
  const sesionAuth0 = clienteAuth0
    ? await clienteAuth0.getSession(request).catch(() => null)
    : null;
  const autenticado = tieneSesionLocal || Boolean(sesionAuth0?.user);

  if (RUTAS_PUBLICAS_AUTH.has(pathname)) {
    if (autenticado) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return respuestaAuth0;
  }

  if (!autenticado) {
    const destino = new URL("/acceso", request.url);
    if (pathname !== "/") {
      destino.searchParams.set("volverA", pathname);
    }
    return NextResponse.redirect(destino);
  }

  return respuestaAuth0;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|crud\\.js).*)",
  ],
};
