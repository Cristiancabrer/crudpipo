import nodemailer from "nodemailer";

export interface ResultadoEnvioCodigo {
  enviadoPorCorreo: boolean;
  codigoDesarrollo?: string;
}

/** Indica si existe configuración SMTP completa en el entorno. */
export function estaSmtpConfigurado(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function escaparHtml(texto: string): string {
  return texto
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Envía el código de recuperación de 6 dígitos por SMTP o lo registra en desarrollo. */
export async function enviarCodigoRecuperacion(
  correo: string,
  nombre: string,
  codigo: string
): Promise<ResultadoEnvioCodigo> {
  if (estaSmtpConfigurado()) {
    const nombreSeguro = escaparHtml(nombre);
    const puerto = Number(process.env.SMTP_PORT || 587);
    const transportador = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number.isFinite(puerto) ? puerto : 587,
      secure: puerto === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transportador.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: correo,
      subject: "Código de recuperación de contraseña",
      text: `Hola ${nombre},\n\nTu código de verificación de 6 dígitos es: ${codigo}\n\nEste código vence en 10 minutos y permite hasta 5 intentos.\n\nSi no solicitaste este cambio, ignora este mensaje.`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #0f172a; max-width: 480px;">
          <h2 style="margin-bottom: 8px;">Recuperación de contraseña</h2>
          <p>Hola <strong>${nombreSeguro}</strong>,</p>
          <p>Tu código de verificación de 6 dígitos es:</p>
          <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px; background: #f1f5f9; padding: 12px 16px; border-radius: 8px; display: inline-block;">
            ${codigo}
          </p>
          <p style="font-size: 13px; color: #475569;">
            Este código vence en 10 minutos y cuenta con un máximo de 5 reintentos.
          </p>
        </div>
      `,
    });

    return { enviadoPorCorreo: true };
  }

  console.info(
    `[Recuperación de contraseña - Modo desarrollo] Correo: ${correo} | Código de 6 dígitos: ${codigo}`
  );

  return {
    enviadoPorCorreo: false,
    codigoDesarrollo: process.env.NODE_ENV !== "production" ? codigo : undefined,
  };
}
