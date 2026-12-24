"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ModalAlerta } from "@/shared/components/ModalAlerta";
import { iniciarSesionLocal } from "../api/authApi";
import { TarjetaAuth } from "./TarjetaAuth";

/** Formulario de inicio de sesión local y con Auth0. */
export function FormularioAcceso() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorQuery = searchParams.get("error");
  const volverA = searchParams.get("volverA") || "/";

  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [alerta, setAlerta] = useState<{
    titulo: string;
    mensaje: string;
    variante: "info" | "error";
  } | null>(() =>
    errorQuery === "auth0_no_configurado"
      ? {
          titulo: "Auth0 pendiente de configurar",
          mensaje:
            "Auth0 aún no tiene credenciales reales en .env.local. Configura AUTH0_DOMAIN, AUTH0_CLIENT_ID y AUTH0_CLIENT_SECRET o ingresa con tu correo.",
          variante: "info",
        }
      : null
  );

  async function manejarInicioSesion(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);

    try {
      await iniciarSesionLocal({ correo, contrasena });

      if (volverA === "/crud.html") {
        window.location.assign("/crud.html");
      } else {
        router.push(volverA.startsWith("/") ? volverA : "/");
        router.refresh();
      }
    } catch (err) {
      setAlerta({
        titulo: "No se pudo iniciar sesión",
        mensaje:
          err instanceof Error ? err.message : "Ocurrió un error inesperado.",
        variante: "error",
      });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <TarjetaAuth
      titulo="Iniciar sesión"
      subtitulo="Accede para gestionar clientes y órdenes"
      pie={
        <>
          ¿No tienes cuenta?{" "}
          <Link
            href="/registro"
            className="font-medium text-slate-900 hover:underline"
          >
            Regístrate
          </Link>
        </>
      }
    >
      <form onSubmit={manejarInicioSesion} className="space-y-4">
        <div>
          <label
            htmlFor="login-correo"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Correo electrónico
          </label>
          <input
            id="login-correo"
            type="email"
            required
            autoComplete="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="tu@correo.com"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-contrasena"
              className="text-xs font-medium text-slate-600"
            >
              Contraseña
            </label>
            <Link
              href="/recuperar"
              className="text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <input
            id="login-contrasena"
            type="password"
            required
            autoComplete="current-password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {enviando ? "Ingresando..." : "Iniciar sesión"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs text-slate-400">o</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <a
        href={`/auth/login?returnTo=${encodeURIComponent(volverA.startsWith("/") ? volverA : "/")}`}
        className="flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
      >
        Continuar con Auth0
      </a>

      <ModalAlerta
        abierto={alerta !== null}
        titulo={alerta?.titulo}
        mensaje={alerta?.mensaje ?? ""}
        variante={alerta?.variante ?? "info"}
        alCerrar={() => setAlerta(null)}
      />
    </TarjetaAuth>
  );
}
