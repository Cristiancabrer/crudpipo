export type TipoEvento =
  | "cliente_creado"
  | "cliente_actualizado"
  | "cliente_eliminado"
  | "orden_creada"
  | "orden_actualizada"
  | "orden_eliminada";

export interface EventoTiempoReal {
  id: string;
  tipo: TipoEvento;
  recurso: "clientes" | "ordenes";
  mensaje: string;
  marcaTiempo: string;
}

type Suscriptor = (evento: EventoTiempoReal) => void;

const globalParaEventos = globalThis as typeof globalThis & {
  __suscriptoresEventosCrud?: Set<Suscriptor>;
};

function obtenerSuscriptores(): Set<Suscriptor> {
  if (!globalParaEventos.__suscriptoresEventosCrud) {
    globalParaEventos.__suscriptoresEventosCrud = new Set<Suscriptor>();
  }
  return globalParaEventos.__suscriptoresEventosCrud;
}

/** Registra un suscriptor para recibir eventos en tiempo real. */
export function suscribirEventos(suscriptor: Suscriptor): () => void {
  const suscriptores = obtenerSuscriptores();
  suscriptores.add(suscriptor);
  return () => {
    suscriptores.delete(suscriptor);
  };
}

/** Emite un evento de cambio en clientes u órdenes a todos los clientes conectados. */
export function emitirEvento(
  tipo: TipoEvento,
  recurso: "clientes" | "ordenes",
  mensaje: string
): void {
  const evento: EventoTiempoReal = {
    id: crypto.randomUUID(),
    tipo,
    recurso,
    mensaje,
    marcaTiempo: new Date().toISOString(),
  };

  for (const suscriptor of obtenerSuscriptores()) {
    try {
      suscriptor(evento);
    } catch {
      // Ignora suscriptores cerrados; la limpieza se hace al cancelar el stream.
    }
  }
}
