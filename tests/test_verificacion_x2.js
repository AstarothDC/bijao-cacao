// Test de verificación ×2 y contra artefactos (S3*). Ejecutar: node tests/test_verificacion_x2.js
const E = require('../p3_dashboard/bijao_core.js');
const t0 = Date.now();
const res = E.verificar();
let fallos = 0;
for (const r of res) { console.log((r.ok ? 'PASA ' : 'FALLA') + ' · ' + r.nombre + ' · ' + r.detalle); if (!r.ok) fallos++; }
for (const id of Object.keys(E.REGISTRY)) {
  const m = E.metricas(id, E.defaults(id));
  console.log(`Métricas ${id}: tiempo ${E.fmt(m.tiempoMs,1)} ms · error ${E.fmt(100*m.error,3)} % · robustez ${E.fmt(100*m.robustez,0)} %`);
}
const pf = E.defaults('lit-Allen1998');
console.log('FAO-56: θ* =', E.fmt(pf.ths,3), '· L(0,28; P=0) =', E.fmt(E.diasAnticipacion(0.28, Object.assign({}, pf, {P:0})),1), 'd');
const pv = E.defaults('v1'); const r1 = E.simular('v1', pv, {tf: 730});
console.log('v1: conmutaciones', r1.sw.length, '· estrés', E.fmt(100*E.fraccionEstres(r1, pv),1), '%', '· aguaceros', r1.eventos.length);
console.log(`${res.length - fallos}/${res.length} pruebas pasan · ${Date.now()-t0} ms`);
process.exit(fallos ? 1 : 0);
