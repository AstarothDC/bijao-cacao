// M1 · Cabecera de Identidad y Propósito (P3.1). Todo sale de identidad.json, trl.json y las pruebas.
(function (root) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const min = s => esc(s.charAt(0).toLowerCase() + s.slice(1));
  function cabecera(id, trl, modeloSemver) {
    const [a, ...b] = id.dashboard.split(' ');
    return `<div class="txt"><div class="nom">${esc(a)} <span>${esc(b.join(' '))}</span></div>
      <div class="dec">Para <b>${min(id.usuario)}</b><br>Decide <b>${min(id.decision)}</b>, ${esc(id.horizonte)}</div>
      <div class="sub">${esc(id.proposito)}</div></div>
      <div class="badges"><span class="badge" id="bVer">${esc(id.modelo)} ${esc(modeloSemver)}</span><span class="badge">Tablero ${esc(id.tablero_version)}</span>
      <a class="badge trl" href="#m8">TRL ${trl.actual} · meta ${trl.hitos[0].trl}</a><span class="badge" id="bVerif">Verificando ×2…</span></div>`;
  }
  const api = { cabecera };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.M1 = api;
})(this);
