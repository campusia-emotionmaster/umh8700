/* ══ Retos de los 6 laboratorios de umh8700: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const lst = (arr, d = 0) => { const f = x => Number(x).toFixed(d); return {es: arr.map(x => f(x).replace('.', ',')).join('; '), en: arr.map(f).join(', '), pt: arr.map(x => f(x).replace('.', ',')).join('; ')}; };
const lstPc = arr => { const f = x => String(x); return {es: arr.map(x => f(x).replace('.', ',') + ' %').join('; '), en: arr.map(x => f(x) + ' %').join(', '), pt: arr.map(x => f(x).replace('.', ',') + ' %').join('; ')}; };
const pcn = (x, d = null) => { const f = fx(x, d === null ? (Number.isInteger(x) ? 0 : 1) : d); return {es: f.es + ' %', en: f.en + ' %', pt: f.pt + ' %'}; };
const mulx = x => { const f = fx(x, 1); return {es: '×' + f.es, en: '×' + f.en, pt: '×' + f.pt}; };
const letras = ['A', 'B', 'C'];


/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {rnpv: ['ingreso', 'vp', 'rnpv', 'posmin'], compara: ['arr', 'nnt', 'rel', 'lhh'], coste: ['qaly', 'icer', 'nmb', 'decide'],
  presupuesto: ['tratados', 'bruto', 'neto', 'pct'], precio: ['techo', 'ref', 'neto', 'desc'], incertidumbre: ['icerp', 'prob', 'demin', 'cruza']};
/* tema del programa que trabaja cada plantilla */
const _tm = (t, pl) => Object.fromEntries(['pre', ...pl].map(p => [p, t]));
const TEMA_PL = {rnpv: _tm('A1', PLANTILLAS.rnpv), compara: _tm('A2', PLANTILLAS.compara), coste: _tm('A3', PLANTILLAS.coste), presupuesto: _tm('B1', PLANTILLAS.presupuesto), precio: _tm('B2', PLANTILLAS.precio), incertidumbre: _tm('B3', PLANTILLAS.incertidumbre)};

