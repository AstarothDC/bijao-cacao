# CHANGELOG (semver)

## Tablero (Radar BIJAO)

### [1.0.0-rc] 2026-12-15
- Agregado: los cinco mínimos del P3 en un HTML autónomo, guion de demo y pitch.
- Cambiado: la versión inicial en pantalla es v1.
- Agregado: nota de confianza 3 de 5 en `confianza.json`. Es SIMULADA (no es una persona real). Por temas de tiempo la validación con una cooperativa real queda para una próxima revisión.
- Agregado: repositorio público https://github.com/AstarothDC/bijao-cacao con la etiqueta `v1.0.0-rc`.
- Corregido: las gráficas crecían con cada cambio en pantallas de alta resolución.

### [0.9.0] 2026-12-15
- Agregado: Roadmap TRL leído de `trl.json` (M8).

### [0.5.0] 2026-12-15
- Agregado: `metricas.json`, tabla, radar y semáforos (M7).
- Corregido: la robustez de 67 % de la entrega 2 era solo de la v0.

### [0.4.0] 2026-12-15
- Agregado: prueba que reproduce el Ejemplo 37 de FAO-56, `.bib` y tabla de equivalencias (M6).
- Cambiado: `lit-FAO56` pasa a `lit-Allen1998`.

### [0.3.0] 2026-12-15
- Agregado: comparador A/B con pruebas de diferencia cero y versión fantasma (M5).

### [0.2.0] 2026-12-15
- Agregado: cabecera leída de `identidad.json` (M1).

### [0.1.0] 2026-12-15
- Agregado: `AGENTS.md`, `BITACORA.md` y prueba de registro sano (M0).

## Modelo (BIJAO-Core)

### [1.0.0] 2026-12-12 · v1
- Agregado: lluvia en aguaceros (Poisson marcado, misma media P).
- Tipo de cambio: MAYOR, porque la lluvia deja de ser constante y cambia la entrada del modelo.
- **Razón:** el cacao no recibe lluvia promedio. La Ficha T1 preguntó si el ciclo de 53 días se engancha con los aguaceros.
- **Evidencia:** con la misma decisión de v0 (θon = 0,22 y u = 3) la v1 pasa unos 151 días al año en estrés y la v0 ninguno (`metricas.json`).
- **Pregunta probable del Shark Axioma:** ¿por qué existe v1? Se responde en la pestaña M5 con A = v0 y B = v1.

### [0.1.0] 2026-12-09 · v0
- Agregado: Modelo Semilla (cubeta por tramos y relé) y Atlas V0.
- **Razón:** con una sola variable se hallan umbrales en forma cerrada y el agricultor recibe un número.

### Versión externa · lit-Allen1998
- **Razón:** saber cuándo basta un método publicado. Su θ* de 0,246 obliga a subir θon.
- **Cambio de supuesto declarado:** usa Zr = 700 mm, no los 300 mm de v0.

## Paquete 2026-12-12
- Design System, pruebas de verificación ×2 y láminas del Atlas con IDs A01 a A05.
