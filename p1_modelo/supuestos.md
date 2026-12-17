# Supuestos de BIJAO-Core y su efecto si fallan

| # | Supuesto | Valor | Efecto si falla | Versión que lo corrige |
|---|---|---|---|---|
| S1 | Inicio de estrés θ* | 0,22 (FAO-56 da 0,246) | Los días de aviso cambian en forma lineal (L ∝ θa − θ*). Con θ* real más alto el cacao sufre antes de lo previsto | v3 (calibración con sensor) |
| S2 | Profundidad de raíces Zr | 300 mm (FAO-56: 700 a 1.000 mm) | L ∝ Zr. Con 700 mm el aviso sube de 4,0 a 5,3 d | v3 |
| S3 | ETmax del cacao | 4,5 mm/d | Si ETmax > P + u la bomba no alcanza (con aguaceros la robustez de la recomendación queda en 0,53, ver `metricas.json`) | v2 (ET0 diaria) |
| S4 | Lluvia media constante | P = 2 mm/d | Con aguaceros (v1) el ciclo deja de ser fijo (intervalos de 6 a 16 d) y u debe superar ETmax | v1 ✓ |
| S5 | Suelo franco homogéneo | θw = 0,12, θfc = 0,30 | Cambian θeq y el período | v3 |
| S6 | Bomba ideal sin retardo ni tiempo mínimo | | Si θoff se acerca a θon aparece chattering (desgaste) | v2 (tiempo mínimo de encendido) |
| S7 | Lluvia sin estacionalidad | | No captura las dos temporadas secas del Caribe | v2 |
