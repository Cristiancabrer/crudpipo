"use client";

import { ModalBase } from "./ModalBase";

export type VarianteAlerta = "info" | "exito" | "error";

interface ModalAlertaProps {
  abierto: boolean;
  titulo?: string;
  mensaje: string;
  variante?: VarianteAlerta;
  textoBoton?: string;
  alCerrar: () => void;
}

const ESTILOS_VARIANTE: Record<VarianteAlerta, string> = {
  info: "border-slate-200 bg-slate-50 text-slate-700",
  exito: "border-emerald-200 bg-emerald-50 text-emerald-800",
  error: "border-red-200 bg-red-50 text-red-800",
};

const TITULO_DEFECTO: Record<VarianteAlerta, string> = {
  info: "Aviso",
  exito: "Operación completada",
  error: "Ocurrió un problema",
};

/** Modal reutilizable para mostrar alertas informativas, de éxito o de error. */
export function ModalAlerta({
  abierto,
  titulo,
  mensaje,
  variante = "info",
  textoBoton = "Entendido",
  alCerrar,
}: ModalAlertaProps) {
  return (
    <ModalBase
      abierto={abierto}
      titulo={titulo ?? TITULO_DEFECTO[variante]}
      alCerrar={alCerrar}
      pie={
        <button
          type="button"
          onClick={alCerrar}
          className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
        >
          {textoBoton}
        </button>
      }
    >
      <div
        className={`rounded-lg border px-3.5 py-2.5 text-sm ${ESTILOS_VARIANTE[variante]}`}
      >
        {mensaje}
      </div>
    </ModalBase>
  );
}
