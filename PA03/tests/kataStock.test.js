import test from "node:test";
import assert from "node:assert/strict";
import { calcularPedidoReposicion, clasificarRotacion } from "../js/kataStock.js";

test("kata iteración 1: pide solo lo necesario para cubrir demanda estimada", () => {
  assert.equal(calcularPedidoReposicion({ stockActual: 5, ventas7Dias: 10, stockSeguridad: 0 }), 10);
});

test("kata iteración 2: agrega stock de seguridad para evitar quiebres", () => {
  assert.equal(calcularPedidoReposicion({ stockActual: 5, ventas7Dias: 10, stockSeguridad: 4 }), 14);
});

test("kata iteración 3: redondea compra al múltiplo del proveedor", () => {
  assert.equal(calcularPedidoReposicion({ stockActual: 5, ventas7Dias: 10, stockSeguridad: 4, multiploCompra: 6 }), 18);
});

test("kata iteración 4: clasifica rotación semanal", () => {
  assert.equal(clasificarRotacion(30), "Alta");
  assert.equal(clasificarRotacion(12), "Media");
  assert.equal(clasificarRotacion(2), "Baja");
});

test("kata refactor: valida entradas de reposición", () => {
  assert.throws(() => calcularPedidoReposicion({ stockActual: -1, ventas7Dias: 10 }), /stockActual/);
});
