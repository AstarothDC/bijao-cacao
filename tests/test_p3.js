// Pruebas de la capa P3 (una por mínimo, más el registro). Ejecutar: node tests/test_p3.js
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..'), P3 = path.join(raiz, 'p3_dashboard');
const E = require('../p3_dashboard/bijao_core.js'), M5 = require('../p3_dashboard/modules/m5_versiones.js'), M7 = require('../p3_dashboard/modules/m7_metricas.js');
const { construir } = require('../scripts/construir.js');
const json = n => JSON.parse(fs.readFileSync(path.join(P3, 'data', n + '.json'), 'utf8'));
let ok = 0, total = 0;
function prueba(nombre, f) { total++; try { const d = f(); ok++; console.log(`PASA  · ${nombre}${d ? ' · ' + d : ''}`); } catch (e) { console.log(`FALLA · ${nombre} · ${e.message}`); } }
function exigir(c, m) { if (!c) throw new Error(m); }

// I0 · registro sano
prueba('Registro sano: cada versión corre, es finita y tiene ficha completa', () => {
  for (const id of E.opciones()) {
    const v = E.REGISTRY[id], r = E.simular(id, E.defaults(id), { tf: 500 });
    exigir(r.TH.length > 500 && r.TH.every(Number.isFinite), `${id} produce NaN o infinito`);
    for (const k of ['semver', 'ecuaciones', 'supuestos', 'cambios', 'fuente', 'params']) exigir(v[k], `${id} sin ${k}`);
    for (const k in v.params) { const [x, , a, b] = v.params[k]; exigir(x >= a && x <= b, `${id}.${k} fuera de rango`); }
  }
  return E.opciones().join(', ');
});
prueba('Registro sano: v0 reproduce su período analítico', () => { const p = E.defaults('v0'), a = E.periodoAnalitico(p).T, n = E.periodoNumerico('v0', p); exigir(Math.abs(n - a) / a < 1e-6, `${n} frente a ${a}`); return `${E.fmt(a, 3)} d`; });

// P3.1 · identidad
prueba('M1: si cambio el nombre en identidad.json cambia en pantalla', () => {
  const id = json('identidad'), html = construir(Object.assign({}, id, { dashboard: 'Nombre Fantasma', paquete: 'X' }));
  exigir(html.includes('Nombre Fantasma'), 'no aparece el nombre nuevo'); exigir(!html.includes(id.dashboard), 'el nombre está escrito a mano en el código');
  for (const k of ['usuario', 'decision', 'proposito']) exigir(id[k], 'falta ' + k);
  const n = id.proposito.split(/\s+/).length; exigir(n <= 35, `propósito de ${n} palabras`); return `propósito de ${n} palabras`;
});

// P3.2 · versiones
prueba('M5: A = B da diferencia cero (< 1e-12) en todas las versiones', () => { for (const id of M5.opciones()) { const d = M5.comparar(id, id).maxAbs; exigir(d < 1e-12, `${id}: ${d}`); } });
prueba('M5: v0 y v1 sí son distintas', () => { const d = M5.comparar('v0', 'v1').maxAbs; exigir(d > 0.01, String(d)); return `diferencia máxima ${E.fmt(d, 3)} m³/m³`; });
prueba('M5: la versión fantasma aparece sola y es igual a v0', () => {
  E.register(Object.assign({}, E.REGISTRY.v0, { id: 'v-test', semver: '0.0.0' }));
  try { exigir(M5.opciones().includes('v-test') && M5.selector('v0').includes('v-test'), 'no aparece'); exigir(M5.comparar('v0', 'v-test').maxAbs < 1e-12, 'no es igual a v0'); } finally { delete E.REGISTRY['v-test']; }
  exigir(!M5.opciones().includes('v-test'), 'quedó en el registro');
});

// P3.3 · literatura
prueba('M6: el balance diario reproduce el Ejemplo 37 de FAO-56 (redondeo de la tabla)', () => {
  const r = E.reproducirEj37(); exigir(r.TAW === 160 || Math.abs(r.TAW - 160) < 1e-9, 'TAW'); exigir(Math.abs(r.RAW - 64) < 1e-9, 'RAW');
  r.diario.forEach((x, i) => exigir(Math.abs(x - r.publicado[i]) < 0.06, `día ${i + 1}: ${x}`)); r.Ks.forEach((x, i) => exigir(Math.abs(x - r.KsPub[i]) < 0.006, `Ks día ${i + 1}: ${x}`));
  return `error máximo ${E.fmt(100 * r.errDiario, 2)} %`;
});
prueba('M6: el motor continuo de lit-Allen1998 queda a menos del 1 % de la tabla', () => { const r = E.reproducirEj37(); exigir(r.errContinuo < 0.01, String(r.errContinuo)); return `error máximo ${E.fmt(100 * r.errContinuo, 2)} %`; });
prueba('M6: cacao de la Tabla 22 (p = 0,30 y Zr = 0,7 m) da θ* = 0,246', () => { const p = E.defaults('lit-Allen1998'); exigir(Math.abs(p.ths - 0.246) < 1e-12 && p.Zr === 700 && p.pdep === 0.3, 'parámetros'); });
prueba('M6: la cita y el .bib están completos', () => { const L = json('literatura'), b = fs.readFileSync(path.join(P3, 'literatura/referencia.bib'), 'utf8'); exigir(L.cita_apa.includes('(1998)') && L.identificador.includes('92-5-104219-5') && b.includes('92-5-104219-5') && b.includes('10.1016/S0309-1708(01)00005-7'), 'faltan datos'); exigir(L.equivalencias.length >= 5, 'equivalencias'); });

