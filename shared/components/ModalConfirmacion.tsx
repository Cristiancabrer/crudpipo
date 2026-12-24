"use client";

import { ModalBase } from "./ModalBase";

interface ModalConfirmacionProps {
  abierto: boolean;
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  variante?: "neutro" | "peligro";
  cargando?: boolean;
  alConfirmar: () => void | Promise<void>;
  alCancelar: () => void;
}

/** Modal reutilizable de confirmación para acciones sensibles o destructivas. */
export function ModalConfirmacion({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  variante = "neutro",
  cargando = false,
  alConfirmar,
  alCancelar,
}: ModalConfirmacionProps) {
  const claseConfirmar =
    variante === "peligro"
      ? "bg-red-600 text-white hover:bg-red-700"
      : "bg-slate-900 text-white hover:bg-slate-800";

  return (
    <ModalBase
      abierto={abierto}
      titulo={titulo}
      alCerrar={() => {
        if (!cargando) alCancelar();
      }}
      cerrarAlClickFuera={!cargando}
      pie={
        <>
          <button
            type="button"
            disabled={cargando}
            onClick={alCancelar}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {textoCancelar}
          </button>
          <button
            type="button"
            disabled={cargando}
            onClick={alConfirmar}
            className={`rounded-lg px-4 py-2 text-xs font-medium transition disabled:opacity-50 ${claseConfirmar}`}
          >
            {cargando ? "Procesando..." : textoConfirmar}
          </button>
        </>
      }
    >
      <p className="leading-relaxed text-slate-600">{mensaje}</p>
    </ModalBase>
  );
}
