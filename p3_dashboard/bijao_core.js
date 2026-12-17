/* BIJAO-Core · núcleo del modelo, registro de versiones (M0) y verificación ×2 (S3*)
   Paquete BIJAO · un paquete M&S 2026-II · PROTOPIA · E12 Dilan Cabas
   Licencia MIT (código). Corre en el navegador (Dashboard) y en Node (tests).

   Ecuación (v0, Modelo Semilla):
     Zr·dθ/dt = P + u·q − ET(θ) − D(θ)
     ET(θ) = ETmax·min(1, max(0, (θ − θw)/(θ* − θw)))
     D(θ)  = k·max(0, θ − θfc)
     q ∈ {0,1}: relé con histéresis (enciende en θon bajando, apaga en θoff subiendo)
*/
(function (root) {
  'use strict';

  // ------------------------------------------------------------------ M0 · registro
  const REGISTRY = {};
  function register(mv) { REGISTRY[mv.id] = mv; return mv; }

  // Tramos compartidos (una sola fuente de la física)
  function ET(th, p) { return p.ETmax * Math.min(1, Math.max(0, (th - p.thw) / (p.ths - p.thw))); }
  function D(th, p) { return p.k * Math.max(0, th - p.thfc); }
  function rhsCubeta(t, th, q, p, Pt) { return (Pt + p.u * q - ET(th, p) - D(th, p)) / p.Zr; }

  // Parámetros: nombre -> [valor, unidad, min, max, etiqueta]
  const P_V0 = {
    P: [2.0, 'mm/d', 0, 8, 'Lluvia efectiva media P'],
    u: [3.0, 'mm/d', 0, 8, 'Lámina de riego u (bomba ON)'],
    thon: [0.20, 'm³/m³', 0.12, 0.30, 'Umbral de encendido θon'],
    thoff: [0.28, 'm³/m³', 0.13, 0.30, 'Umbral de apagado θoff'],
    Zr: [300, 'mm', 150, 1000, 'Profundidad de raíces Zr'],
    ETmax: [4.5, 'mm/d', 2, 7, 'ET máxima del cacao'],
    ths: [0.22, 'm³/m³', 0.14, 0.28, 'Inicio de estrés θ*'],
    thw: [0.12, 'm³/m³', 0.05, 0.18, 'Punto de marchitez θw'],
    thfc: [0.30, 'm³/m³', 0.22, 0.40, 'Capacidad de campo θfc'],
    k: [60, 'mm/d', 5, 500, 'Coeficiente de drenaje k']
  };

  register({
    id: 'v0', semver: '0.1.0', nombre: 'BIJAO-Core v0 · Modelo Semilla',
    ecuaciones: 'Zr·dθ/dt = P + u·q − ET(θ) − D(θ) · lluvia media constante · relé (θon, θoff)',
    supuestos: ['Lluvia efectiva constante (promedio)', 'Suelo franco homogéneo en la zona de raíces',
      'ET lineal bajo θ* y constante encima (Laio et al., 2001)', 'Drenaje lineal sobre θfc', 'Bomba ideal sin retardo'],
    cambios: 'Versión base del Atlas V0 (W1).', fuente: 'propio (Atlas V0, 9 dic 2026)',
    params: P_V0, lluvia: 'media',
    rhs: rhsCubeta
  });

  register({
    id: 'v1', semver: '1.0.0', nombre: 'BIJAO-Core v1 · Lluvia en aguaceros',
    ecuaciones: 'v0 + lluvia como pulsos de Poisson marcados: frecuencia λ [1/d], lámina media α = P/λ [mm] (exponencial)',
    supuestos: ['Los mismos de v0', 'Aguaceros independientes (Poisson) con lámina exponencial', 'Semilla fija para reproducir'],
    cambios: 'Agrega lluvia en aguaceros con la misma media P. Responde la pregunta de la Ficha T1: ¿se engancha el ciclo de 53 d al ritmo de las lluvias?',
    fuente: 'propio, con la lluvia de Laio et al. (2001)',
    params: Object.assign({}, P_V0, { lam: [0.3, '1/d', 0.05, 1.0, 'Frecuencia de aguaceros λ'], seed: [7, '', 1, 99, 'Semilla'] }),
    lluvia: 'poisson',
    rhs: rhsCubeta
  });

  register({
    id: 'lit-Allen1998', semver: 'externo', nombre: 'Balance FAO-56 (Allen et al., 1998)',
    ecuaciones: 'Ks = (TAW − Dr)/((1 − p)·TAW) bajo RAW · θ* = θfc − p(θfc − θw) · exceso sobre θfc drena en el día · riego al llegar a RAW hasta θfc',
    supuestos: ['Cacao: Zr = 0,7 a 1,0 m y p = 0,30 (Tabla 22 de FAO-56)', 'Drenaje casi inmediato sobre capacidad de campo (k grande)',
      'Regla de riego clásica: θon = θ*, θoff = θfc'],
    externa: true,
    cambios: 'Versión externa para contraste (M6). Reproduce el Ejemplo 37 de FAO-56.',
    fuente: 'Allen, R. G., Pereira, L. S., Raes, D., & Smith, M. (1998). Crop evapotranspiration: Guidelines for computing crop water requirements (FAO Irrigation and Drainage Paper 56). FAO, Roma.',
    params: Object.assign({}, P_V0, {
      Zr: [700, 'mm', 150, 1000, 'Profundidad de raíces Zr (FAO-56)'],
      pdep: [0.30, '', 0.1, 0.7, 'Fracción de agotamiento p (FAO-56)'],
      k: [500, 'mm/d', 5, 500, 'Drenaje (casi inmediato)']
    }),
    derivar: function (p) { p.ths = p.thfc - p.pdep * (p.thfc - p.thw); if (p.reglaFAO !== false) { p.thon = p.ths; p.thoff = p.thfc; } return p; },
    lluvia: 'media',
    rhs: rhsCubeta
  });

  function defaults(id) {
    const mv = REGISTRY[id], p = {};
    for (const k in mv.params) p[k] = mv.params[k][0];
    return mv.derivar ? mv.derivar(p) : p;
  }

  // ------------------------------------------------------------------ Lluvia
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function aguaceros(p, tf) {
    const rnd = mulberry32(Math.round(p.seed || 7)), ev = []; let t = 0;
    const alfa = p.P / p.lam;
    while (true) { t += -Math.log(1 - rnd()) / p.lam; if (t > tf) break; ev.push([t, -alfa * Math.log(1 - rnd())]); }
    return ev;
  }

  // ------------------------------------------------------------------ Simulador híbrido
  // RK4 con paso h; cada conmutación del relé se localiza por bisección dentro del paso.
  function simular(id, p, opt) {
    opt = Object.assign({ th0: 0.26, q0: 0, tf: 365, h: 0.05, tolEv: 1e-12 }, opt || {}); // tolEv: tolerancia [d] para ubicar la conmutación
    const mv = REGISTRY[id], f = mv.rhs, h = opt.h;
    const ev = mv.lluvia === 'poisson' ? aguaceros(p, opt.tf) : [];
    const Pm = mv.lluvia === 'poisson' ? 0 : p.P;
    let t = 0, th = opt.th0, q = opt.q0, ie = 0;
    if (q === 0 && th <= p.thon) q = 1;
    if (q === 1 && th >= p.thoff) q = 0;
    const T = [t], TH = [th], Q = [q], sw = [];
    function paso(th, q, s) {
      const k1 = f(t, th, q, p, Pm), k2 = f(t, th + s / 2 * k1, q, p, Pm), k3 = f(t, th + s / 2 * k2, q, p, Pm), k4 = f(t, th + s * k3, q, p, Pm);
      return th + s / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
    }
    function g(x, q) { return q === 0 ? x - p.thon : x - p.thoff; } // función de evento
    let n = 0;
    while (t < opt.tf - 1e-12 && n < 2e6) {
      n++;
      let s = Math.min(h, opt.tf - t);
      if (ie < ev.length && ev[ie][0] < t + s) s = Math.max(ev[ie][0] - t, 0);
      let x = paso(th, q, s);
      const cruza = q === 0 ? (g(th, 0) > 0 && g(x, 0) <= 0) : (g(th, 1) < 0 && g(x, 1) >= 0);
      if (cruza) {
        let a = 0, b = s;
        for (let i = 0; i < 60 && b - a > opt.tolEv; i++) { const m = (a + b) / 2; const xm = paso(th, q, m); const c = q === 0 ? g(xm, 0) <= 0 : g(xm, 1) >= 0; if (c) b = m; else a = m; }
        x = paso(th, q, b); t += b; th = x; T.push(t); TH.push(th); Q.push(q);
        q = 1 - q; sw.push(t); T.push(t); TH.push(th); Q.push(q);
        continue;
      }
      t += s; th = x;
      if (ie < ev.length && Math.abs(ev[ie][0] - t) < 1e-9) {
        T.push(t); TH.push(th); Q.push(q);
        th = Math.min(0.45, th + ev[ie][1] / p.Zr); ie++;
        if (q === 1 && th >= p.thoff) { q = 0; sw.push(t); }
      }
      T.push(t); TH.push(th); Q.push(q);
    }
    return { T, TH, Q, sw, eventos: ev };
  }

  // ------------------------------------------------------------------ Vía analítica (v0)
  function thEq(P, p) {
    if (P < p.ETmax) return p.thw + (p.ths - p.thw) * Math.max(P, 0) / p.ETmax;
    if (P > p.ETmax) return p.thfc + (P - p.ETmax) / p.k;
    return NaN; // meseta degenerada
  }
  function periodoAnalitico(p) {
    const tau = p.Zr * (p.ths - p.thw) / p.ETmax;
    const te1 = thEq(p.P, p), te2 = p.thw + (p.ths - p.thw) * (p.P + p.u) / p.ETmax;
    const r = { T: NaN, Toff: NaN, Ton: NaN, Tstress: NaN };
    if (!(p.P < p.ETmax) || p.thon <= te1 || p.P + p.u <= p.ETmax || p.thoff > p.thfc) return r;
    if (p.thon < p.ths) {
      r.Toff = p.Zr * (p.thoff - p.ths) / (p.ETmax - p.P) + tau * Math.log((p.ths - te1) / (p.thon - te1));
      r.Ton = tau * Math.log((te2 - p.thon) / (te2 - p.ths)) + p.Zr * (p.thoff - p.ths) / (p.P + p.u - p.ETmax);
      r.Tstress = tau * Math.log((p.ths - te1) / (p.thon - te1)) + tau * Math.log((te2 - p.thon) / (te2 - p.ths));
    } else {
      r.Toff = p.Zr * (p.thoff - p.thon) / (p.ETmax - p.P);
      r.Ton = p.Zr * (p.thoff - p.thon) / (p.P + p.u - p.ETmax);
      r.Tstress = 0;
    }
    r.T = r.Toff + r.Ton; return r;
  }
  // Días de anticipación: tiempo para bajar desde θa hasta θ* sin riego (meseta, ET constante)
  function diasAnticipacion(tha, p) {
    if (p.P >= p.ETmax) return Infinity;
    if (tha <= p.ths) return 0;
    let t = 0, th = tha;
    if (th > p.thfc) { // tramo de drenaje: exponencial hacia el equilibrio virtual
      const a = (p.ETmax - p.P) / p.k; // θfc − θ_virtual
      t += p.Zr / p.k * Math.log((th - p.thfc + a) / a); th = p.thfc;
    }
    return t + p.Zr * (th - p.ths) / (p.ETmax - p.P);
  }

  // Período numérico: promedio de los últimos ciclos completos
  function periodoNumerico(id, p, opt) {
    const r = simular(id, p, Object.assign({ tf: 2000 }, opt || {}));
    const on = []; // instantes de encendido
    for (let i = 1; i < r.T.length; i++) if (r.Q[i] === 1 && r.Q[i - 1] === 0) on.push(r.T[i]);
    if (on.length < 4) return NaN;
    const k = on.length; return (on[k - 1] - on[k - 4]) / 3;
  }

  // Fracción de tiempo en estrés (θ < θ*) en la segunda mitad de la corrida
  function fraccionEstres(r, p) {
    let tot = 0, es = 0; const t0 = r.T[r.T.length - 1] / 2;
    for (let i = 1; i < r.T.length; i++) { if (r.T[i] < t0) continue; const dt = r.T[i] - r.T[i - 1]; tot += dt; if ((r.TH[i] + r.TH[i - 1]) / 2 < p.ths) es += dt; }
    return tot > 0 ? es / tot : 0;
  }
  function conteoConmutaciones(r) { return r.sw.length; }

  // ------------------------------------------------------------------ S3* · verificación ×2 y artefactos
  function verificar() {
    const p = defaults('v0'), out = [];
    const add = (nombre, ok, detalle) => out.push({ nombre, ok, detalle });
    // (1) período analítico frente a numérico
    const Ta = periodoAnalitico(p).T, Tn = periodoNumerico('v0', p);
    const e1 = Math.abs(Tn - Ta) / Ta;
    add('Período del ciclo ×2 (analítico vs numérico)', e1 < 1e-3, `analítico ${fmt(Ta, 3)} d · numérico ${fmt(Tn, 3)} d · error ${fmt(100 * e1, 3)} %`);
    // (2) equilibrio seco: con θon bajo el equilibrio la bomba no enciende
    const p2 = Object.assign({}, p, { thon: 0.13 });
    const r2 = simular('v0', p2, { tf: 400, th0: 0.25 }), the = thEq(p.P, p);
    const e2 = Math.abs(r2.TH[r2.TH.length - 1] - the);
    add('Equilibrio seco ×2 (θeq analítico vs numérico)', e2 < 1e-4, `θeq = ${fmt(the, 4)} · numérico ${fmt(r2.TH[r2.TH.length - 1], 4)}`);
    // (3) paso h y h/2
    const Th = periodoNumerico('v0', p, { h: 0.1 }), Th2 = periodoNumerico('v0', p, { h: 0.05 });
    add('Paso h y h/2 dan el mismo período', Math.abs(Th - Th2) / Th2 < 1e-3, `h = 0,1 → ${fmt(Th, 3)} d · h = 0,05 → ${fmt(Th2, 3)} d`);
    // (4) tres condiciones iniciales
    const Ts = [0.15, 0.25, 0.29].map(c => periodoNumerico('v0', p, { th0: c }));
    add('Tres condiciones iniciales, mismo ciclo', Math.max(...Ts) - Math.min(...Ts) < 0.05, Ts.map(x => fmt(x, 2)).join(' · ') + ' d');
    // (5) barrido de ida y vuelta en θon (no hay biestabilidad en este corte)
    const grid = []; for (let x = 0.17; x <= 0.215; x += 0.005) grid.push(x);
    let maxd = 0;
    const ida = grid.map(x => periodoNumerico('v0', Object.assign({}, p, { thon: x }), { th0: 0.29 }));
    const vuelta = grid.slice().reverse().map(x => periodoNumerico('v0', Object.assign({}, p, { thon: x }), { th0: 0.16, q0: 1 })).reverse();
    ida.forEach((v, i) => { maxd = Math.max(maxd, Math.abs(v - vuelta[i])); });
    add('Barrido de ida y vuelta en θon', maxd < 0.05, `diferencia máxima ${fmt(maxd, 3)} d en ${grid.length} puntos`);
    // (6) valor crítico P = ETmax: la meseta separa las dos ramas
    const izq = thEq(p.ETmax - 1e-6, p), der = thEq(p.ETmax + 1e-6, p);
    add('Salto en P = ETmax (θ* → θfc)', Math.abs(izq - p.ths) < 1e-5 && Math.abs(der - p.thfc) < 1e-5, `θeq(ETmax⁻) = ${fmt(izq, 3)} · θeq(ETmax⁺) = ${fmt(der, 3)}`);
    // (7) días de anticipación analítico frente a numérico
    const L = diasAnticipacion(0.28, Object.assign({}, p, { P: 0 }));
    const r7 = simular('v0', Object.assign({}, p, { P: 0, u: 0 }), { th0: 0.28, tf: 10, h: 0.01 });
    let tn = NaN; for (let i = 1; i < r7.T.length; i++) if (r7.TH[i] <= p.ths) { tn = r7.T[i]; break; }
    add('Días de anticipación ×2 (P = 0, θa = 0,28)', Math.abs(tn - L) < 0.02, `analítico ${fmt(L, 2)} d · numérico ${fmt(tn, 2)} d`);
    // (8) registro: cada versión corre con sus valores por defecto
    let okReg = true; const det = [];
    for (const id in REGISTRY) { const r = simular(id, defaults(id), { tf: 200 }); const bad = r.TH.some(v => !isFinite(v)); okReg = okReg && !bad && r.T.length > 10; det.push(id + (bad ? ' ✗' : ' ✓')); }
    add('Cada versión del registro corre sin error', okReg, det.join(' · '));
    return out;
  }

  // ------------------------------------------------------------------ M7 · métricas
  function metricas(id, p) {
    const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const tiempos = [];
    for (let i = 0; i < 20; i++) { const t0 = now(); simular(id, p, { tf: 365 }); tiempos.push(now() - t0); }
    tiempos.sort((a, b) => a - b);
    // error: sólo tiene vía analítica la lluvia media
    let error = NaN; const pa = periodoAnalitico(p).T;
    if (REGISTRY[id].lluvia === 'media' && isFinite(pa)) error = Math.abs(periodoNumerico(id, p) - pa) / pa;
    // robustez: ±20 % en Zr, ETmax y θ* (27 combinaciones). ¿El umbral θon elegido sigue evitando el estrés?
    let ok = 0, tot = 0;
    for (const fz of [0.8, 1, 1.2]) for (const fe of [0.8, 1, 1.2]) for (const fs of [0.9, 1, 1.1]) {
      const q = Object.assign({}, p, { Zr: p.Zr * fz, ETmax: p.ETmax * fe, ths: p.thw + (p.ths - p.thw) * fs });
      const r = simular(id, q, { tf: 365 }); tot++; if (fraccionEstres(r, q) < 0.01) ok++;
    }
    return { tiempoMs: tiempos[10], error, robustez: ok / tot };
  }

  // ------------------------------------------------------------------ M5 · comparador A/B
  function interpolar(r, t) { // θ(t) lineal entre muestras
    let a = 0, b = r.T.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (r.T[m] <= t) a = m; else b = m; }
    const dt = r.T[b] - r.T[a]; return dt > 0 ? r.TH[a] + (r.TH[b] - r.TH[a]) * (t - r.T[a]) / dt : r.TH[b];
  }
  // Mismos parámetros comunes y misma condición inicial. Lo exclusivo de una versión se devuelve aparte.
  function comparar(A, B, p, opt) {
    opt = Object.assign({ tf: 365, th0: 0.26 }, opt || {});
    const a = REGISTRY[A], b = REGISTRY[B], base = p || defaults(A);
    const de = id => { const q = defaults(id); for (const k in q) if (k in base) q[k] = base[k]; return q; };
    const ra = simular(A, de(A), opt), rb = simular(B, de(B), opt);
    let max = 0, s2 = 0; const N = 2000;
    for (let i = 0; i <= N; i++) { const t = opt.tf * i / N, d = interpolar(ra, t) - interpolar(rb, t); max = Math.max(max, Math.abs(d)); s2 += d * d; }
    const solo = (x, y) => Object.keys(x.params).filter(k => !(k in y.params));
    return { maxAbs: max, rmse: Math.sqrt(s2 / (N + 1)), soloA: solo(a, b), soloB: solo(b, a), ra, rb };
  }
  function opciones() { return Object.keys(REGISTRY); }

  // ------------------------------------------------------------------ M6 · reproducción del Ejemplo 37 de FAO-56
  const FAO_EJ37 = { // tomate en suelo limoso, diez días sin lluvia ni riego (Allen et al., 1998, cap. 8)
    thfc: 0.32, thw: 0.12, Zr: 800, pdep: 0.40, ETc: 6.0, Dr0: 55.0,
    Ks: [1.00, 1.00, 0.97, 0.91, 0.85, 0.80, 0.75, 0.70, 0.66, 0.62],
    DrFin: [61.0, 67.0, 72.8, 78.3, 83.4, 88.2, 92.6, 96.9, 100.8, 104.5]
  };
  function reproducirEj37() {
    const e = FAO_EJ37, TAW = (e.thfc - e.thw) * e.Zr, RAW = e.pdep * TAW;
    // (a) balance diario de las ecuaciones 84 y 85, igual que la tabla
    const diario = [], Ks = []; let Dr = e.Dr0;
    for (let i = 0; i < 10; i++) { const k = Dr > RAW ? (TAW - Dr) / ((1 - e.pdep) * TAW) : 1; Ks.push(k); Dr += k * e.ETc; diario.push(Dr); }
    // (b) la misma física en tiempo continuo, con el motor de la versión lit-Allen1998
    const q = defaults('lit-Allen1998');
    Object.assign(q, { thfc: e.thfc, thw: e.thw, Zr: e.Zr, pdep: e.pdep, ETmax: e.ETc, P: 0, u: 0 }); REGISTRY['lit-Allen1998'].derivar(q); q.thon = -1; q.thoff = 1;
    const r = simular('lit-Allen1998', q, { th0: e.thfc - e.Dr0 / e.Zr, tf: 10, h: 0.01 });
    const continuo = e.DrFin.map((_, i) => (e.thfc - interpolar(r, i + 1)) * e.Zr);
    const erel = v => Math.max(...v.map((x, i) => Math.abs(x - e.DrFin[i]) / e.DrFin[i]));
    return { TAW, RAW, publicado: e.DrFin, KsPub: e.Ks, Ks, diario, continuo, errDiario: erel(diario), errContinuo: erel(continuo) };
  }

  function fmt(x, d) { if (!isFinite(x)) return '—'; return x.toFixed(d).replace('.', ','); }

  const API = { REGISTRY, register, defaults, simular, thEq, periodoAnalitico, periodoNumerico, diasAnticipacion,
    fraccionEstres, conteoConmutaciones, verificar, metricas, comparar, opciones, interpolar, reproducirEj37, FAO_EJ37, ET, D, fmt };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.BIJAO = API;
})(typeof window !== 'undefined' ? window : this);
