export interface Cliente {
  id: number;
  nombre: string;
  correo: string;
  telefono: string | null;
  creadoEn: string;
  _count?: {
    ordenes: number;
  };
}

export interface DatosCliente {
  nombre: string;
  correo: string;
  telefono: string;
}
