// P-DB-10 y P-DB-11 · Calcula las cuatro métricas y escribe p3_dashboard/data/metricas.json
// Ejecutar desde la raíz del paquete: node scripts/calcular_metricas.js
const fs = require('fs'), os = require('os'), path = require('path');
const E = require('../p3_dashboard/bijao_core.js');
const CONF = JSON.parse(fs.readFileSync(path.join(__dirname, '../p3_dashboard/data/confianza.json'), 'utf8')); // la nota de confianza no se calcula
const N_LHS = 200, VAR = 0.20, TF = 1825, CRIT = 0.01; // cinco años, estrés en menos del 1 % del tiempo
const red = (x, d) => x === null || !isFinite(x) ? null : +x.toFixed(d);

// Mundo = versión con sus parámetros por defecto. Decisión = (θon, u). θoff es el de cada versión.
function mundo(id, dec, cambios) {
  const base = Object.assign(E.defaults(id), cambios || {});
  if (E.REGISTRY[id].derivar && !(cambios && 'ths' in cambios)) E.REGISTRY[id].derivar(base);
  return Object.assign(base, dec);
}
const estres = (id, p, opt) => E.fraccionEstres(E.simular(id, p, Object.assign({ tf: TF }, opt || {})), p);

// Promedio de diez historias de lluvia (la decisión no debe depender de una sola semilla)
const SEMILLAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const estresMedio = (id, p) => E.REGISTRY[id].lluvia !== 'poisson' ? estres(id, p) : SEMILLAS.reduce((a, seed) => a + estres(id, Object.assign({}, p, { seed })), 0) / SEMILLAS.length;

