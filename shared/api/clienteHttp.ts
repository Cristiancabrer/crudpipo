export class ErrorNoAutorizado extends Error {
  constructor(mensaje = "Sesión expirada. Inicia sesión nuevamente.") {
    super(mensaje);
    this.name = "ErrorNoAutorizado";
  }
}

export class ErrorSolicitudApi extends Error {
  status: number;
  datos: Record<string, unknown>;

  constructor(
    mensaje: string,
    status: number,
    datos: Record<string, unknown> = {}
  ) {
    super(mensaje);
    this.name = "ErrorSolicitudApi";
    this.status = status;
    this.datos = datos;
  }
}

/** Realiza peticiones JSON y normaliza errores HTTP en español. */
export async function solicitarJson<T>(
  url: string,
  opciones: RequestInit = {}
): Promise<T> {
  const respuesta = await fetch(url, {
    ...opciones,
    headers: {
      "Content-Type": "application/json",
      ...(opciones.headers || {}),
    },
  });

  const datos = (await respuesta.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;

  if (respuesta.status === 401) {
    const msg =
      typeof datos.error === "string"
        ? datos.error
        : "No autorizado. Inicia sesión para continuar.";
    throw new ErrorNoAutorizado(msg);
  }

  if (!respuesta.ok) {
    const msg =
      typeof datos.error === "string"
        ? datos.error
        : "Ocurrió un error al procesar la solicitud.";
    throw new ErrorSolicitudApi(msg, respuesta.status, datos);
  }

  return datos as T;
}
