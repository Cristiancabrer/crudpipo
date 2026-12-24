import { Auth0Client } from "@auth0/nextjs-auth0/server";

const PLACEHOLDERS = ["tu-tenant", "tu-client-id", "tu-client-secret", "your-"];

function esValorReal(valor: string | undefined): valor is string {
  if (!valor) return false;
  const limpio = valor.trim();
  if (!limpio) return false;
  return !PLACEHOLDERS.some((prefijo) => limpio.startsWith(prefijo));
}

/** Indica si las credenciales de Auth0 (OAuth0) ya fueron configuradas en el entorno. */
export function estaAuth0Configurado(): boolean {
  const domain = process.env.AUTH0_DOMAIN;
  const clientId = process.env.AUTH0_CLIENT_ID;
  const clientSecret = process.env.AUTH0_CLIENT_SECRET;
  const secret = process.env.AUTH0_SECRET;

  return (
    esValorReal(domain) &&
    !domain.includes("://") &&
    esValorReal(clientId) &&
    esValorReal(clientSecret) &&
    Boolean(secret && secret.trim().length >= 32)
  );
}

const globalParaAuth0 = globalThis as typeof globalThis & {
  __auth0Client?: Auth0Client;
};

/** Devuelve una instancia de Auth0Client cuando las variables están configuradas. */
export function obtenerClienteAuth0(): Auth0Client | null {
  if (!estaAuth0Configurado()) {
    return null;
  }

  if (!globalParaAuth0.__auth0Client) {
    globalParaAuth0.__auth0Client = new Auth0Client({
      domain: process.env.AUTH0_DOMAIN!,
      clientId: process.env.AUTH0_CLIENT_ID!,
      clientSecret: process.env.AUTH0_CLIENT_SECRET!,
      secret: process.env.AUTH0_SECRET!,
      appBaseUrl: process.env.APP_BASE_URL || "http://localhost:3000",
      authorizationParameters: {
        scope: "openid profile email",
      },
      routes: {
        login: "/auth/login",
        callback: "/auth/callback",
        logout: "/auth/logout",
        profile: "/auth/profile",
      },
    });
  }

  return globalParaAuth0.__auth0Client;
}
