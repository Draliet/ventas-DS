import test from "node:test";
import assert from "node:assert/strict";
import { MemoryAdapter, ORM } from "../js/orm.js";

test("ORM crea, lista, busca, actualiza y elimina registros", async () => {
  const orm = await new ORM(new MemoryAdapter(), ["productos"]).init();
  const productos = orm.table("productos");
  const arroz = await productos.create({ nombre: "Arroz extra kilo", precio: 4.8, stock: 20 });

  assert.equal(arroz.id, 1);
  assert.equal((await productos.all()).length, 1);
  assert.equal((await productos.findById(arroz.id)).nombre, "Arroz extra kilo");

  const actualizado = await productos.update(arroz.id, { stock: 18 });
  assert.equal(actualizado.stock, 18);

  const filtrados = await productos.where((producto) => producto.stock < 20);
  assert.equal(filtrados.length, 1);

  await productos.delete(arroz.id);
  assert.equal((await productos.all()).length, 0);
});

test("ORM rechaza tablas no registradas", async () => {
  const orm = await new ORM(new MemoryAdapter(), ["ventas"]).init();
  assert.throws(() => orm.table("clientes"), /no existe/);
});
