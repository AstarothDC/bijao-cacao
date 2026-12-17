// M5 · Selector y comparador de versiones (P3.2). La lista sale solo del registro M0.
(function (root) {
  const E = typeof require !== 'undefined' ? require('../bijao_core.js') : root.BIJAO;
  const opciones = () => E.opciones();
  const selector = sel => opciones().map(id => `<option value="${id}"${id === sel ? ' selected' : ''}>${E.REGISTRY[id].nombre}</option>`).join('');
  const comparar = (a, b, p, opt) => E.comparar(a, b, p, opt);
  function tabla(a, b, c) {
    const A = E.REGISTRY[a], B = E.REGISTRY[b];
    const fila = (t, x, y) => `<tr><th>${t}</th><td>${x}</td><td>${y}</td></tr>`;
    const solo = (l, v) => l.length ? l.map(k => `${v.params[k][4]} = ${String(v.params[k][0]).replace('.', ',')} ${v.params[k][1]}`).join('<br>') : 'ninguno';
    const tit = v => `<b>${v.nombre}</b> <code>${v.id} · ${v.semver}</code>`;
    return `<table class="cmp">${fila('Versión', tit(A), tit(B))}${fila('Ecuaciones', A.ecuaciones, B.ecuaciones)}${fila('Por qué existe', A.cambios, B.cambios)}${fila('Solo en esta versión', solo(c.soloA, A), solo(c.soloB, B))}${fila('Fuente', A.fuente, B.fuente)}</table>
      <p class="nota">Mismos parámetros comunes (los de la versión A) y misma condición inicial (θ = 0,26). Diferencia máxima de θ: <b>${E.fmt(c.maxAbs, 4)}</b>. RMSE entre versiones: <b>${E.fmt(c.rmse, 4)}</b> m³/m³.</p>`;
  }
  const api = { opciones, selector, comparar, tabla };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.M5 = api;
})(this);
