# AGENTS.md · BIJAO

## Contexto
Paquete M&S de E12 Dilan Cabas. Caso: humedad del suelo y riego en cacao de la Sierra Nevada. Decide la gerencia de la cooperativa: cuándo regar y con qué umbral encender la bomba.

## Fuente única
- El modelo vive en `p3_dashboard/bijao_core.js` (registro `REGISTRY`) y su espejo MATLAB en `p1_modelo/modelos/`.
- No cambiar ecuaciones sin avisar. Si hay un error se señala aparte.

## Capa P3
| Mínimo | Datos | Módulo | Prueba en `tests/test_p3.js` |
|---|---|---|---|
| P3.1 Identidad | `data/identidad.json` | `m1_identidad.js` | Cambiar el nombre en el JSON cambia la pantalla |
| P3.2 Versiones | registro M0 | `m5_versiones.js` | A = B da cero y la versión fantasma aparece sola |
| P3.3 Literatura | `data/literatura.json`, `literatura/referencia.bib` | `m6_literatura.js` | Se reproduce el Ejemplo 37 de FAO-56 |
| P3.4 Métricas | `data/metricas.json` | `m7_metricas.js` | Cuatro métricas por versión y valores reproducibles |
| P3.5 TRL | `data/trl.json` | `m8_trl.js` | Cada nivel enlaza un archivo que existe |

Reglas:
1. Toda versión del modelo vive en el registro.
2. Ningún número del P3 se escribe a mano en la interfaz. Viene de un JSON, de una prueba o de una cita.
3. `metricas.json` solo lo escribe `scripts/calcular_metricas.js`. La única excepción es la nota de confianza, que se escribe en `confianza.json`. Si no la dio una persona real lleva `simulada: true`, no pasa de ámbar y no sube el TRL.
4. Lo que no se ha calculado es `null` y se ve en ámbar.
5. Ninguna referencia sin verificar. Si falta algo se marca [verificar].
6. `index.html` no se edita. Se edita `src/plantilla.html` y se corre `node scripts/construir.js`.

## Pruebas que nunca deben fallar
`node tests/test_verificacion_x2.js` (8) y `node tests/test_p3.js` (17).

## Orden para un cambio
Métricas, construir, pruebas, una línea en `BITACORA.md` y otra en `CHANGELOG.md`.
