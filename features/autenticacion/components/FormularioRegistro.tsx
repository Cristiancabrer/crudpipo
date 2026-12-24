"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ModalAlerta } from "@/shared/components/ModalAlerta";
import { registrarUsuarioLocal } from "../api/authApi";
import { TarjetaAuth } from "./TarjetaAuth";

/** Formulario de registro de usuario local y con Auth0. */
export function FormularioRegistro() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorAlerta, setErrorAlerta] = useState<string | null>(null);

  async function manejarRegistro(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);

    try {
      await registrarUsuarioLocal({
        nombre,
        correo,
        contrasena,
        confirmacion,
      });

      router.push("/");
      router.refresh();
    } catch (err) {
      setErrorAlerta(
        err instanceof Error ? err.message : "Ocurrió un error inesperado."
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <TarjetaAuth
      titulo="Crear cuenta"
      subtitulo="Regístrate para acceder al panel"
      pie={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link
            href="/acceso"
            className="font-medium text-slate-900 hover:underline"
          >
            Inicia sesión
          </Link>
        </>
      }
    >
      <form onSubmit={manejarRegistro} className="space-y-4">
        <div>
          <label
            htmlFor="registro-nombre"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Nombre completo
          </label>
          <input
            id="registro-nombre"
            type="text"
            required
            autoComplete="name"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Ana García"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="registro-correo"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Correo electrónico
          </label>
          <input
            id="registro-correo"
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
          <label
            htmlFor="registro-contrasena"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Contraseña (mínimo 8 caracteres, letras y números)
          </label>
          <input
            id="registro-contrasena"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="registro-confirmacion"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Confirmar contraseña
          </label>
          <input
            id="registro-confirmacion"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={confirmacion}
            onChange={(e) => setConfirmacion(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {enviando ? "Creando cuenta..." : "Crear cuenta"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs text-slate-400">o</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <a
        href="/auth/login?screen_hint=signup"
        className="flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
      >
        Registrarse con Auth0
      </a>

      <ModalAlerta
        abierto={errorAlerta !== null}
        titulo="No se pudo completar el registro"
        mensaje={errorAlerta ?? ""}
        variante="error"
        alCerrar={() => setErrorAlerta(null)}
      />
    </TarjetaAuth>
  );
}
