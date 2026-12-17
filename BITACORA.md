# Bitácora de BIJAO

Formato: fecha · versión del tablero · módulo · cambio · prueba.
Los siete incrementos se hicieron el mismo día con IA. Dilan debe revisarlos. Desde el 15 dic 2026 existe la etiqueta git `v1.0.0-rc` en el repositorio público https://github.com/AstarothDC/bijao-cacao.

| Fecha | Versión | Módulo | Cambio | Prueba |
|---|---|---|---|---|
| 2026-12-15 | v0.1.0 | M0 | `AGENTS.md` con la capa P3 y registro de versiones revisado | OK (registro sano) |
| 2026-12-15 | v0.2.0 | M1 | Cabecera leída de `identidad.json`. Al propósito se le quitaron dos palabras para cumplir las 35 | OK |
| 2026-12-15 | v0.3.0 | M5 | Comparador A/B, diferencia máxima y parámetros exclusivos | OK (A = B y versión fantasma) |
| 2026-12-15 | v0.4.0 | M6 | FAO-56 pasa a llamarse `lit-Allen1998` y reproduce el Ejemplo 37 | OK (0,05 % diario y 0,90 % continuo) |
| 2026-12-15 | v0.5.0 | M7 | `metricas.json`, tabla, radar y semáforos. Robustez de v1 en rojo y utilidad en ámbar (simulada) | OK |
| 2026-12-15 | v0.9.0 | M8 | `trl.json` con evidencia y dos hitos | OK |
| 2026-12-15 | v1.0.0-rc | Todos | HTML autónomo. Guion de demo, pitch y tres cambios provisionales | OK (17 de 17 y 8 de 8) |
| 2026-12-17 | v1.0.0-rc | Publicación | Repositorio público en GitHub (desde el 15 dic) y metadatos corregidos en `AGENTS.md`, `CITATION.cff` y esta bitácora | OK (17 de 17 y 8 de 8) |

## Decisiones técnicas
- **Laio et al. (2001) no se usó como versión externa.** El DOI es real (Crossref) pero el texto completo es cerrado y no se pudo reproducir una figura sin leerlo. Se usó FAO-56, que es abierto y trae una tabla numérica.
- **La recomendación cambió.** En la entrega 2 era θon = 0,24 con u = 3 mm/d. Con aguaceros (v1) esa lámina no alcanza. La nueva es θon = 0,25 con u = 4 mm/d.
- **La robustez se mide distinto que en la entrega 2.** Antes eran 27 escenarios de un año. Ahora son 209 casos de cinco años (pruebas numéricas más hipercubo latino de ±20 %). Los valores no son comparables.

## Confianza simulada (15 dic 2026)
La utilidad queda en 3 de 5 y en ámbar. Es SIMULADA (no es una persona real). Por temas de tiempo la validación con una cooperativa real queda para una próxima revisión. La hizo la IA con el perfil del mapa de empatía (`p3_dashboard/data/confianza.json`). La demo con la bina sigue pendiente. El TRL se mantiene en 3.

## Declaración de uso de IA del P3 (15 dic 2026)
Usé Claude para los incrementos I0 a I6: escribió el código del tablero, las pruebas, el script de métricas y los borradores de texto. También propuso usar FAO-56 como versión externa, calculó la nueva recomendación de riego y simuló la nota de confianza de la cooperativa. Yo decidí el caso, el modelo por tramos con relé, los aguaceros de la v1 y el nombre BIJAO. Acepté la nueva recomendación, la versión externa, el nivel TRL 3 y los dos hitos. Lo delegado se comprobó con 25 pruebas automáticas, con la solución analítica y con la tabla del Ejemplo 37 de FAO-56. Falta la opinión de una persona real de la cooperativa y la demo con mi bina.
