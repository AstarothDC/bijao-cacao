// M8 · Roadmap TRL (P3.5). Todo sale de trl.json.
(function (root) {
  function panel(T) {
    const en = e => `<a href="../${e.enlace}">${e.que}</a>`, metas = T.hitos.map(h => h.trl);
    const paso = (n, i) => {
      const k = i + 1, clase = k < T.actual ? 'hecho' : k === T.actual ? 'actual' : metas.includes(k) ? 'meta' : '';
      return `<div class="${clase}"><b>TRL ${k}</b><br>${n}${k === T.actual ? '<br>estoy aquí' : metas.includes(k) ? `<br>hito ${metas.indexOf(k) + 1}` : ''}</div>`;
    };
    return `<div class="trl">${T.escalera.map(paso).join('')}</div>
    <div class="grid2"><div><h3>Evidencia del nivel actual</h3><table><tr><th>Nivel</th><th>Evidencia enlazada</th></tr>${Object.keys(T.evidencia).map(k => `<tr><td>TRL ${k}</td><td>${T.evidencia[k].map(en).join('<br>')}</td></tr>`).join('')}</table></div>
    <div><h3>Camino a TRL ${T.hitos[0].trl}</h3><table><tr><th>Evidencia</th><th>Estado</th></tr>${T.avance_siguiente.map(a => `<tr><td>${en(a)}</td><td class="${a.listo ? 'ok' : 'pend'}">${a.listo ? 'lista' : 'pendiente'}</td></tr>`).join('')}</table></div></div>
    <h3>Los dos hitos siguientes</h3><table><tr><th>Hito</th><th>Entregable</th><th>Criterio</th><th>Fecha</th><th>Riesgo y plan B</th><th>Recurso</th></tr>${T.hitos.map(h => `<tr><td><b>TRL ${h.trl}</b></td><td>${h.entregable}</td><td>${h.criterio}</td><td>${h.fecha}</td><td>${h.riesgo}</td><td>${h.recurso}</td></tr>`).join('')}</table>`;
  }
  const api = { panel };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.M8 = api;
})(this);
