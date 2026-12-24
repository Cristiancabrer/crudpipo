import { connection } from "next/server";
import { suscribirEventos, type EventoTiempoReal } from "@/lib/eventos";
import { requerirUsuarioApi } from "@/lib/sesion";

/** Transmite eventos de cambios en tiempo real mediante Server-Sent Events (SSE). */
export async function GET(request: Request) {
  await connection();
  const auth = await requerirUsuarioApi();
  if (auth.respuesta) return auth.respuesta;

  const codificador = new TextEncoder();
  let cancelarSuscripcion: (() => void) | undefined;
  let intervaloLatido: ReturnType<typeof setInterval> | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const enviar = (nombreEvento: string, datos: unknown) => {
        const carga = `event: ${nombreEvento}\ndata: ${JSON.stringify(datos)}\n\n`;
        controller.enqueue(codificador.encode(carga));
      };

      enviar("conectado", {
        mensaje: "Conectado al canal en tiempo real.",
        marcaTiempo: new Date().toISOString(),
      });

      cancelarSuscripcion = suscribirEventos((evento: EventoTiempoReal) => {
        enviar("actualizacion", evento);
      });

      intervaloLatido = setInterval(() => {
        try {
          controller.enqueue(codificador.encode(": latido\n\n"));
        } catch {
          // El stream ya fue cerrado.
        }
      }, 20000);

      request.signal.addEventListener("abort", () => {
        if (intervaloLatido) clearInterval(intervaloLatido);
        cancelarSuscripcion?.();
        try {
          controller.close();
        } catch {
          // Ignora si el controlador ya estaba cerrado.
        }
      });
    },
    cancel() {
      if (intervaloLatido) clearInterval(intervaloLatido);
      cancelarSuscripcion?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
