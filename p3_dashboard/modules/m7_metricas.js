// M7 · Métricas de desempeño (P3.4). Solo muestra lo que está en metricas.json. null = «por calcular» en ámbar.
(function (root) {
  const fmt = (x, d) => x === null || x === undefined ? null : x.toFixed(d).replace('.', ',');
  const color = { verde: '#2F6B3B', ambar: '#E0A526', rojo: '#B23A48' }, nombre = { verde: 'verde', ambar: 'ámbar', rojo: 'rojo' };
  // Una confianza simulada nunca llega a verde.
  function semaforo(tipo, v, U, simulada) {
    if (v === null || v === undefined) return 'ambar';
    if (tipo === 'error') return v < U.error ? 'verde' : 'rojo';
    if (tipo === 'tiempo') return v < U.tiempo_s ? 'verde' : 'rojo';
    if (tipo === 'robustez') return v >= U.R_verde ? 'verde' : v >= U.R_ambar ? 'ambar' : 'rojo';
    return v >= 4 && !simulada ? 'verde' : v >= 3 ? 'ambar' : 'rojo';
  }
  // Ejes de 0 (malo) a 1 (bueno). Error y tiempo se invierten con su umbral. Utilidad = confianza / 5.
  function ejes(v, U) {
    const inv = (x, u) => x === null ? null : 1 - Math.min(1, x / u), c = v.utilidad.confianza_1a5;
    return { error: inv(v.error.valor, U.error), tiempo: inv(v.tiempo.t50_s, U.tiempo_s), robustez: v.robustez.R, utilidad: c === null ? null : c / 5 };
  }
  const estilo = { v0: ['#8A8178', ''], v1: ['#1F6F8B', ''] }, est = id => estilo[id] || ['#A34E00', '6 4'];
  function radar(M) {
    const cx = 190, cy = 150, R = 105, dir = { error: [0, -1], tiempo: [1, 0], robustez: [0, 1], utilidad: [-1, 0] }, K = Object.keys(dir);
    const xy = (k, r) => [cx + dir[k][0] * R * r, cy + dir[k][1] * R * r], poli = f => K.map(k => xy(k, f(k)).map(v => v.toFixed(1)).join(',')).join(' ');
    const falta = Object.values(M.versiones).some(v => v.utilidad.confianza_1a5 === null), sim = Object.values(M.versiones).some(v => v.utilidad.confianza_simulada);
    let s = '<svg viewBox="0 0 380 330" role="img" aria-label="Radar de desempeño">';
    for (const r of [0.25, 0.5, 0.75, 1]) s += `<polygon points="${poli(() => r)}" fill="none" stroke="#D8CBB4"/>`;
    for (const k of K) { const [x, y] = xy(k, 1); s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#D8CBB4"/>`; }
    for (const id in M.versiones) { const e = ejes(M.versiones[id], M.umbrales), [c, d] = est(id); s += `<polygon points="${poli(k => e[k] === null ? 0 : e[k])}" fill="${c}" fill-opacity=".08" stroke="${c}" stroke-width="2.4" stroke-dasharray="${d}"/>`; }
    s += `<g font-family="Arial" font-size="13" fill="#24170F"><text x="190" y="36" text-anchor="middle">Error</text><text x="302" y="154">Tiempo</text><text x="190" y="274" text-anchor="middle">Robustez</text><text x="78" y="146" text-anchor="end">Utilidad</text>${falta || sim ? `<text x="78" y="162" text-anchor="end" font-size="11" fill="#A34E00">${falta ? 'por calcular' : 'simulada'}</text>` : ''}</g><g font-family="Arial" font-size="12" fill="#24170F">`;
    Object.keys(M.versiones).forEach((id, i) => { const [c, d] = est(id), x = 60 + i * 80; s += `<line x1="${x}" y1="306" x2="${x + 24}" y2="306" stroke="${c}" stroke-width="3" stroke-dasharray="${d}"/><text x="${x + 30}" y="310">${id}</text>`; });
    return s + '</g></svg>';
  }
  function panel(M) {
    const V = M.versiones, ids = Object.keys(V), U = M.umbrales, D = M.decision_recomendada, S = M.sensibilidad_dias_aviso;
    const celda = (tipo, v, txt, nota, sim) => { const s = semaforo(tipo, v, U, sim); return `<td><span class="punto" style="background:${color[s]}"></span><b>${txt === null ? 'por calcular' : txt}</b> <small>(${nombre[s]})</small><br><small>${nota}</small></td>`; };
    const pct = x => x < 1e-4 ? 'menor a 0,01 %' : fmt(100 * x, 2) + ' %';
    const fila = (t, def, um, fn) => `<tr><td><b>${t}</b><br><small>${def}</small></td><td>${um}</td>${ids.map(fn).join('')}</tr>`;
    const rojos = ids.filter(i => semaforo('robustez', V[i].robustez.R, U) === 'rojo');
    return `<div class="metr"><div><table><tr><th>Métrica</th><th>Umbral</th>${ids.map(i => `<th>${i}</th>`).join('')}</tr>
    ${fila('Error', '¿Cuánto se equivoca?', 'menor a 1 %', i => celda('error', V[i].error.valor, pct(V[i].error.valor), V[i].error.def))}
    ${fila('Tiempo', 'Mediana de 20 corridas de 365 d', 'menor a 1 s', i => celda('tiempo', V[i].tiempo.t50_s, fmt(1000 * V[i].tiempo.t50_s, 2) + ' ms', 'Percentil 95: ' + fmt(1000 * V[i].tiempo.t95_s, 2) + ' ms'))}
    ${fila('Robustez R', 'Fracción de casos donde la recomendación se sostiene', 'verde desde 0,9<br>ámbar desde 0,7', i => celda('robustez', V[i].robustez.R, fmt(V[i].robustez.R, 2), `N = ${V[i].robustez.N}. Pruebas numéricas: ${fmt(V[i].robustez.R_numerica, 2)}. Parámetros ±20 %: ${fmt(V[i].robustez.R_parametros, 2)}`))}
    ${fila('Utilidad', 'Confianza de quien decide, de 1 a 5', 'verde desde 4', i => celda('utilidad', V[i].utilidad.confianza_1a5, V[i].utilidad.confianza_1a5 === null ? null : fmt(V[i].utilidad.confianza_1a5, 0) + ' de 5' + (V[i].utilidad.confianza_simulada ? ' SIMULADA' : ''), `Decisión mínima: θon = ${fmt(V[i].utilidad.decision_minima.thon, 2)} y u = ${fmt(V[i].utilidad.decision_minima.u, 1)} mm/d`, V[i].utilidad.confianza_simulada))}
    </table></div><div>${radar(M)}</div></div>
    ${rojos.map(i => `<div class="aviso"><b>En rojo:</b> con ${i} la recomendación se sostiene en ${fmt(100 * V[i].robustez.R, 0)} % de los casos. La decisión depende de parámetros que todavía son supuestos (θ*, Zr y ETmax). Se corrige con datos de campo (hito TRL 5).</div>`).join('')}
    ${M.confianza && M.confianza.simulada ? `<div class="aviso" style="border-left-color:#E0A526;background:#FBF3DF"><b>Utilidad ${M.confianza.valor_1a5} de 5. ${M.confianza.aviso}</b><br>${M.confianza.persona}: «${M.confianza.justificacion}» ${M.confianza.alcance}</div>` : ''}
    <p><b>Conclusión que se prueba:</b> ${M.conclusion}. Decisión: θon = ${fmt(D.thon, 2)} y u = ${fmt(D.u, 1)} mm/d. ${M.como_se_eligio}</p>
    <div class="grid2"><div><h3>Utilidad: días de estrés al año si me equivoco de versión</h3><table><tr><th>Uso la decisión de</th>${ids.map(i => `<th>y la realidad es ${i}</th>`).join('')}</tr>${ids.map(a => `<tr><td>${a}</td>${ids.map(b => `<td>${a === b ? '·' : fmt(V[a].utilidad.arrepentimiento[b], 0) + ' d'}</td>`).join('')}</tr>`).join('')}</table><p class="nota">Cada versión recomienda una decisión distinta (∆d = 1).</p></div>
    <div><h3>Sensibilidad de los días de aviso</h3><table><tr><th>Parámetro</th><th>−20 %</th><th>Base</th><th>+20 %</th></tr>${[['ths', 'Umbral de estrés θ*'], ['Zr', 'Raíces Zr'], ['ETmax', 'ETmax']].map(([k, t]) => `<tr><td>${t}</td><td>${fmt(S[k][0], 1)} d</td><td>${fmt(S.base, 1)} d</td><td>${fmt(S[k][1], 1)} d</td></tr>`).join('')}</table><p class="nota">Desde ${S.desde}. El dato que más pesa es θ*.</p></div></div>
    <p class="nota">Calculado el ${M.fecha} con <code>${M.script}</code> en ${M.equipo}.</p>`;
  }
  const api = { panel, radar, ejes, semaforo };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.M7 = api;
})(this);
