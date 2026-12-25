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

function obtenerAppBaseUrl(): string {
  const explicita = limpiarValor(
    process.env.APP_BASE_URL || process.env.AUTH0_BASE_URL
  ).replace(/\/+$/, "");

  if (explicita) {
    return /^https?:\/\//i.test(explicita) ? explicita : `https://${explicita}`;
  }

  const vercelUrl = limpiarValor(process.env.VERCEL_URL).replace(/\/+$/, "");
  if (vercelUrl) {
    return `https://${vercelUrl}`;
  }

  return "http://localhost:3000";
}

function esValorReal(valor: string): boolean {
  if (!valor) return false;
  const lower = valor.toLowerCase();
  return !PLACEHOLDERS.some((prefijo) => lower.startsWith(prefijo));
}

export function estaAuth0Configurado(): boolean {
  const domain = normalizarDominio(
    process.env.AUTH0_DOMAIN || process.env.AUTH0_ISSUER_BASE_URL
  );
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
  const domain = normalizarDominio(
    process.env.AUTH0_DOMAIN || process.env.AUTH0_ISSUER_BASE_URL
  );
  const clientId = limpiarValor(process.env.AUTH0_CLIENT_ID);
  const clientSecret = limpiarValor(process.env.AUTH0_CLIENT_SECRET);
  const secret = limpiarValor(process.env.AUTH0_SECRET);
  const appBaseUrl = obtenerAppBaseUrl();

  if (!estaAuth0Configurado()) {
    console.error("[Auth0] Configuracion incompleta o invalida:", {
      tieneDomain: Boolean(domain),
      tieneClientId: Boolean(clientId),
      tieneClientSecret: Boolean(clientSecret),
      longitudSecret: secret.length,
      appBaseUrl,
    });
    return null;
  }

  if (!globalParaAuth0.__auth0Client) {
    try {
      globalParaAuth0.__auth0Client = new Auth0Client({
        domain,
        clientId,
        clientSecret,
        secret,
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