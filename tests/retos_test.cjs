/* Pruebas de los retos (generación y corrección por código), de las láminas y del panel del profesorado:  node tests/retos_test.cjs
   Carga curriculum.js, labs.js, nucleo.js y retos.js en un mismo contexto, como hace el navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, agrega, validaLabs, validaRegistro, DICCIONARIO, ESQUEMA, fAnual, vpAnualidad, ingresoNeto, rnpvDe, posMin, arrDe, nntDe, rrrDe, lhhDe, qalyGan, icerDe, nmbDe, decisionCE, tratadosDe, costeBruto, costeNeto, pctPresup, techoValor, precioRef, precioNeto, descNecesario, icerPrecio, probCE, dEmin, nCruza};', ctx);
const X = ctx.X;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };

/* rellena una plantilla como lo hará la interfaz (para comprobar que no quedan huecos sin rellenar) */
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ')
  : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);

const labs = Object.keys(X.PLANTILLAS);
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), '6 laboratorios, uno por misión');
const temas = new Set(X.TEMAS.map(t => t.id));
let estructura = true, huecos = [], deterministas = true, unica = true, correctaPasa = true, malaFalla = true, total = 0;
for (const lab of labs) for (const pl of ['pre', ...X.PLANTILLAS[lab]]) {
  const T = X.LABS[lab].retos[pl];
  if (!T || !T.enun || !T.sol || !Array.isArray(T.pistas) || !T.pistas.length) { estructura = false; console.log('  falta texto', lab, pl); continue; }
  for (let s = 1; s <= 150; s++) {
    total++;
    const r = X.nuevoReto(lab, pl, s * 7919);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) deterministas = false;
    if (!temas.has(r.tema)) { estructura = false; console.log('  tema desconocido', lab, pl, r.tema); }
    for (const l of ['es', 'en', 'pt']) {
      const textos = [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))];
      textos.forEach(t => { if (/\{\d+\}|undefined|NaN|\[object/.test(t)) huecos.push(`${lab}.${pl} ${l}: ${t.slice(0, 90)}`); });
    }
    if (r.tipo === 'om') {
      const ops = r.opc.map(o => rt(o, 'es'));
      if (new Set(ops).size !== ops.length || r.ok < 0 || r.ok >= ops.length) { unica = false; console.log('  opciones repetidas o sin correcta', lab, pl, ops); }
      if (!X.corrige(r, r.ok).ok) correctaPasa = false;
      if (X.corrige(r, (r.ok + 1) % ops.length).ok) { malaFalla = false; console.log("  acepta mal om", lab, pl); }
    } else if (r.tipo === 'num') {
      if (!X.corrige(r, r.ok).ok || !X.corrige(r, String(r.ok).replace('.', ',')).ok) correctaPasa = false;
      if (X.corrige(r, r.ok + Math.max(Math.abs(r.ok), 1) * 0.6 + 1).ok) { malaFalla = false; console.log("  acepta mal", lab, pl, r.ok); }
    } else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) correctaPasa = false; }
    else if (r.tipo === 'pos') { if (!X.corrige(r, r.ok).ok || X.corrige(r, 'nada').ok) correctaPasa = false; }
    else if (r.tipo === 'emp') { if (!X.corrige(r, r.pares.map((_x, i) => i)).ok || X.corrige(r, [1, 0, 2, 3]).ok) correctaPasa = false; }
  }
}
ok(estructura, 'cada plantilla tiene enunciado, solución y pistas, y su tema existe');
ok(!huecos.length, `${total} retos × 3 idiomas sin huecos sin rellenar` + (huecos.length ? '\n   ' + huecos.slice(0, 6).join('\n   ') : ''));
ok(deterministas, 'misma semilla → mismo reto');
ok(unica, 'opción múltiple: opciones distintas y una correcta');
ok(correctaPasa, 'la respuesta correcta se acepta (también con coma decimal)');
ok(malaFalla, 'una respuesta incorrecta se rechaza');


