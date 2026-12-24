export interface UsuarioSesion {
  id: number;
  nombre: string;
  correo: string;
  proveedor: string;
}

export interface RespuestaSesion {
  autenticado: boolean;
  usuario: UsuarioSesion | null;
  auth0Disponible: boolean;
}

export interface RespuestaCerrarSesion {
  mensaje: string;
  auth0LogoutUrl: string | null;
}

export interface RespuestaSolicitarCodigo {
  mensaje: string;
  maxIntentos?: number;
  codigoDesarrollo?: string;
}

export interface RespuestaVerificarCodigo {
  valido: boolean;
  mensaje: string;
}
