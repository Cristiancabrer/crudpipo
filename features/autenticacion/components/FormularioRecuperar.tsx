"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ErrorSolicitudApi } from "@/shared/api/clienteHttp";
import { ModalAlerta } from "@/shared/components/ModalAlerta";
import {
  restablecerContrasenaConCodigo,
  solicitarCodigoRecuperacion,
  verificarCodigoRecuperacion,
} from "../api/authApi";
import { TarjetaAuth } from "./TarjetaAuth";

/** Flujo de recuperación de contraseña en 3 pasos con código de 6 dígitos y control de reintentos. */
export function FormularioRecuperar() {
  const router = useRouter();
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nuevaContrasena, setNuevaContrasena] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [codigoDesarrollo, setCodigoDesarrollo] = useState<string | null>(null);
  const [intentosRestantes, setIntentosRestantes] = useState<number | null>(
    null
  );
  const [bloqueado, setBloqueado] = useState(false);
  const [alertaError, setAlertaError] = useState<string | null>(null);

  async function manejarSolicitarCodigo(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setAviso(null);
    setCodigoDesarrollo(null);
    setBloqueado(false);

    try {
      const datos = await solicitarCodigoRecuperacion(correo);
      setAviso(datos.mensaje);
      if (datos.codigoDesarrollo) {
        setCodigoDesarrollo(datos.codigoDesarrollo);
      }
      setIntentosRestantes(datos.maxIntentos ?? 5);
      setPaso(2);
    } catch (err) {
      if (err instanceof ErrorSolicitudApi && err.status === 429) {
        setBloqueado(true);
      }
      setAlertaError(
        err instanceof Error ? err.message : "No se pudo enviar el código."
      );
    } finally {
      setEnviando(false);
    }
  }

  async function manejarVerificarCodigo(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setAviso(null);

    try {
      const datos = await verificarCodigoRecuperacion({ correo, codigo });
      setAviso(datos.mensaje);
      setPaso(3);
    } catch (err) {
      if (err instanceof ErrorSolicitudApi) {
        if (typeof err.datos.intentosRestantes === "number") {
          setIntentosRestantes(err.datos.intentosRestantes);
        }
        if (err.datos.bloqueado === true || err.status === 429) {
          setBloqueado(true);
        }
      }
      setAlertaError(err instanceof Error ? err.message : "Código inválido.");
    } finally {
      setEnviando(false);
    }
  }

  async function manejarRestablecer(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);

    try {
      await restablecerContrasenaConCodigo({
        correo,
        codigo,
        nuevaContrasena,
        confirmacion,
      });

      router.push("/");
      router.refresh();
    } catch (err) {
      if (err instanceof ErrorSolicitudApi) {
        if (typeof err.datos.intentosRestantes === "number") {
          setIntentosRestantes(err.datos.intentosRestantes);
        }
        if (err.datos.bloqueado === true || err.status === 429) {
          setBloqueado(true);
        }
      }
      setAlertaError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar la contraseña."
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <TarjetaAuth
      titulo="Recuperar contraseña"
      subtitulo={
        paso === 1
          ? "Paso 1 de 3 · Solicita tu código de 6 dígitos"
          : paso === 2
            ? "Paso 2 de 3 · Valida el código recibido"
            : "Paso 3 de 3 · Define tu nueva contraseña"
      }
      pie={
        <Link
          href="/acceso"
          className="font-medium text-slate-900 hover:underline"
        >
          Volver al inicio de sesión
        </Link>
      }
    >
      {aviso && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
          {aviso}
        </div>
      )}

      {codigoDesarrollo && paso === 2 && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          Código de prueba (sin SMTP):{" "}
          <span className="font-mono text-sm font-semibold tracking-widest">
            {codigoDesarrollo}
          </span>
        </div>
      )}

      {paso === 1 && (
        <form onSubmit={manejarSolicitarCodigo} className="space-y-4">
          <div>
            <label
              htmlFor="rec-correo"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Correo electrónico
            </label>
            <input
              id="rec-correo"
              type="email"
              required
              autoComplete="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {enviando ? "Enviando código..." : "Enviar código de 6 dígitos"}
          </button>
        </form>
      )}

      {paso === 2 && (
        <form onSubmit={manejarVerificarCodigo} className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="rec-codigo"
                className="text-xs font-medium text-slate-600"
              >
                Código de 6 dígitos
              </label>
              {intentosRestantes !== null && (
                <span className="text-xs text-slate-500">
                  Reintentos disponibles: {intentosRestantes}
                </span>
              )}
            </div>
            <input
              id="rec-codigo"
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              disabled={bloqueado}
              value={codigo}
              onChange={(e) =>
                setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-center font-mono text-lg tracking-[0.4em] text-slate-900 placeholder:text-slate-300 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none disabled:bg-slate-100"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={enviando || bloqueado || codigo.length !== 6}
              className="flex-1 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {enviando ? "Verificando..." : "Verificar código"}
            </button>
            <button
              type="button"
              onClick={() => {
                setPaso(1);
                setCodigo("");
                setAviso(null);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Volver
            </button>
          </div>
        </form>
      )}

      {paso === 3 && (
        <form onSubmit={manejarRestablecer} className="space-y-4">
          <div>
            <label
              htmlFor="rec-nueva"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Nueva contraseña (mínimo 8 caracteres, letras y números)
            </label>
            <input
              id="rec-nueva"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={nuevaContrasena}
              onChange={(e) => setNuevaContrasena(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="rec-confirmacion"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Confirmar contraseña
            </label>
            <input
              id="rec-confirmacion"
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
            {enviando ? "Actualizando..." : "Guardar nueva contraseña"}
          </button>
        </form>
      )}

      <ModalAlerta
        abierto={alertaError !== null}
        titulo={bloqueado ? "Recuperación bloqueada" : "Error de verificación"}
        mensaje={alertaError ?? ""}
        variante="error"
        alCerrar={() => setAlertaError(null)}
      />
    </TarjetaAuth>
  );
}
