// M6 · Contraste con la literatura (P3.3). Cita y equivalencias desde literatura.json, números desde el núcleo.
(function (root) {
  const E = typeof require !== 'undefined' ? require('../bijao_core.js') : root.BIJAO;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function panel(L, M) {
    const r = E.reproducirEj37(), f = E.fmt, v0 = E.defaults('v0'), fa = E.defaults(L.id), ok = r.errDiario < 0.01 && r.errContinuo < 0.01;
    const seca = p => f(E.diasAnticipacion(0.28, Object.assign({}, p, { P: 0 })), 1);
    const dec = id => { const x = M.versiones[id].utilidad.decision_minima; return `θon = ${f(x.thon, 2)} y u = ${f(x.u, 1)} mm/d`; };
    return `<p class="cita">${esc(L.cita_apa)}</p>
    <p class="nota">${esc(L.identificador)}. ${esc(L.donde)}. <a href="${L.enlace}">Abrir el capítulo</a></p>
    <div class="grid2"><div><h3>Test de reproducción: Ejemplo 37 de FAO-56 (${ok ? 'pasa' : 'falla'})</h3>
    <table><tr><th>Día</th><th>Dr publicado [mm]</th><th>Balance diario [mm]</th><th>Motor continuo [mm]</th></tr>${r.publicado.map((x, i) => `<tr><td>${i + 1}</td><td>${f(x, 1)}</td><td>${f(r.diario[i], 1)}</td><td>${f(r.continuo[i], 1)}</td></tr>`).join('')}</table>
    <p class="nota">Error máximo: <b>${f(100 * r.errDiario, 2)} %</b> con el balance diario y <b>${f(100 * r.errContinuo, 2)} %</b> con el motor continuo (tolerancia 1 %). FAO-56 actualiza el estrés una vez al día y el motor lo hace en cada paso.</p></div>
    <div><h3>Lo que cambia para decidir</h3><table><tr><th></th><th>BIJAO v0</th><th>FAO-56</th></tr>
    <tr><td>Umbral de estrés θ*</td><td>${f(v0.ths, 3)}</td><td>${f(fa.ths, 3)}</td></tr>
    <tr><td>Raíces Zr</td><td>${f(v0.Zr, 0)} mm</td><td>${f(fa.Zr, 0)} mm</td></tr>
    <tr><td>Aviso desde θ = 0,28 sin lluvia</td><td>${seca(v0)} d</td><td>${seca(fa)} d</td></tr>
    <tr><td>Decisión mínima sin estrés</td><td>${dec('v0')}</td><td>${dec(L.id)}</td></tr></table>
    <p>${esc(L.regimen)}</p></div></div>
    <h3>Tabla de equivalencias</h3><table><tr><th>En FAO-56</th><th>Unidad</th><th>En BIJAO</th><th>Unidad</th><th>Supuesto</th></tr>${L.equivalencias.map(e => `<tr><td>${esc(e.articulo)}</td><td>${e.ua}</td><td>${esc(e.mio)}</td><td>${e.um}</td><td>${esc(e.supuesto)}</td></tr>`).join('')}</table>
    <p class="cita nota">${esc(L.segunda_cita)}</p><p class="nota">${esc(L.segunda_nota)}</p>`;
  }
  const api = { panel };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.M6 = api;
})(this);
