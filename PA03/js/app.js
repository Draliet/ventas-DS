import { IndexedDBAdapter, ORM } from "./orm.js";
import { aplicarVenta, estadoStock, formatSoles, validarDocumento, validarProducto } from "./domain.js";

const productosIniciales = [
  { nombre: "Arroz extra kilo", categoria: "Abarrotes", precio: 4.8, stock: 24 },
  { nombre: "Aceite vegetal litro", categoria: "Abarrotes", precio: 9.5, stock: 12 },
  { nombre: "Pan francés unidad", categoria: "Panadería", precio: 0.3, stock: 80 },
  { nombre: "Leche evaporada lata", categoria: "Lácteos", precio: 4.2, stock: 18 },
  { nombre: "Detergente bolsa 800 g", categoria: "Limpieza", precio: 8.9, stock: 9 },
  { nombre: "Gaseosa nacional 1.5 L", categoria: "Bebidas", precio: 7.5, stock: 10 }
];

const orm = await new ORM(new IndexedDBAdapter("bodega-vecinal-peru", 1), ["productos", "ventas"]).init();
const productosRepo = orm.table("productos");
const ventasRepo = orm.table("ventas");

const refs = {
  productoForm: document.querySelector("#productoForm"),
  ventaForm: document.querySelector("#ventaForm"),
  productosTabla: document.querySelector("#productosTabla"),
  ventasLista: document.querySelector("#ventasLista"),
  productoVenta: document.querySelector("#productoVenta"),
  productoMensaje: document.querySelector("#productoMensaje"),
  ventaMensaje: document.querySelector("#ventaMensaje"),
  totalDia: document.querySelector("#totalDia"),
  fechaActual: document.querySelector("#fechaActual"),
  buscar: document.querySelector("#buscar"),
  reiniciarDemo: document.querySelector("#reiniciarDemo")
};

refs.fechaActual.textContent = new Date().toLocaleDateString("es-PE", {
  weekday: "long",
  day: "2-digit",
  month: "long"
});

await asegurarDatosIniciales();
await render();

refs.productoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(refs.productoForm));
  const producto = {
    nombre: data.nombre,
    categoria: data.categoria,
    precio: Number(data.precio),
    stock: Number(data.stock)
  };
  const errores = validarProducto(producto);

  if (errores.length) {
    mostrarMensaje(refs.productoMensaje, errores[0], true);
    return;
  }

  await productosRepo.create(producto);
  refs.productoForm.reset();
  mostrarMensaje(refs.productoMensaje, "Producto guardado correctamente.");
  await render();
});

refs.ventaForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(refs.ventaForm));
  const producto = await productosRepo.findById(data.productoVenta);

  if (!producto) {
    mostrarMensaje(refs.ventaMensaje, "Selecciona un producto válido.", true);
    return;
  }

  if (!validarDocumento(data.documento)) {
    mostrarMensaje(refs.ventaMensaje, "El documento debe tener 8 dígitos para DNI o 11 para RUC.", true);
    return;
  }

  try {
    const { productoActualizado, venta } = aplicarVenta(producto, Number(data.cantidad));
    await productosRepo.update(producto.id, productoActualizado);
    await ventasRepo.create({
      ...venta,
      comprobante: data.comprobante,
      documento: String(data.documento || "").trim(),
      fecha: new Date().toISOString()
    });
    refs.ventaForm.reset();
    refs.cantidad.value = 1;
    mostrarMensaje(refs.ventaMensaje, `Venta registrada por ${formatSoles(venta.total)}.`);
    await render();
  } catch (error) {
    mostrarMensaje(refs.ventaMensaje, error.message, true);
  }
});

refs.buscar.addEventListener("input", render);

refs.reiniciarDemo.addEventListener("click", async () => {
  await productosRepo.clear();
  await ventasRepo.clear();
  await Promise.all(productosIniciales.map((producto) => productosRepo.create(producto)));
  mostrarMensaje(refs.ventaMensaje, "Datos de demostración restaurados.");
  await render();
});

async function asegurarDatosIniciales() {
  const productos = await productosRepo.all();
  if (productos.length === 0) {
    await Promise.all(productosIniciales.map((producto) => productosRepo.create(producto)));
  }
}

async function render() {
  const productos = await productosRepo.all();
  const ventas = await ventasRepo.all();
  const filtro = refs.buscar.value.trim().toLowerCase();
  const filtrados = productos.filter((producto) => producto.nombre.toLowerCase().includes(filtro));

  refs.productosTabla.innerHTML = filtrados.map(renderProductoFila).join("");
  refs.productoVenta.innerHTML = productos
    .filter((producto) => producto.stock > 0)
    .map((producto) => `<option value="${producto.id}">${producto.nombre} - ${formatSoles(producto.precio)} (${producto.stock})</option>`)
    .join("");
  refs.ventasLista.innerHTML = ventas.length ? ventas.slice(-6).reverse().map(renderVenta).join("") : `<div class="empty-state">Aún no hay ventas registradas.</div>`;
  refs.totalDia.textContent = formatSoles(totalVentasDelDia(ventas));
}

function renderProductoFila(producto) {
  const estado = estadoStock(producto.stock);
  return `
    <tr>
      <td>${escapeHtml(producto.nombre)}</td>
      <td>${escapeHtml(producto.categoria)}</td>
      <td>${formatSoles(producto.precio)}</td>
      <td>${producto.stock}</td>
      <td><span class="${estado.clase}">${estado.texto}</span></td>
    </tr>
  `;
}

function renderVenta(venta) {
  const fecha = new Date(venta.fecha || venta.creadoEn).toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit"
  });
  return `
    <article class="sale-item">
      <div>
        <p>${escapeHtml(venta.productoNombre)} x ${venta.cantidad}</p>
        <span>${venta.comprobante} · IGV ${formatSoles(venta.igv)} · ${fecha}</span>
      </div>
      <strong>${formatSoles(venta.total)}</strong>
    </article>
  `;
}

function totalVentasDelDia(ventas) {
  const hoy = new Date().toISOString().slice(0, 10);
  return ventas
    .filter((venta) => String(venta.fecha || venta.creadoEn).slice(0, 10) === hoy)
    .reduce((total, venta) => total + Number(venta.total), 0);
}

function mostrarMensaje(elemento, texto, error = false) {
  elemento.textContent = texto;
  elemento.classList.toggle("error", error);
}

function escapeHtml(valor) {
  return String(valor)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
