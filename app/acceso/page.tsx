import { Suspense } from "react";
import { FormularioAcceso } from "@/features/autenticacion/components/FormularioAcceso";

export default function PaginaAcceso() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-screen max-w-md items-center justify-center px-6 text-sm text-slate-500">
          Cargando...
        </main>
      }
    >
      <FormularioAcceso />
    </Suspense>
  );
}
