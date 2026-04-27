# Aplicación de TDD

## Ciclo 1: Validación de producto

Rojo: se creó una prueba que exige rechazar productos sin nombre válido, sin categoría, con precio cero o stock negativo.

Verde: se implementó `validarProducto` para devolver errores de validación.

Refactor: la función quedó pura y reutilizable por la interfaz y las pruebas.

## Ciclo 2: Venta con stock suficiente

Rojo: se creó una prueba que exige impedir ventas mayores al stock.

Verde: se implementó `calcularVenta` con validación de cantidad y stock.

Refactor: se separó `aplicarVenta` para descontar stock sin mezclarlo con la persistencia.

## Ciclo 3: Persistencia con ORM

Rojo: se creó una prueba que exige crear, listar, buscar, actualizar y eliminar registros.

Verde: se implementó `ORM`, `Repository` y `MemoryAdapter`.

Refactor: se agregó `IndexedDBAdapter` para usar base de datos en el navegador sin cambiar el código de negocio.
