export const ESTADOS_ORDEN = [
  { valor: "pendiente", etiqueta: "Pendiente" },
  { valor: "en_proceso", etiqueta: "En proceso" },
  { valor: "completada", etiqueta: "Completada" },
  { valor: "cancelada", etiqueta: "Cancelada" },
] as const;

export type EstadoOrden = (typeof ESTADOS_ORDEN)[number]["valor"];

export interface Orden {
  id: number;
  clienteId: number;
  descripcion: string;
  total: string | number;
  estado: EstadoOrden;
  creadoEn: string;
  cliente?: {
    id: number;
    nombre: string;
    correo: string;
  };
}

export interface DatosOrden {
  clienteId: number;
  descripcion: string;
  total: number;
  estado: EstadoOrden;
}
