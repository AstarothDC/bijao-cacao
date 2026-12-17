# BIJAO · Paquete Técnico-científico M&S v1

**BIJAO** (ES) Balance hídrico, Irrigación y Jornadas de Aviso con Operación por histéresis
**BIJAO** (EN) Bucket-model Irrigation with Just-in-time Alerts and On-off hysteresis

Un paquete M&S 2026-II · PROTOPIA · E12 Dilan Alexander Cabas Martínez · Maestría en Ingeniería, Universidad del Magdalena

## Identidad y propósito
Para la cooperativa cacaotera que decide cuándo regar, BIJAO fija el umbral de la bomba y avisa el estrés con anticipación. A diferencia de FAO-56, modela la histéresis. Lo sabremos cuando avise cuatro días antes (35 palabras).

Promesa medible: días de aviso ≥ 4 con error de θ < 0,02 m³/m³ frente al sensor.

| Pieza | Nombre | Dónde |
|---|---|---|
| P1 Modelo | BIJAO-Core v1.0.0 | `p1_modelo/` |
| P2 Atlas | Atlas BIJAO · A01 a A05 | `p2_atlas/` |
| P3 Dashboard | Radar BIJAO | `p3_dashboard/index.html` |
| P4 Portafolio | BIJAO Abierto | `p4_ciencia_abierta/` |

## Cómo ejecutar
- Dashboard: abrir `p3_dashboard/index.html` en el navegador (sin instalar nada). Es un HTML autónomo, release v1.0.0-rc.
- Pruebas en consola: `node tests/test_verificacion_x2.js` (8 pruebas, menos de 1 s).
- Pruebas de la capa P3: `node tests/test_p3.js` (17 pruebas).
- Recalcular métricas: `node scripts/calcular_metricas.js`. Volver a armar el tablero: `node scripts/construir.js`.
- Pruebas en MATLAB: `runtests('tests')` desde la raíz del paquete (6 de 6 pasan en MATLAB Online R2026b, 12 dic 2026, carpeta MATLAB Drive/MS26_E12_BIJAO_pruebas). Después solo cambió el nombre de la versión externa a `lit-Allen1998`. Falta repetirlas.
- Atlas V0: `p2_atlas/codigo/MS26_E12_Atlas_ejecutar_todo.m`.

## Mapa ecuación → función
| Ecuación | MATLAB | JavaScript |
|---|---|---|
| Zr·dθ/dt = P + u·q − ET(θ) − D(θ) | `ms26_rhs.m` | `rhsCubeta` en `bijao_core.js` |
| ET(θ) = ETmax·min(1, (θ − θw)/(θ* − θw)) | `ms26_rhs.m` | `ET` |
| D(θ) = k·max(0, θ − θfc) | `ms26_rhs.m` | `D` |
| Relé q: ON en θon bajando, OFF en θoff subiendo | `ms26_sim.m` (eventos de ode45) | `simular` (RK4 + bisección) |
| θeq(P) por tramos | `ms26_theq.m` | `thEq` |
| Período exacto del ciclo | `ms26_periodo_analitico.m` | `periodoAnalitico` |
| Días de aviso L = Zr(θa − θ*)/(ETmax − P) | Reporte V0 | `diasAnticipacion` |
| Lluvia en aguaceros (v1) | `modelos/modelo_v1.m` | `aguaceros` |
| θ* FAO-56 = θfc − p(θfc − θw) | `modelos/modelo_lit_Allen1998.m` | `derivar` de `lit-Allen1998` |

## Agregar una versión
Un archivo nuevo en `p1_modelo/modelos/` (MATLAB) o un bloque `register({...})` en `bijao_core.js`, y una línea en `registro_modelos.m`. El Dashboard lee nombre, unidades y rangos de la ficha, y la prueba 8 exige que cada versión corra con sus valores por defecto.


## Repositorio
Código abierto del paquete BIJAO (Modelado y Simulación 2026-II, Maestría en Ingeniería, Universidad del Magdalena). Release v1.0.0-rc del taller P3. Código bajo licencia MIT y textos y figuras bajo CC BY 4.0 (ver LICENSE).