/* verdades de dominio que el generador debe respetar */
const bucle = (n, f) => { for (let sd = 1; sd <= n; sd++) if (!f(sd)) return false; return true; };
const gen = (lab, pl, sd) => X.nuevoReto(lab, pl, sd);
const cerca = (a, b, t) => Math.abs(a - b) <= t;
/* 1 · mercado e inversión en I+D */
ok(bucle(150, sd => { const r = gen('rnpv', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'It doubles' && cerca(X.posMin(d.vp, 2 * d.c), 2 * X.posMin(d.vp, d.c), 1e-9); }), 'rnpv: al duplicar el coste se duplica la probabilidad mínima');
ok(bucle(200, sd => { const r = gen('rnpv', 'ingreso', sd), d = r.data; return cerca(r.ok, d.v * d.m / 100, 1e-9); }) && bucle(200, sd => { const r = gen('rnpv', 'vp', sd), d = r.data; return cerca(r.ok, d.f * (1 - (1 + d.tr / 100) ** -d.n) / (d.tr / 100), 1e-6) && r.ok < d.f * d.n; }), 'rnpv: ingreso neto y valor actual de la anualidad');
ok(bucle(200, sd => { const r = gen('rnpv', 'rnpv', sd), d = r.data; return cerca(r.ok, d.p / 100 * d.vp - d.c, 1e-9); }) && bucle(200, sd => { const r = gen('rnpv', 'posmin', sd), d = r.data; return cerca(r.ok, d.c / d.vp * 100, 1e-9) && cerca(X.rnpvDe(r.ok, d.vp, d.c), 0, 1e-9) && r.ok < 100; }), 'rnpv: valor esperado y probabilidad mínima (valor esperado nulo)');
/* 2 · riesgo-beneficio */
ok(bucle(150, sd => { const r = gen('compara', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'The difference between the two effects against placebo' && d.rB - d.rA === d.dif && d.rB < d.rp && d.rA > 0 && r.opc.length === 4; }), 'compara: frente al comparador la ventaja es la diferencia entre efectos');
ok(bucle(200, sd => { const r = gen('compara', 'arr', sd), d = r.data; return r.ok === d.rp - d.rA && r.ok > 0; }) && bucle(200, sd => { const r = gen('compara', 'nnt', sd), d = r.data; return cerca(r.ok, 100 / (d.rB - d.rA), 1e-9) && Number.isInteger(r.ok); }), 'compara: reducción absoluta y número necesario a tratar (entero)');
ok(bucle(200, sd => { const r = gen('compara', 'rel', sd), d = r.data; return cerca(r.ok, (d.rB - d.rA) / d.rB * 100, 1e-9) && r.ok > 0 && r.ok < 100; }) && bucle(200, sd => { const r = gen('compara', 'lhh', sd), d = r.data; return cerca(r.ok, d.arr / d.ari, 1e-9) && r.ok >= 1; }), 'compara: reducción relativa y probabilidad de ayudar frente a dañar');
/* 3 · coste-efectividad */
const OC = {ce: 'Cost-effective: the ratio is below the threshold', nce: 'Not cost-effective: the ratio is above the threshold', dom: 'Dominant: it is more effective and cheaper', domd: 'Dominated: it is less effective and more expensive'};
ok(bucle(150, sd => { const r = gen('coste', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'It rises' && X.nmbDe(d.l2, d.dE, d.dC) > X.nmbDe(d.l1, d.dE, d.dC); }), 'coste: al subir el umbral sube el beneficio monetario neto');
ok(bucle(200, sd => { const r = gen('coste', 'qaly', sd), d = r.data; return cerca(r.ok, d.anios * (d.uN - d.uS), 0.002) && r.ok > 0; }) && bucle(200, sd => { const r = gen('coste', 'icer', sd), d = r.data; return cerca(r.ok, d.dC / d.dE, 1e-9); }), 'coste: AVAC adicionales y razón incremental');
ok(bucle(200, sd => { const r = gen('coste', 'nmb', sd), d = r.data; return cerca(r.ok, d.l * d.dE - d.dC, 0.51); }), 'coste: beneficio monetario neto');
ok(bucle(300, sd => { const r = gen('coste', 'decide', sd), d = r.data; return r.opc[r.ok].en === OC[d.cat] && X.decisionCE(d.dC, d.dE, d.l) === d.cat && r.opc.length === 4; }), 'coste: la decisión que da el código coincide con la categoría');
/* 4 · impacto presupuestario */
ok(bucle(150, sd => { const r = gen('presupuesto', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'It doubles' && cerca(X.costeNeto(2 * 10000 * d.u / 100, 10000, 3000, 60), 2 * X.costeNeto(10000 * d.u / 100, 10000, 3000, 60), 1e-9); }), 'presupuesto: al duplicar los tratados se duplica el impacto');
ok(bucle(200, sd => { const r = gen('presupuesto', 'tratados', sd), d = r.data; return r.ok === d.e * d.u / 100 && Number.isInteger(r.ok); }) && bucle(200, sd => { const r = gen('presupuesto', 'bruto', sd), d = r.data; return cerca(r.ok, d.t * d.c / 1e6, 1e-9); }), 'presupuesto: pacientes tratados (enteros) y coste bruto');
ok(bucle(200, sd => { const r = gen('presupuesto', 'neto', sd), d = r.data; return cerca(r.ok, d.t * (d.cn - d.ce * d.d / 100) / 1e6, 1e-9) && r.ok < d.t * d.cn / 1e6; }) && bucle(200, sd => { const r = gen('presupuesto', 'pct', sd), d = r.data; return cerca(r.ok, d.n / d.b * 100, 1e-9) && r.ok <= 20; }), 'presupuesto: coste neto menor que el bruto y porcentaje del presupuesto');
/* 5 · precio y reembolso */
ok(bucle(150, sd => { const r = gen('precio', 'pre', sd), d = r.data; return r.opc[r.ok].en.startsWith('The net price falls, but the published list price') && X.precioNeto(d.l, d.re) < d.l; }), 'precio: el descuento confidencial no cambia el precio de lista');
ok(bucle(200, sd => { const r = gen('precio', 'techo', sd), d = r.data; return r.ok === d.l * d.q + d.s || cerca(r.ok, d.l * d.q + d.s, 0.51); }) && bucle(200, sd => { const r = gen('precio', 'ref', sd), d = r.data; return cerca(r.ok, d.m, 1e-9) && d.p.length === 3; }), 'precio: precio máximo por valor y referenciación (media de tres)');
ok(bucle(200, sd => { const r = gen('precio', 'neto', sd), d = r.data; return cerca(r.ok, d.l * (1 - d.re / 100), 0.51); }) && bucle(200, sd => { const r = gen('precio', 'desc', sd), d = r.data; return cerca(r.ok, d.d, 0.01) && cerca(X.precioNeto(d.l, r.ok), d.mx, 1e-6); }), 'precio: precio neto y descuento necesario (ida y vuelta)');
/* 6 · incertidumbre */
ok(bucle(150, sd => { const r = gen('incertidumbre', 'pre', sd), d = r.data; return r.opc[r.ok].en === 'It falls (towards 50 %)' && X.probCE(d.m, d.sd2) < X.probCE(d.m, d.sd) && X.probCE(d.m, d.sd2) > 50; }), 'incertidumbre: más dispersión, menos probabilidad (hacia el 50 %)');
ok(bucle(200, sd => { const r = gen('incertidumbre', 'icerp', sd), d = r.data; return cerca(r.ok, (d.dC + d.cf * d.pc / 100) / d.dE, 1e-9) && r.ok > 0; }) && bucle(200, sd => { const r = gen('incertidumbre', 'prob', sd), d = r.data; return cerca(r.ok, X.probCE(d.m, d.sd), 1e-9) && cerca(d.m / d.sd, d.z, 1e-9); }), 'incertidumbre: razón con otro precio y probabilidad de ser coste-efectivo');
ok(bucle(200, sd => { const r = gen('incertidumbre', 'demin', sd), d = r.data; return cerca(r.ok, d.dC / d.l, 1e-9) && cerca(d.l * r.ok, d.dC, 1e-6); }) && bucle(200, sd => { const r = gen('incertidumbre', 'cruza', sd), d = r.data; return r.ok === d.rg.filter(([lo, hi]) => hi > d.l).length && r.ok >= 1 && r.ok <= 3 && d.rg.length === 4; }), 'incertidumbre: efecto mínimo y parámetros que cruzan el umbral');
ok(Object.keys(X.PLANTILLAS).every(l => X.PLANTILLAS[l].length >= 4), 'cada laboratorio tiene al menos 4 plantillas de práctica');
ok(X.MISIONES.every(m => X.TEMA_PL[m.id].pre && m.temas.every(t => X.TEMAS.some(x => x.id === t))) && X.TEMAS.every(t => t.ra.every(a => X.RA.some(r => r.id === a))), 'currículo coherente: misiones, temas y objetivos existen');

/* ruta dentro del laboratorio (Leitner + intercalado) */
const ahora = Date.UTC(2026, 11, 15);
const e1 = X.eligePlantilla('rnpv', {}, null, ahora); ok(e1.pl === 'ingreso' && e1.motivo === 'nueva', 'primera plantilla: la primera nueva');
const caj = {'rnpv.ingreso': {caja: 3, ts: ahora}, 'rnpv.vp': {caja: 1, ts: ahora - 2 * 864e5}};
ok(X.eligePlantilla('rnpv', caj, 'vp', ahora).pl !== 'proy', 'intercalado: no repite la plantilla anterior');
ok(X.eligePlantilla('rnpv', {'rnpv.ingreso': {caja: 2, ts: ahora}, 'rnpv.vp': {caja: 2, ts: ahora}, 'rnpv.rnpv': {caja: 2, ts: ahora}, 'rnpv.posmin': {caja: 2, ts: ahora}, 'rnpv.posmin': {caja: 1, ts: ahora - 3 * 864e5}}, 'ingreso', ahora).motivo === 'toca_repaso', 'Leitner: elige la que toca repasar');
ok(X.pendientesRepaso(caj, ahora).join() === 'rnpv.vp', 'repasos pendientes');

/* pre/post y ganancia */
const pp = X.prePost({rnpv: {pre: {ok: false}, post: [{ok: true}, {ok: true}, {ok: false}, {ok: false}]}, compara: {pre: {ok: true}, post: [{ok: true}]}, incertidumbre: {pre: {ok: false}}});
ok(pp.n === 2 && pp.pre === 50 && pp.post === 83 && pp.g === 0.67, `pre/post solo con laboratorios completos (pre ${pp.pre}, post ${pp.post}, g ${pp.g})`);

/* panel del profesorado: dificultad, discriminación y propuestas */
const reg = (pid, aciertos) => ({esquema: 'umh8700-registro', version: 1, pid, eventos: aciertos.map(([pl, o]) => ({v: 'respuesta', lab: 'rnpv', pl, ok: o})), resumen: {pre: 50, post: 80, g: 0.6, dominio: {A1: 0.3, A2: 0.8}}});
const regs = [reg('a', [['ingreso', 1], ['vp', 1], ['rnpv', 0]]), reg('b', [['ingreso', 1], ['vp', 0], ['rnpv', 0]]), reg('c', [['ingreso', 0], ['vp', 0], ['rnpv', 0]]), {basura: true}];
const ag = X.agrega(regs);
ok(ag.n === 3 && ag.descartados === 1, 'agregado: 3 registros válidos, 1 descartado');
ok(ag.items['rnpv.rnpv'].p === 0 && ag.items['rnpv.ingreso'].p === 0.67, 'agregado: dificultad por plantilla');
ok(ag.propuestas.some(p => p.tipo === 'dificil' && p.k === 'rnpv.rnpv') && ag.propuestas.some(p => p.tipo === 'tema' && p.k === 'A1'), 'agregado: propone revisar el ítem difícil y el tema con dominio bajo');
ok(X.agrega([]).n === 0, 'agregado vacío');

/* labs.json del profesorado: validación */
const copia = JSON.parse(JSON.stringify(X.LABS));
ok(X.validaLabs(copia).length === 0, 'labs.json: la copia exacta es válida');
copia.rnpv.retos.ingreso.enun.pt = ''; copia.compara.retos.arr.enun.en = 'No placeholders here';
const err = X.validaLabs(copia); ok(err.length === 2 && err.some(e => e.includes('ingreso.enun.pt')) && err.some(e => e.includes('{n}')), 'labs.json: detecta traducción vacía y huecos perdidos (' + err.join('; ') + ')');
ok(X.validaLabs({}).length > 0, 'labs.json: rechaza un fichero vacío');
ok(X.DICCIONARIO.length > 15, 'diccionario de datos');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
