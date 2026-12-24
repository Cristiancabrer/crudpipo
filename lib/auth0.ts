import { Auth0Client } from "@auth0/nextjs-auth0/server";

const PLACEHOLDERS = ["tu-tenant", "tu-client-id", "tu-client-secret", "your-"];

function limpiarValor(valor: string | undefined): string {
  if (!valor) return "";
  return valor.trim().replace(/^["']|["']$/g, "");
}

function normalizarDominio(valor: string | undefined): string {
  return limpiarValor(valor)
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

function normalizarBaseUrl(valor: string | undefined): string {
  const limpio = limpiarValor(valor).replace(/\/+$/, "");
  if (!limpio) return "http://localhost:3000";
  return /^https?:\/\//i.test(limpio) ? limpio : `https://${limpio}`;
}

function esValorReal(valor: string): boolean {
  if (!valor) return false;
  const lower = valor.toLowerCase();
  return !PLACEHOLDERS.some((prefijo) => lower.startsWith(prefijo));
}

export function estaAuth0Configurado(): boolean {
  const domain = normalizarDominio(process.env.AUTH0_DOMAIN);
  const clientId = limpiarValor(process.env.AUTH0_CLIENT_ID);
  const clientSecret = limpiarValor(process.env.AUTH0_CLIENT_SECRET);
  const secret = limpiarValor(process.env.AUTH0_SECRET);

  return (
    esValorReal(domain) &&
    !domain.includes("/") &&
    esValorReal(clientId) &&
    esValorReal(clientSecret) &&
    secret.length >= 32
  );
}

const globalParaAuth0 = globalThis as typeof globalThis & {
  __auth0Client?: Auth0Client;
};

export function obtenerClienteAuth0(): Auth0Client | null {
  if (!estaAuth0Configurado()) {
    console.error("[Auth0] Configuracion incompleta o invalida:", {
      tieneDomain: Boolean(normalizarDominio(process.env.AUTH0_DOMAIN)),
      tieneClientId: Boolean(limpiarValor(process.env.AUTH0_CLIENT_ID)),
      tieneClientSecret: Boolean(limpiarValor(process.env.AUTH0_CLIENT_SECRET)),
      longitudSecret: limpiarValor(process.env.AUTH0_SECRET).length,
      tieneAppBaseUrl: Boolean(limpiarValor(process.env.APP_BASE_URL)),
    });
    return null;
  }

  if (!globalParaAuth0.__auth0Client) {
    const domain = normalizarDominio(process.env.AUTH0_DOMAIN);
    const appBaseUrl = normalizarBaseUrl(
      process.env.APP_BASE_URL || process.env.AUTH0_BASE_URL
    );

    try {
      globalParaAuth0.__auth0Client = new Auth0Client({
        domain,
        clientId: limpiarValor(process.env.AUTH0_CLIENT_ID),
        clientSecret: limpiarValor(process.env.AUTH0_CLIENT_SECRET),
        secret: limpiarValor(process.env.AUTH0_SECRET),
        appBaseUrl,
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
    } catch (error) {
      console.error("[Auth0] Error al instanciar Auth0Client:", error);
      return null;
    }
  }

  return globalParaAuth0.__auth0Client;
}