import { validarCodigoConReintentos } from "@/lib/recuperacion";
import {
  leerJson,
  respuestaError,
  validarCodigo6Digitos,
  validarCorreo,
} from "@/lib/validacion";

/** Valida el código de 6 dígitos y descuenta reintentos cuando falla. */
export async function POST(request: Request) {
  const cuerpo = await leerJson(request);
  if (!cuerpo) {
    return respuestaError("El cuerpo de la solicitud JSON no es válido.");
  }

  const correo =
    typeof cuerpo.correo === "string" ? cuerpo.correo.trim().toLowerCase() : "";
  const codigo = typeof cuerpo.codigo === "string" ? cuerpo.codigo.trim() : "";

  if (!correo || !validarCorreo(correo)) {
    return respuestaError("Debes ingresar un correo electrónico válido.");
  }
  if (!validarCodigo6Digitos(codigo)) {
    return respuestaError("El código debe tener exactamente 6 dígitos.");
  }

  try {
    const validacion = await validarCodigoConReintentos(correo, codigo);
    if (!validacion.ok) {
      return Response.json(
        {
          error: validacion.error,
          bloqueado: Boolean(validacion.bloqueado),
          ...(validacion.intentosRestantes !== undefined
            ? { intentosRestantes: validacion.intentosRestantes }
            : {}),
        },
        { status: validacion.status }
      );
    }

    return Response.json({
      valido: true,
      mensaje: "Código verificado correctamente. Ya puedes definir tu nueva contraseña.",
    });
  } catch (error) {
    console.error("Error al verificar código:", error);
    return respuestaError("No se pudo verificar el código.", 500);
  }
}
