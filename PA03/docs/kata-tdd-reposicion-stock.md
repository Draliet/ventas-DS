# Kata TDD: Reposición de Stock para Bodega

## Problema

Una bodega peruana necesita decidir cuántas unidades pedir al proveedor para no quedarse sin productos de alta rotación.

## Iteración 1

Prueba: con stock actual 5 y ventas de 10 unidades en 7 días, debe pedir 10 unidades para llegar a una demanda estimada de 15.

Solución: `demandaEstimada = ventas7Dias * 1.5`.

## Iteración 2

Prueba: se agrega stock de seguridad de 4 unidades.

Solución: el objetivo se vuelve `demandaEstimada + stockSeguridad`.

## Iteración 3

Prueba: si el proveedor vende por cajas de 6, el pedido debe redondearse al múltiplo superior.

Solución: se aplica redondeo por `multiploCompra`.

## Iteración 4

Prueba: clasificar rotación como alta, media o baja según ventas semanales.

Solución: se implementó `clasificarRotacion` para apoyar decisiones de compra.

## Archivo aplicado

La kata está implementada en `js/kataStock.js` y validada por `tests/kataStock.test.js`.
