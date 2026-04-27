# Bodega Vecinal DS

Sistema simple y funcional para una bodega. Permite registrar productos, controlar stock y vender con montos en soles.

## Ejecutar

```bash
node server.js
```

Luego abrir `http://localhost:4173`.

## Probar

```bash
node --test
```

## Requisitos aplicados por separado

3. Diseño de Pruebas Unitarias: pruebas en `tests/domain.test.js`, `tests/orm.test.js` y `tests/kataStock.test.js`.

4. Aplicación de TDD: ciclo Red-Green-Refactor documentado en `docs/tdd-red-green-refactor.md`.

5. Resolución de Problemas con Katas TDD: kata iterativa de reposición de stock en `js/kataStock.js`, `tests/kataStock.test.js` y `docs/kata-tdd-reposicion-stock.md`.

6. Uso de ORM: `js/orm.js` implementa un ORM con repositorios, adaptador en memoria para pruebas e IndexedDB como base de datos del navegador.
