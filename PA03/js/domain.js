export const IGV = 0.18;

export function formatSoles(valor) {
  return `S/ ${Number(valor).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function validarProducto(producto) {
  const errores = [];
  const nombre = String(producto.nombre || "").trim();
  const categoria = String(producto.categoria || "").trim();
  const precio = Number(producto.precio);
  const stock = Number(producto.stock);

  if (nombre.length < 3) errores.push("El nombre debe tener al menos 3 caracteres.");
  if (!categoria) errores.push("La categoría es obligatoria.");
  if (!Number.isFinite(precio) || precio <= 0) errores.push("El precio debe ser mayor que cero.");
  if (!Number.isInteger(stock) || stock < 0) errores.push("El stock debe ser un número entero desde cero.");

  return errores;
}

export function validarDocumento(documento) {
  const limpio = String(documento || "").trim();
  if (!limpio) return true;
  return /^\d{8}$/.test(limpio) || /^\d{11}$/.test(limpio);
}

export function calcularVenta(producto, cantidad) {
  const unidades = Number(cantidad);
  if (!Number.isInteger(unidades) || unidades <= 0) {
    throw new Error("La cantidad debe ser un número entero mayor que cero.");
  }

  if (unidades > producto.stock) {
    throw new Error("No hay stock suficiente para la venta.");
  }

  const total = redondear(producto.precio * unidades);
  const baseImponible = redondear(total / (1 + IGV));
  const igv = redondear(total - baseImponible);

  return {
    productoId: producto.id,
    productoNombre: producto.nombre,
    cantidad: unidades,
    precioUnitario: redondear(producto.precio),
    baseImponible,
    igv,
    total
  };
}

export function aplicarVenta(producto, cantidad) {
  const venta = calcularVenta(producto, cantidad);
  return {
    productoActualizado: {
      ...producto,
      stock: producto.stock - venta.cantidad
    },
    venta
  };
}

export function estadoStock(stock) {
  if (stock === 0) return { texto: "Agotado", clase: "stock-out" };
  if (stock <= 5) return { texto: "Bajo", clase: "stock-low" };
  return { texto: "Disponible", clase: "stock-ok" };
}

export function redondear(valor) {
  return Math.round((Number(valor) + Number.EPSILON) * 100) / 100;
}