// ---- decisión mínima de cada versión: la menor lámina u y luego el menor θon que evitan el estrés
function decidir(id) {
  for (let u = 3; u <= 8.01; u += 0.5) for (let c = 20; c <= 27; c++) { // banda mínima θoff − θon = 0,01 (evita chattering)
    const dec = { thon: c / 100, u }; if (estresMedio(id, mundo(id, dec)) < CRIT) return dec;
  }
  return null;
}
// ---- hipercubo latino con semilla fija
function azar(a) { return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
function hipercubo(n, claves, semilla) {
  const r = azar(semilla), cols = claves.map(() => { const v = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v.map(k => (k + r()) / n); });
  return [...Array(n).keys()].map(i => Object.fromEntries(claves.map((k, j) => [k, 1 - VAR + 2 * VAR * cols[j][i]])));
}
const INCIERTOS = ['P', 'Zr', 'ETmax', 'ths', 'thw', 'thfc', 'k'];

function robustez(id, dec) {
  const ok = (p, o) => estres(id, p, o) < CRIT, p = mundo(id, dec), num = {};
  num['paso h = 0,05 y h/2'] = [0.05, 0.025].map(h => ok(p, { h }));
  num['tolerancia de conmutación 1e-6 y 1e-9 d'] = [1e-6, 1e-9].map(tolEv => ok(p, { tolEv }));
  num['tres condiciones iniciales'] = [0.15, 0.25, 0.29].map(th0 => ok(p, { th0 }));
  const barrer = g => { let th = 0.26, q = 0, s = null; for (const x of g) { const w = Object.assign({}, p, { thon: x }), r = E.simular(id, w, { tf: TF, th0: th, q0: q }); if (Math.abs(x - dec.thon) < 1e-9) s = E.fraccionEstres(r, w) < CRIT; th = r.TH[r.TH.length - 1]; q = r.Q[r.Q.length - 1]; } return s; };
  const g = [...Array(8).keys()].map(i => (20 + i) / 100).filter(x => x < p.thoff - 1e-9 || Math.abs(x - dec.thon) < 1e-9);
  num['barrido de ida y vuelta en θon'] = [barrer(g), barrer(g.slice().reverse())];
  const casos = Object.values(num).flat(), porParam = {};
  const lhs = hipercubo(N_LHS, INCIERTOS, 2026).map((f, i) => {
    const q = {}; for (const k of INCIERTOS) q[k] = p[k] * f[k];
    q.ths = Math.min(q.ths, q.thfc - 0.005);           // orden físico θw < θ* < θfc
    const w = mundo(id, dec, q); if (E.REGISTRY[id].lluvia === 'poisson') w.seed = 1 + i % 99;
    return ok(w);
  });
  for (const k of ['Zr', 'ETmax', 'ths', 'P']) porParam[k] = [1 - VAR, 1 + VAR].map(f => ok(mundo(id, dec, { ths: p.ths, [k]: p[k] * f })));
  const t = a => a.filter(Boolean).length;
  return { R: red((t(casos) + t(lhs)) / (casos.length + lhs.length), 3), N: casos.length + lhs.length, R_numerica: red(t(casos) / casos.length, 3), R_parametros: red(t(lhs) / lhs.length, 3), numericas: Object.fromEntries(Object.entries(num).map(([k, v]) => [k, `${t(v)}/${v.length}`])), uno_a_uno: porParam };
}
function error(id) {
  const p = E.defaults(id), a = E.simular(id, p, {}), b = E.simular(id, p, { h: 0.005 });
  let s = 0; for (let i = 0; i <= 5000; i++) { const t = 365 * i / 5000, d = E.interpolar(a, t) - E.interpolar(b, t); s += d * d; }
  const rmse = Math.sqrt(s / 5001), pa = E.periodoAnalitico(p).T;
  if (id === 'v1') return { valor: red(rmse / p.ths, 8), def: 'RMSE de θ frente a la solución con paso h/10, dividido por θ* (los aguaceros no tienen solución analítica)', rmse_theta: red(rmse, 8) };
  const o = { valor: red(Math.abs(E.periodoNumerico(id, p) - pa) / pa, 8), def: 'error relativo del período numérico frente al analítico', rmse_theta: red(rmse, 8) };
  if (id === 'lit-Allen1998') { const r = E.reproducirEj37(); o.valor = red(r.errContinuo, 5); o.def = 'error relativo máximo frente a la tabla publicada del Ejemplo 37 de FAO-56 (diez días)'; o.balance_diario = red(r.errDiario, 5); }
  return o;
}
function tiempo(id) {
  const p = E.defaults(id); for (let i = 0; i < 5; i++) E.simular(id, p, {});
  const t = []; for (let i = 0; i < 20; i++) { const a = performance.now(); E.simular(id, p, { tf: 365 }); t.push((performance.now() - a) / 1000); }
  t.sort((a, b) => a - b); return { t50_s: red((t[9] + t[10]) / 2, 6), t95_s: red(t[18], 6), n: 20 };
}

const ids = E.opciones(), decision = Object.fromEntries(ids.map(id => [id, decidir(id)]));
const comun = { thon: Math.max(...ids.map(i => decision[i].thon)), u: Math.max(...ids.map(i => decision[i].u)) };
const otras = [{ thon: 0.20, u: 3 }, { thon: 0.24, u: 3 }, { thon: 0.25, u: 3 }]; // decisiones de la entrega 2
const dias = (id, dec) => red(365 * estresMedio(id, mundo(id, dec)), 1);
const fecha = new Date().toLocaleDateString('sv-SE');
const out = {
  fecha, equipo: `${os.cpus()[0].model.trim()} · Node ${process.version} · ${os.platform()}`, script: 'scripts/calcular_metricas.js',
  umbrales: { error: 0.01, tiempo_s: 1, R_verde: 0.9, R_ambar: 0.7 },
  conclusion: 'Con la decisión recomendada el cacao pasa menos del 1 % del tiempo en estrés',
  decision_recomendada: comun,
  como_se_eligio: 'La menor lámina u y el menor θon que evitan el estrés en las tres versiones con sus valores por defecto (v1 con el promedio de diez historias de lluvia). No se eligió para subir R.',
  versiones: {}, sensibilidad_dias_aviso: {}
};
for (const id of ids) {
  const d = decision[id], otra = id === 'lit-Allen1998' ? 'v1' : 'lit-Allen1998';
  out.versiones[id] = {
    error: Object.assign(error(id), { umbral: 0.01 }), tiempo: tiempo(id),
    robustez: Object.assign(robustez(id, comun), { R_otras_decisiones: Object.fromEntries(otras.map(o => [`θon ${o.thon.toFixed(2)} y u ${o.u}`, robustez(id, o).R])) }),
    estres_pct: { por_defecto: red(100 * estresMedio(id, E.defaults(id)), 1), con_decision_recomendada: red(100 * estresMedio(id, mundo(id, comun)), 2) },
    dias_aviso: red(E.diasAnticipacion(0.28, Object.assign(E.defaults(id), { P: 0 })), 1),
    utilidad: { decision_minima: d, cambia_decision: d.thon !== decision[otra].thon || d.u !== decision[otra].u, comparada_con: otra,
      arrepentimiento: Object.fromEntries(ids.filter(x => x !== id).map(x => [x, dias(x, d)])), unidad: 'días de estrés al año si se usa la decisión de esta versión y la realidad es la otra',
      confianza_1a5: CONF.valor_1a5, confianza_simulada: CONF.simulada, nota: CONF.aviso }
  };
}
const p0 = Object.assign(E.defaults('v0'), { P: 0 });
out.sensibilidad_dias_aviso = { base: red(E.diasAnticipacion(0.28, p0), 2), desde: 'θ = 0,28 sin lluvia, v0' };
for (const k of ['ths', 'Zr', 'ETmax']) out.sensibilidad_dias_aviso[k] = [1 - VAR, 1 + VAR].map(f => red(E.diasAnticipacion(0.28, Object.assign({}, p0, { [k]: p0[k] * f })), 2));
out.confianza = CONF;
fs.writeFileSync(path.join(__dirname, '../p3_dashboard/data/metricas.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out, null, 1));
