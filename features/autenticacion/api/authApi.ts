import { solicitarJson } from "@/shared/api/clienteHttp";
import type {
  RespuestaCerrarSesion,
  RespuestaSesion,
  RespuestaSolicitarCodigo,
  RespuestaVerificarCodigo,
  UsuarioSesion,
} from "../types";

export function obtenerSesionActual() {
  return solicitarJson<RespuestaSesion>("/api/auth/sesion");
}

export function iniciarSesionLocal(datos: {
  correo: string;
  contrasena: string;
}) {
  return solicitarJson<{ mensaje: string; usuario: UsuarioSesion }>(
    "/api/auth/login",
    {
      method: "POST",
      body: JSON.stringify(datos),
    }
  );
}

export function registrarUsuarioLocal(datos: {
  nombre: string;
  correo: string;
  contrasena: string;
  confirmacion: string;
}) {
  return solicitarJson<{ mensaje: string; usuario: UsuarioSesion }>(
    "/api/auth/registro",
    {
      method: "POST",
      body: JSON.stringify(datos),
    }
  );
}

export function cerrarSesionActual() {
  return solicitarJson<RespuestaCerrarSesion>("/api/auth/cerrar-sesion", {
    method: "POST",
  });
}

export function solicitarCodigoRecuperacion(correo: string) {
  return solicitarJson<RespuestaSolicitarCodigo>(
    "/api/auth/recuperar/solicitar",
    {
      method: "POST",
      body: JSON.stringify({ correo }),
    }
  );
}

export function verificarCodigoRecuperacion(datos: {
  correo: string;
  codigo: string;
}) {
  return solicitarJson<RespuestaVerificarCodigo>(
    "/api/auth/recuperar/verificar",
    {
      method: "POST",
      body: JSON.stringify(datos),
    }
  );
}

export function restablecerContrasenaConCodigo(datos: {
  correo: string;
  codigo: string;
  nuevaContrasena: string;
  confirmacion: string;
}) {
  return solicitarJson<{ mensaje: string }>(
    "/api/auth/recuperar/restablecer",
    {
      method: "POST",
      body: JSON.stringify(datos),
    }
  );
}
