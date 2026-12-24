/** Formatea una fecha ISO a formato corto en español. */
export function formatearFecha(iso: string): string {
  return new Date(iso).toLocaleString("es-ES", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

/** Formatea un valor numérico o decimal como moneda con dos decimales. */
export function formatearMoneda(valor: string | number): string {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return "$0.00";
  return `$${numero.toFixed(2)}`;
}
