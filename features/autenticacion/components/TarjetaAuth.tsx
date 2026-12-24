import type { ReactNode } from "react";

interface TarjetaAuthProps {
  titulo: string;
  subtitulo: string;
  children: ReactNode;
  pie?: ReactNode;
}

/** Contenedor minimalista compartido para las pantallas de autenticación. */
export function TarjetaAuth({
  titulo,
  subtitulo,
  children,
  pie,
}: TarjetaAuthProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12 text-slate-900">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            {titulo}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{subtitulo}</p>
        </div>

        {children}

        {pie && (
          <div className="mt-5 text-center text-xs text-slate-500">{pie}</div>
        )}
      </div>
    </main>
  );
}