/* tres cifras significativas con coma o punto según el idioma */
const sig3 = x => { const s = String(+Number(x).toPrecision(3)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const veces = (k, mayor = true) => ({es: `${k} veces ${mayor ? 'mayor' : 'menor'}`, en: `${k} times ${mayor ? 'higher' : 'lower'}`, pt: `${k} vezes ${mayor ? 'maior' : 'menor'}`});
const por = k => ({es: '×' + k, en: '×' + k, pt: '×' + k});
const eligeN = (r, a, n) => mezcla(a, r).slice(0, n);
/* notación científica con coma o punto según el idioma */
const _sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const cient = x => { const [m, e] = Number(x).toExponential(2).split('e'), ms = String(+m), ex = _sup(+e); return {es: `${ms.replace('.', ',')}·10${ex}`, en: `${ms}×10${ex}`, pt: `${ms.replace('.', ',')}·10${ex}`}; };


/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos (tipo, opciones, respuesta, huecos del enunciado y de la solución).
   Las cifras salen siempre de src/nucleo.js. «clave» y «numeros» son lo que el tutor no puede decir. */
const GEN = {
  /* ── 1 · mercado e inversión en I+D ── */
  rnpv: (() => {
    const O = LABS.rnpv.op;
    return {
      pre: r => { const c = elige(r, [50, 80, 100, 120]), vp = elige(r, [400, 600, 800, 1000]);
        return {tipo: 'om', ...om(r, O.dobla, [O.igual, O.mitad, O.mitad_mas]), a: [c, vp, 2 * c], solA: [c, vp, 2 * c, nfr(posMin(vp, c), 1), nfr(posMin(vp, 2 * c), 1)], clave: [O.dobla], numeros: [posMin(vp, c), posMin(vp, 2 * c)], data: {c, vp}}; },
      ingreso: r => { const v = elige(r, [200, 300, 400, 500]), m = elige(r, [20, 25, 30, 40]), x = ingresoNeto(v, m);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: 'M€', a: [v, m], solA: [v, m, nfr(x, 1)], numeros: [x], data: {v, m}}; },
      vp: r => { const f = elige(r, [50, 60, 75, 100, 120]), tr = elige(r, [5, 8, 10]), n = elige(r, [8, 10, 12]), x = vpAnualidad(f, tr, n);
        return {tipo: 'num', ok: x, tolRel: 0.01, tolAbs: 1, unidad: 'M€', a: [f, tr, n], solA: [f, tr, n, nfr(fAnual(tr, n), 3), nfr(x, 1)], numeros: [x], data: {f, tr, n}}; },
      rnpv: r => { const p = elige(r, [10, 15, 20, 25, 30]), vp = elige(r, [400, 600, 800, 1000, 1200]), c = elige(r, [50, 80, 100, 120, 150]), x = rnpvDe(p, vp, c);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: 'M€', a: [p, vp, c], solA: [p, vp, c, nfr(p * vp / 100, 1), nfr(x, 1)], numeros: [x], data: {p, vp, c}}; },
      posmin: r => { const c = elige(r, [60, 100, 120, 150]), vp = elige(r, [600, 800, 1000, 1200]), x = posMin(vp, c);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: '%', a: [c, vp], solA: [c, vp, nfr(x, 1)], numeros: [x], data: {c, vp}}; }
    };
  })(),

  /* ── 2 · riesgo-beneficio absoluto frente a comparativo ── */
  compara: (() => {
    const O = LABS.compara.op;
    const base = (r, difs) => { const rp = elige(r, [30, 40, 50]), rA = rp - elige(r, [15, 20]), dif = elige(r, difs); return {rp, rA, rB: rA + dif, dif}; };
    return {
      pre: r => { const d = base(r, [5, 10]);
        return {tipo: 'om', ...om(r, O.dif, [O.suma, O.igual, O.peor]), a: [d.rp, d.rA, d.rB], solA: [d.rp, d.rA, d.rB, d.rp - d.rA, d.rp - d.rB, d.dif], clave: [O.dif], numeros: [d.dif], data: d}; },
      arr: r => { const rp = elige(r, [30, 40, 50, 60]), rA = rp - elige(r, [5, 10, 15, 20]);
        return {tipo: 'num', ok: rp - rA, tolAbs: 0, unidad: 'puntos', a: [rp, rA], solA: [rp, rA, rp - rA], numeros: [rp - rA], data: {rp, rA}}; },
      nnt: r => { const d = base(r, [2, 4, 5, 10]), n = nntDe(d.dif);
        return {tipo: 'num', ok: n, tolAbs: 0, unidad: '', a: [d.rB, d.rA], solA: [d.rB, d.rA, d.dif, n], numeros: [n], data: d}; },
      rel: r => { const rB = elige(r, [20, 25, 30, 40, 50]), rA = rB - elige(r, [4, 5, 10]), x = rrrDe(rB, rA);
        return {tipo: 'num', ok: x, tolAbs: 0.2, unidad: '%', a: [rB, rA], solA: [rB, rA, nfr(x, 1)], numeros: [x], data: {rB, rA}}; },
      lhh: r => { const arr = elige(r, [5, 10, 20]), ari = elige(r, [1, 2, 5]), x = lhhDe(arr, ari);
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '', a: [arr, ari], solA: [arr, ari, nfr(x, 1)], numeros: [x], data: {arr, ari}}; }
    };
  })(),

  /* ── 3 · coste-efectividad ── */
  coste: (() => {
    const O = LABS.coste.op;
    return {
      pre: r => { const dC = elige(r, [6000, 9000, 12000]), dE = elige(r, [0.3, 0.4, 0.5]), l1 = elige(r, [20000, 30000]), l2 = l1 + 10000, n1 = Math.round(nmbDe(l1, dE, dC)), n2 = Math.round(nmbDe(l2, dE, dC));
        return {tipo: 'om', ...om(r, O.sube, [O.baja, O.igual, O.neg]), a: [dC, nfr(dE, 1), l1, l2], solA: [dC, nfr(dE, 1), l1, l2, n1, n2], clave: [O.sube], numeros: [n1, n2], data: {dC, dE, l1, l2}}; },
      qaly: r => { const anios = elige(r, [2, 4, 5, 10]), uS = elige(r, [0.5, 0.6, 0.7]), du = elige(r, [0.1, 0.2]), uN = Math.round((uS + du) * 100) / 100, x = Math.round(qalyGan(anios, uN, uS) * 1000) / 1000;
        return {tipo: 'num', ok: x, tolAbs: 0.01, unidad: '', a: [anios, nfr(uN, 2), nfr(uS, 2)], solA: [anios, nfr(uN, 2), nfr(uS, 2), nfr(x, 2)], numeros: [x], data: {anios, uN, uS}}; },
      icer: r => { const dC = elige(r, [6000, 9000, 12000, 15000, 24000]), dE = elige(r, [0.2, 0.3, 0.4, 0.5, 0.6]), x = icerDe(dC, dE);
        return {tipo: 'num', ok: x, tolRel: 0.01, tolAbs: 5, unidad: '€', a: [dC, nfr(dE, 1)], solA: [dC, nfr(dE, 1), nfr(x, 0)], numeros: [x], data: {dC, dE}}; },
      nmb: r => { const dC = elige(r, [5000, 7500, 11000, 14000]), dE = elige(r, [0.2, 0.3, 0.4, 0.5]), l = elige(r, [20000, 30000, 50000]), x = Math.round(nmbDe(l, dE, dC));
        return {tipo: 'num', ok: x, tolAbs: 5, unidad: '€', a: [dC, nfr(dE, 1), l], solA: [dC, nfr(dE, 1), l, x], numeros: [x], data: {dC, dE, l}}; },
      decide: r => { const l = elige(r, [20000, 30000, 50000]), cat = elige(r, ['ce', 'nce', 'dom', 'domd']); let dC, dE;
        if (cat === 'ce') { dE = elige(r, [0.2, 0.3, 0.4, 0.5]); dC = Math.round(l * dE * elige(r, [0.5, 0.8])); }
        else if (cat === 'nce') { dE = elige(r, [0.2, 0.3, 0.4, 0.5]); dC = Math.round(l * dE * elige(r, [1.25, 1.5, 2])); }
        else if (cat === 'dom') { dE = elige(r, [0.2, 0.3, 0.4]); dC = -elige(r, [2000, 5000]); }
        else { dE = -elige(r, [0.2, 0.3]); dC = elige(r, [3000, 6000]); }
        return {tipo: 'om', ...om(r, O[cat], ['ce', 'nce', 'dom', 'domd'].filter(k => k !== cat).map(k => O[k])), a: [dC, nfr(dE, 1), l], solA: [dC, nfr(dE, 1), l, O[cat]], clave: [O[cat]], numeros: [], data: {dC, dE, l, cat}}; }
    };
  })(),

  /* ── 4 · impacto presupuestario ── */
  presupuesto: (() => {
    const O = LABS.presupuesto.op;
    return {
      pre: r => { const u = elige(r, [10, 15, 20, 25]), n1 = costeNeto(10000 * u / 100, 10000, 3000, 60);
        return {tipo: 'om', ...om(r, O.dobla, [O.menos, O.igual, O.baja]), a: [u, nfr(n1, 2)], solA: [u, nfr(n1, 2), nfr(2 * n1, 2)], clave: [O.dobla], numeros: [n1, 2 * n1], data: {u, n1}}; },
      tratados: r => { const e = elige(r, [2000, 5000, 10000, 20000]), u = elige(r, [10, 20, 30, 40]), x = tratadosDe(e, u);
        return {tipo: 'num', ok: x, tolAbs: 0, unidad: '', a: [e, u], solA: [e, u, x], numeros: [x], data: {e, u}}; },
      bruto: r => { const t = elige(r, [500, 800, 1000, 2000, 4000]), c = elige(r, [5000, 8000, 10000, 12000]), x = costeBruto(t, c);
        return {tipo: 'num', ok: x, tolAbs: 0.02, unidad: 'M€', a: [t, c], solA: [t, c, t * c, nfr(x, 2)], numeros: [x], data: {t, c}}; },
      neto: r => { const t = elige(r, [500, 1000, 2000]), cn = elige(r, [8000, 10000, 12000]), ce = elige(r, [2000, 3000, 4000]), d = elige(r, [50, 60, 80]), x = costeNeto(t, cn, ce, d), ah = ce * d / 100;
        return {tipo: 'num', ok: x, tolAbs: 0.02, unidad: 'M€', a: [t, cn, ce, d], solA: [t, cn, ce, d, nfr(ah, 0), nfr(cn - ah, 0), nfr(x, 2)], numeros: [x], data: {t, cn, ce, d}}; },
      pct: r => { const n = elige(r, [3, 6, 9, 12]), b = elige(r, [60, 120, 200, 300]), x = pctPresup(n, b);
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '%', a: [n, b], solA: [n, b, nfr(x, 2)], numeros: [x], data: {n, b}}; }
    };
  })(),

  /* ── 5 · precio y reembolso ── */
  precio: (() => {
    const O = LABS.precio.op;
    return {
      pre: r => { const l = elige(r, [10000, 12000, 15000, 20000]), re = elige(r, [10, 20, 30]), n = Math.round(precioNeto(l, re));
        return {tipo: 'om', ...om(r, O.lista, [O.baja, O.igual, O.todos]), a: [l, re], solA: [l, re, n], clave: [O.lista], numeros: [n], data: {l, re}}; },
      techo: r => { const l = elige(r, [20000, 30000, 40000]), q = elige(r, [0.2, 0.3, 0.4, 0.5]), s = elige(r, [0, 1000, 2000, 3000]), x = Math.round(techoValor(l, q, s));
        return {tipo: 'num', ok: x, tolAbs: 5, unidad: '€', a: [l, nfr(q, 1), s], solA: [l, nfr(q, 1), s, x], numeros: [x], data: {l, q, s}}; },
      ref: r => { const m = elige(r, [6000, 7500, 9000, 12000]), a = elige(r, [500, 1000, 1500]), p = mezcla([m - a, m, m + a], r);
        return {tipo: 'num', ok: precioRef(p), tolAbs: 1, unidad: '€', a: p, solA: [...p, m], numeros: [m], data: {p, m}}; },
      neto: r => { const l = elige(r, [10000, 12000, 15000, 20000]), re = elige(r, [10, 15, 20, 25, 30]), x = Math.round(precioNeto(l, re));
        return {tipo: 'num', ok: x, tolAbs: 5, unidad: '€', a: [l, re], solA: [l, re, x], numeros: [x], data: {l, re}}; },
      desc: r => { const l = elige(r, [10000, 12000, 15000, 20000]), d = elige(r, [10, 20, 25, 30, 40]), mx = Math.round(l * (1 - d / 100)), x = descNecesario(l, mx);
        return {tipo: 'num', ok: x, tolAbs: 0.2, unidad: '%', a: [l, mx], solA: [l, mx, nfr(x, 1)], numeros: [x], data: {l, mx, d}}; }
    };
  })(),

  /* ── 6 · incertidumbre y comunicación ── */
  incertidumbre: (() => {
    const O = LABS.incertidumbre.op;
    const PAR = [{es: 'precio del fármaco', en: 'drug price', pt: 'preço do fármaco'}, {es: 'tamaño del efecto', en: 'effect size', pt: 'tamanho do efeito'}, {es: 'valores de utilidad', en: 'utility values', pt: 'valores de utilidade'}, {es: 'coste hospitalario', en: 'hospital cost', pt: 'custo hospitalar'}, {es: 'tasa de descuento', en: 'discount rate', pt: 'taxa de desconto'}];
    const lista = (ps, rg) => ({es: ps.map((p, i) => p.es + ': ' + rg[i][0] + '–' + rg[i][1]).join('; '), en: ps.map((p, i) => p.en + ': ' + rg[i][0] + '–' + rg[i][1]).join('; '), pt: ps.map((p, i) => p.pt + ': ' + rg[i][0] + '–' + rg[i][1]).join('; ')});
    return {
      pre: r => { const [m, sd] = elige(r, [[10000, 10000], [20000, 10000], [20000, 20000], [30000, 10000]]), sd2 = 2 * sd, p1 = probCE(m, sd), p2 = probCE(m, sd2);
        return {tipo: 'om', ...om(r, O.baja, [O.sube, O.igual, O.cero]), a: [m, sd, sd2, nfr(p1, 1)], solA: [m, sd, sd2, nfr(p1, 1), nfr(p2, 1), nfr(m / sd, 1), nfr(m / sd2, 2)], clave: [O.baja], numeros: [p1, p2], data: {m, sd, sd2}}; },
      icerp: r => { const dC = elige(r, [6000, 9000, 12000]), dE = elige(r, [0.2, 0.4, 0.5]), cf = dC * elige(r, [0.5, 1]), pc = elige(r, [10, 20, -10, -20]), x = icerPrecio(dC, dE, cf, pc), nC = dC + cf * pc / 100;
        const verbo = pc > 0 ? {es: 'sube', en: 'rises', pt: 'sobe'} : {es: 'baja', en: 'falls', pt: 'desce'};
        return {tipo: 'num', ok: x, tolRel: 0.01, tolAbs: 5, unidad: '€', a: [dC, nfr(dE, 1), cf, verbo, Math.abs(pc)], solA: [dC, nfr(dE, 1), cf, verbo, Math.abs(pc), pc, nfr(nC, 0), nfr(x, 0)], numeros: [x], data: {dC, dE, cf, pc}}; },
      prob: r => { const z = elige(r, [0.5, 1, 1.5, 2]), sd = elige(r, [10000, 20000]), m = z * sd, x = probCE(m, sd);
        return {tipo: 'num', ok: x, tolAbs: 0.3, unidad: '%', a: [m, sd], solA: [m, sd, nfr(z, 1), nfr(x, 1)], numeros: [x], data: {m, sd, z}}; },
      demin: r => { const dC = elige(r, [6000, 9000, 12000, 15000]), l = elige(r, [20000, 30000, 40000, 50000]), x = dEmin(dC, l);
        return {tipo: 'num', ok: x, tolAbs: 0.006, unidad: '', a: [dC, l], solA: [dC, l, nfr(x, 3)], numeros: [x], data: {dC, l}}; },
      cruza: r => { const l = elige(r, [30, 40, 50]); let ps, rg, n; do { ps = mezcla(PAR, r).slice(0, 4); rg = ps.map(() => { const lo = entre(r, 10, 40, 2); return [lo, lo + entre(r, 6, 30, 2)]; }); n = nCruza(rg, l); } while (n < 1 || n > 3);
        return {tipo: 'num', ok: n, tolAbs: 0, unidad: '', a: [l, lista(ps, rg)], solA: [l, lista(ps, rg), n], numeros: [n], data: {l, rg}}; }
    };
  })()
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh8700-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh8700-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh8700)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento'],
  ['eventos[].lab', 'texto', 'Laboratorio (rnpv, compara, coste, presupuesto, precio, incertidumbre)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (A1, A2, A3, B1, B2, B3)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
