/* Pruebas de la lógica pura de umh8700:  node tests/nucleo_test.cjs
   Valores de referencia: cálculos a mano y fórmulas habituales (valor actual y valor esperado, reducción absoluta y relativa y número necesario a tratar, razón de coste-efectividad y beneficio monetario neto, impacto presupuestario, precio por valor y probabilidad coste-efectiva). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const _m = {exports: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/nucleo.js'), 'utf8'), {module: _m, Math, Number, String, isFinite, Infinity, Date, NaN, Array, Object, Set});
const N = _m.exports;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;



/* 1 · mercado e inversión */
ok(cerca(N.fAnual(0, 5), 5, 1e-9) && cerca(N.fAnual(10, 1), 1 / 1.1, 1e-9) && cerca(N.vpAnualidad(100, 10, 10), 614.4567, 1e-3) && N.ingresoNeto(400, 25) === 100, 'mercado: factor de anualidad, valor actual e ingreso neto');
ok(cerca(N.rnpvDe(20, 800, 100), 60, 1e-9) && cerca(N.posMin(800, 100), 12.5, 1e-9) && cerca(N.rnpvDe(12.5, 800, 100), 0, 1e-9), 'mercado: valor esperado ajustado por riesgo y probabilidad mínima');
/* 2 · riesgo-beneficio */
ok(N.arrDe(40, 25) === 15 && N.nntDe(5) === 20 && cerca(N.rrrDe(20, 15), 25, 1e-9) && N.lhhDe(10, 2) === 5, 'riesgo-beneficio: reducción absoluta, NNT, reducción relativa y probabilidad de ayudar frente a dañar');
/* 3 · coste-efectividad */
ok(cerca(N.qalyGan(5, 0.8, 0.6), 1, 1e-9) && cerca(N.icerDe(12000, 0.4), 30000, 1e-9) && cerca(N.nmbDe(30000, 0.5, 9000), 6000, 1e-9), 'coste-efectividad: AVAC, razón incremental y beneficio monetario neto');
ok(N.decisionCE(9000, 0.5, 30000) === 'ce' && N.decisionCE(20000, 0.5, 30000) === 'nce' && N.decisionCE(-1000, 0.2, 30000) === 'dom' && N.decisionCE(2000, -0.2, 30000) === 'domd' && N.decisionCE(-2000, -0.1, 30000) === 'sw', 'coste-efectividad: decisión (coste-efectiva, no, dominante, dominada)');
/* 4 · impacto presupuestario */
ok(N.tratadosDe(5000, 20) === 1000 && cerca(N.costeBruto(1000, 10000), 10, 1e-9) && cerca(N.costeNeto(1000, 10000, 3000, 60), 8.2, 1e-9) && cerca(N.pctPresup(6, 120), 5, 1e-9), 'presupuesto: tratados, coste bruto, coste neto y porcentaje del presupuesto');
/* 5 · precio y reembolso */
ok(cerca(N.techoValor(30000, 0.4, 2000), 14000, 1e-9) && cerca(N.precioRef([9000, 7500, 10500]), 9000, 1e-9) && cerca(N.precioNeto(12000, 20), 9600, 1e-9) && cerca(N.descNecesario(12000, 9000), 25, 1e-9), 'precio: techo por valor, referencia externa, precio neto y descuento necesario');
/* 6 · incertidumbre */
ok(cerca(N.icerPrecio(9000, 0.5, 15000, -20), 12000, 1e-9) && cerca(N.probCE(10000, 10000), 84.134, 1e-2) && cerca(N.probCE(0, 5000), 50, 1e-9) && cerca(N.dEmin(9000, 30000), 0.3, 1e-9) && N.nCruza([[10, 20], [25, 35], [40, 50]], 30) === 2, 'incertidumbre: razón con otro precio, probabilidad coste-efectiva, efecto mínimo y cruces del umbral');

/* puntuación, dominio, ruta adaptativa, repaso espaciado y filtro del tutor (genéricos) */
ok(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 1) === 1 && cerca(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 0), -1 / 3, 1e-12) && N.puntuaItem({tipo: 'vf', ok: true}, false) === -1, 'puntuación con penalización (opción múltiple y V/F)');
ok(N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '16,3') === 1 && N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '17') === 0 && N.puntuaItem({tipo: 'num', ok: 100, tolRel: 0.05}, 104) === 1, 'respuesta numérica con tolerancia absoluta o relativa y coma decimal');
let p = N.BKT.p0; for (let i = 0; i < 5; i++) p = N.bkt(p, true, 0.25);
ok(p > 0.8 && N.bkt(0.5, false, 0.25) < 0.5 && N.conOlvido(0.9, 14) < 0.9 && cerca(N.conOlvido(0.9, 14), 0.2 + 0.7 / 2, 1e-12), 'BKT sube con aciertos, baja con fallos y se olvida con semivida de 14 días');
const dom = N.dominios([{tema: 'S1', ok: true, G: 0.25, ts: 1e9}, {tema: 'S1', ok: true, G: 0.25, ts: 1e9 + 1}], ['S1', 'S2'], 1e9 + 2);
ok(dom.S1.p > dom.S2.p && dom.S2.p === 0.2, 'dominio por tema');
const ms = [{id: 'a', temas: ['S1']}, {id: 'b', temas: ['S2']}], sm = N.siguienteMision(ms, dom, []);
ok(sm.id === 'b' && sm.motivo === 'pendiente_menor_dominio' && N.siguienteMision(ms, dom, ['a', 'b']).motivo === 'repaso_menor_dominio', 'ruta adaptativa: el tema menos dominado y su motivo');
ok(N.cajaNueva(1, true) === 2 && N.cajaNueva(5, true) === 5 && N.cajaNueva(4, false) === 1 && N.tocaRepasar({caja: 2, ts: 0}, 3 * 864e5) === true && N.tocaRepasar({caja: 3, ts: 0}, 3 * 864e5) === false, 'cajas de Leitner');
const f = N.filtraChivatazo('Piensa en el error estándar. La respuesta es 4,2. El valor 4.2 sale de dividir. ¿Qué pasa con n?', ['error estándar'], [4.2]);
ok(f.quitadas === 3 && f.texto === '¿Qué pasa con n?', 'el filtro quita las frases que revelan la respuesta (término, cifra y «la respuesta es»)');
ok(N.gananciaNorm(1, 2, 2) === 1 && N.gananciaNorm(2, 2, 2) === null && N.gananciaNorm(0, 1, 2) === 0.5, 'ganancia normalizada de Hake');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