// P3.4 · métricas
prueba('M7: metricas.json tiene las cuatro métricas para todas las versiones', () => {
  const M = json('metricas'); for (const id of E.opciones()) { const v = M.versiones[id]; exigir(v, 'falta ' + id); exigir(v.error.valor !== null && v.tiempo.t95_s >= v.tiempo.t50_s && v.tiempo.n === 20 && v.robustez.R >= 0 && v.robustez.R <= 1 && 'confianza_1a5' in v.utilidad, id); }
});
prueba('M7: lo guardado se reproduce al volver a simular', () => {
  const M = json('metricas'), p = Object.assign(E.defaults('v0'), M.versiones.v0.utilidad.decision_minima), q = Object.assign(E.defaults('lit-Allen1998'), M.versiones.v0.utilidad.decision_minima);
  exigir(E.fraccionEstres(E.simular('v0', p, { tf: 1825 }), p) < 0.01, 'v0'); const d = 365 * E.fraccionEstres(E.simular('lit-Allen1998', q, { tf: 1825 }), q); exigir(Math.abs(d - M.versiones.v0.utilidad.arrepentimiento['lit-Allen1998']) < 0.1, String(d)); return `${E.fmt(d, 1)} días de estrés al año`;
});
prueba('M7: semáforos y versión trivial conocida', () => {
  const U = json('metricas').umbrales, s = M7.semaforo; exigir(s('robustez', 0.9, U) === 'verde' && s('robustez', 0.89, U) === 'ambar' && s('robustez', 0.69, U) === 'rojo' && s('error', 0.02, U) === 'rojo' && s('utilidad', null, U) === 'ambar', 'semáforo');
  const e = M7.ejes({ error: { valor: 0 }, tiempo: { t50_s: 0 }, robustez: { R: 1 }, utilidad: { confianza_1a5: 5 } }, U); exigir(Object.values(e).every(x => x === 1), 'la versión perfecta debe dar 1 en los cuatro ejes');
});
prueba('M7: la confianza simulada se declara en pantalla y nunca queda en verde', () => {
  const M = json('metricas'), C = json('confianza'); exigir(JSON.stringify(M.confianza) === JSON.stringify(C), 'confianza.json y metricas.json no coinciden');
  exigir(M7.semaforo('utilidad', 5, M.umbrales, true) === 'ambar' && M7.semaforo('utilidad', 5, M.umbrales) === 'verde', 'semáforo');
  if (C.simulada) { const h = M7.panel(M); exigir(h.includes(C.aviso) && h.split('SIMULADA').length > E.opciones().length, 'falta el aviso'); exigir(json('trl').actual < 4, 'una nota simulada no sube el TRL'); }
  return `${C.valor_1a5} de 5${C.simulada ? ' simulada' : ''}`;
});

// P3.5 · TRL
prueba('M8: cada nivel declarado enlaza a un archivo que existe', () => { const T = json('trl'); for (let k = 1; k <= T.actual; k++) { exigir(T.evidencia[k] && T.evidencia[k].length, 'nivel ' + k); } [...Object.values(T.evidencia).flat(), ...T.avance_siguiente].forEach(e => exigir(fs.existsSync(path.join(raiz, e.enlace)), e.enlace)); return `TRL ${T.actual}`; });
prueba('M8: dos hitos con criterio, fecha, riesgo y recurso', () => { const T = json('trl'); exigir(T.hitos.length === 2 && T.hitos.every(h => h.trl > T.actual && h.criterio && /^\d{4}-\d\d-\d\d$/.test(h.fecha) && h.riesgo && h.recurso), 'hitos'); });

// Tablero publicado
prueba('El index.html publicado corresponde a los datos y módulos actuales', () => exigir(fs.readFileSync(path.join(P3, 'index.html'), 'utf8') === construir(), 'correr node scripts/construir.js'));

console.log(`${ok}/${total} pruebas pasan`);
process.exit(ok === total ? 0 : 1);
