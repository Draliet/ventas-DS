export function calcularPedidoReposicion({ stockActual, ventas7Dias, stockSeguridad = 4, multiploCompra = 1 }) {
  const stock = enteroNoNegativo(stockActual, "stockActual");
  const ventas = enteroNoNegativo(ventas7Dias, "ventas7Dias");
  const seguridad = enteroNoNegativo(stockSeguridad, "stockSeguridad");
  const multiplo = enteroPositivo(multiploCompra, "multiploCompra");
  const demandaEstimada = Math.ceil(ventas * 1.5);
  const objetivo = demandaEstimada + seguridad;
  const faltante = Math.max(0, objetivo - stock);
  return Math.ceil(faltante / multiplo) * multiplo;
}

export function clasificarRotacion(ventas7Dias) {
  const ventas = enteroNoNegativo(ventas7Dias, "ventas7Dias");
  if (ventas >= 25) return "Alta";
  if (ventas >= 8) return "Media";
  return "Baja";
}

function enteroNoNegativo(valor, campo) {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero < 0) throw new Error(`${campo} debe ser un entero desde cero.`);
  return numero;
}

function enteroPositivo(valor, campo) {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) throw new Error(`${campo} debe ser un entero mayor que cero.`);
  return numero;
}
