import test from "node:test";
import assert from "node:assert/strict";
import { aplicarVenta, calcularVenta, estadoStock, formatSoles, validarDocumento, validarProducto } from "../js/domain.js";

test("formatea montos en soles", () => {
  assert.equal(formatSoles(12.5), "S/ 12.50");
});

test("valida productos antes de guardarlos", () => {
  assert.deepEqual(validarProducto({ nombre: "Pan", categoria: "Panadería", precio: 0.3, stock: 10 }), []);
  assert.equal(validarProducto({ nombre: "A", categoria: "", precio: 0, stock: -1 }).length, 4);
});

test("acepta DNI, RUC o documento vacío", () => {
  assert.equal(validarDocumento("12345678"), true);
  assert.equal(validarDocumento("20123456789"), true);
  assert.equal(validarDocumento(""), true);
  assert.equal(validarDocumento("123"), false);
});

test("calcula venta con IGV incluido", () => {
  const venta = calcularVenta({ id: 1, nombre: "Arroz extra kilo", precio: 5.9, stock: 10 }, 2);
  assert.equal(venta.total, 11.8);
  assert.equal(venta.igv, 1.8);
  assert.equal(venta.baseImponible, 10);
});

test("descuenta stock al aplicar venta", () => {
  const { productoActualizado } = aplicarVenta({ id: 1, nombre: "Aceite", precio: 9, stock: 6 }, 4);
  assert.equal(productoActualizado.stock, 2);
});

test("impide vender más que el stock disponible", () => {
  assert.throws(() => calcularVenta({ id: 1, nombre: "Leche", precio: 4.2, stock: 1 }, 2), /stock suficiente/);
});

test("clasifica estados de stock", () => {
  assert.equal(estadoStock(0).texto, "Agotado");
  assert.equal(estadoStock(5).texto, "Bajo");
  assert.equal(estadoStock(6).texto, "Disponible");
});
