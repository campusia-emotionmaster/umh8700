/* ══ umh8700 · interfaz. Los números salen de src/nucleo.js, los retos de src/retos.js y los textos docentes de src/labs.js (JSON del profesorado).
   Ciclo de cada laboratorio: 1 predice (pre-test) → 2 experimenta → 3 explica → 4 practica (post-test, ruta adaptativa y repaso espaciado).
   Idiomas: el español está escrito aquí y se traduce con t(); los textos de LABS llevan sus tres idiomas. ══ */
const STEPS = ['Inicio', 'Ruta', 'Progreso'];
const HUBS = [...MISIONES.map(m => m.hub), 'Profesorado'];
const H0 = STEPS.length, HPROF = H0 + MISIONES.length;
const NAV = [['Empezar', 'Seis laboratorios; funciona sin clave.'], ['Ver mi progreso', 'Sigue la recomendación o elige un laboratorio.'], ['Volver al inicio', 'Exporta tu registro solo si participas en un estudio.'],
  ...MISIONES.map(() => ['Volver a la ruta', 'Predice, experimenta, explica y practica.']), ['Volver al inicio', 'Nada sale de este navegador.']];
const RENDER = {0: pintaInicio, 1: pintaRuta, 2: pintaProgreso, [HPROF]: pintaProf};
MISIONES.forEach((m, i) => { RENDER[H0 + i] = () => pintaLab(m.id); });
const GLOS = [
  ['¿Qué es umh8700?', 'Seis laboratorios interactivos de apoyo a Evaluación de valor y acceso al mercado (UMH 8700 · UPO FA0520): inversión en I+D, riesgo-beneficio absoluto y comparativo, coste-efectividad, impacto presupuestario, precio y reembolso e incertidumbre. Todo funciona en tu navegador, sin cuenta y sin clave.'],
  ['Predecir, experimentar, explicar', 'Cada laboratorio empieza con una predicción (el pre-test), sigue con el simulador para comprobarla, te pide explicar el porqué y termina con práctica corregida por código (el post-test).'],
  ['Ruta adaptativa', 'Un modelo de dominio por tema (Bayesian Knowledge Tracing con olvido de semivida 14 días) decide qué laboratorio te conviene y te dice por qué. Dentro de cada laboratorio, las cajas de Leitner reparten el repaso y se intercalan los tipos de reto.'],
  ['Tutor de IA', 'Con tu clave, un tutor socrático (diseño inspirado en Kestin et al., 2025) te guía paso a paso. Recibe la solución resuelta para orientarte, pero el código elimina de su respuesta cualquier frase que la revele. Sin clave, tienes pistas graduadas.'],
  ['Datos simulados y código en R', 'Todos los datos, productos y precios de los laboratorios son simulados o ilustrativos y los modelos son simplificaciones docentes: sirven para razonar y practicar, no para decidir el precio, la financiación o el desarrollo de un producto real ni para sustituir un modelo económico completo o el juicio de una agencia de evaluación. Los umbrales de coste-efectividad (como 30 000 € por AVAC) son convenciones que varían según el país. Cada simulador numérico ofrece el código en R equivalente (R es gratuito).'],
  ['Contenido pendiente de revisión', 'Los objetivos oficiales de la ficha de la UMH se copian literalmente. El resto de textos docentes son propuestas pendientes de revisión por el profesorado, que puede corregirlas en su panel sin tocar el código.'],
  ['Privacidad', 'Tus respuestas, explicaciones y progreso se guardan solo en este navegador. Solo si usas el tutor de IA sale hacia tu proveedor el reto y lo que escribes, con los datos personales enmascarados y tras un aviso previo.'],
  ['Datos para investigación', 'Puedes exportar un registro anónimo (seudónimo aleatorio, sin hora exacta y sin tus textos salvo que lo marques). Exportar es voluntario. Para publicar resultados hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.']
];

/* ── utilidades de texto y números ── */
const L = (o, l = LANG) => o === null || o === undefined ? '' : typeof o === 'string' ? o : (o[l] !== undefined ? o[l] : o.es || '');
const SUP = {'-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹'};
function fmtN(x) {
  if (!isFinite(x)) return '∞';
  const a = Math.abs(x);
  if (a && a < 0.01) { const e = Math.floor(Math.log10(a)); return (x / 10 ** e).toLocaleString(locale(), {maximumFractionDigits: 2}) + '·10' + String(e).split('').map(c => SUP[c]).join(''); }
  return x.toLocaleString(locale(), {maximumFractionDigits: a >= 100 ? 0 : a >= 10 ? 1 : 3});
}
function rt(x, l = LANG) {
  if (x === null || x === undefined) return ''; if (typeof x === 'number') return fmtN(x); if (typeof x === 'boolean') return x ? t('sí') : t('no'); if (typeof x === 'string') return x;
  if (Array.isArray(x)) return x.map(y => rt(y, l)).join(' · '); if (x.j) return x.j.map(y => rt(y, l)).join('; '); if (x.t) return fillT(L(x.t, l), x.a, l); return L(x, l);
}
const fillT = (s, a, l = LANG) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);
const cap = s => s && /^[a-zà-ÿ]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s;   // no convierte τ, µ… en mayúsculas griegas
const plt = reto => LABS[reto.lab].retos[reto.pl];
const enunciado = (reto, l = LANG) => cap(fillT(L(plt(reto).enun, l), reto.a, l));
const solucion = (reto, l = LANG) => cap(fillT(L(plt(reto).sol, l), reto.solA, l));
const pistaTxt = (reto, i) => cap(fillT(L(plt(reto).pistas[i]), reto.pistaA));
const okTxt = (reto, l = LANG) => reto.tipo === 'om' ? cap(rt(reto.opc[reto.ok], l)) : reto.tipo === 'vf' ? rt(reto.ok ? LABS.meta.vf.v : LABS.meta.vf.f, l) : reto.tipo === 'num' ? (reto.data && reto.data.anio ? String(reto.ok) : fmtN(reto.ok) + ' ' + ud(reto.unidad)).trim() : rt(reto.solA[0], l);
const temaDe = id => TEMAS.find(x => x.id === id);
const mision = id => MISIONES.find(m => m.id === id);
const hubDe = id => H0 + MISIONES.findIndex(m => m.id === id);
const pct = p => Math.round(p * 100);

/* ── estado (solo datos; las frases se traducen al pintar) ── */
const nuevoS = () => ({v: 1, pid: 'p-' + Math.random().toString(36).slice(2, 10), t0: Date.now(), labs: {}, hist: [], cajas: {}, log: [], tutor: {}});
let S = nuevoS(), MODO_DEMO = false, ENVIO_OK = false;
const KEYP = () => MODO_DEMO ? 'demo' : 'main';
const lab = id => S.labs[id] || (S.labs[id] = {fase: 0, pre: null, preResp: null, preConf: null, preShown: 0, prePistas: 0, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null});
const retoPre = id => nuevoReto(id, 'pre', hashStr(S.pid + '|' + id + '|pre'));
function registro(ev) { S.log.push({ts: Date.now(), ...ev}); if (S.log.length > 6000) S.log.splice(0, S.log.length - 6000); guarda(); }
const temasIds = () => TEMAS.map(x => x.id);
const dom = () => dominios(S.hist, temasIds());
const hechas = () => MISIONES.filter(m => (S.labs[m.id]?.post || []).filter(x => x.ok).length >= 3).map(m => m.id);
const domLab = (id, D = dom()) => Math.min(...mision(id).temas.map(x => D[x].p));
let _expT = {};
function experimento(id) { const Lb = lab(id); Lb.exp++; if (Date.now() - (_expT[id] || 0) > 20000) { _expT[id] = Date.now(); registro({v: 'experimento', lab: id}); } else guarda(); if (Lb.fase === 1) pintaReto(id); }

/* ── pantallas de laboratorio: se crean a partir de MISIONES (8 secciones fuera del recorrido lineal) ── */
MISIONES.forEach((m, i) => {
  const s = document.createElement('section'); s.className = 'screen'; s.dataset.step = H0 + i; s.id = 'scr-' + m.id;
  s.innerHTML = `<header class="sh" style="--c:${m.c}"><div class="sh-ico">${ico(m.ico)}</div><div><p class="sh-step" id="lk-${m.id}"></p><h2 id="lt-${m.id}"></h2><p class="sh-lede" id="ld-${m.id}"></p></div></header>
    <ol class="fa-fases" id="fases-${m.id}"></ol>
    <div class="fa-lab"><div class="card fa-sim" id="sim-${m.id}"></div><div><div class="card fa-reto" id="reto-${m.id}" aria-live="polite"></div><div class="card fa-tutor" id="tutor-${m.id}"></div></div></div>
    <p class="fa-modelo" id="lm-${m.id}"></p>`;
  $('app').insertBefore(s, document.querySelector('[data-step="' + HPROF + '"]'));
});
const FASES = ['Predice', 'Experimenta', 'Explica', 'Practica'];
function pintaLab(id) {
  const m = mision(id), i = MISIONES.indexOf(m);
  $('lk-' + id).textContent = t('Laboratorio {0} de {1}', i + 1, MISIONES.length) + ' · ' + m.temas.join(' · ');
  $('lt-' + id).textContent = L(m.t); $('ld-' + id).textContent = L(m.d);
  $('lm-' + id).textContent = L(LABS.meta.modelo) + ' ' + L(LABS.meta.aviso);
  pintaFases(id); pintaSim(id); pintaReto(id); pintaTutor(id);
}
function pintaFases(id) { const f = lab(id).fase; $('fases-' + id).innerHTML = FASES.map((x, i) => `<li data-s="${i < f ? 'done' : i === f ? 'now' : ''}">${i < f ? '✓ ' : (i + 1) + ' · '}${esc(t(x))}</li>`).join(''); }
function pintaSim(id) {
  const box = $('sim-' + id), Lb = lab(id);
  SIM[id].pinta(box);
  box.classList.toggle('fa-bloq', Lb.fase === 0);
  if (Lb.fase === 0) { const v = document.createElement('div'); v.className = 'fa-velo'; v.innerHTML = `<p>${esc(t('Primero haz tu predicción: el simulador se abre después.'))}</p>`; box.appendChild(v); }
}

/* ── reto activo de un laboratorio: el de predicción en las fases 0–2 y el de práctica en la 3 ── */
function retoActivo(id) {
  const Lb = lab(id);
  if (Lb.fase < 3) return {reto: retoPre(id), resp: Lb.pre ? Lb.pre.resp : Lb.preResp, resuelto: Lb.fase >= 2, ok: Lb.pre ? Lb.pre.ok : null, ctx: 'pre'};
  if (!Lb.cur) nuevoPost(id);
  return {reto: Lb.cur.reto, resp: Lb.cur.resp, resuelto: !!Lb.cur.res, ok: Lb.cur.res ? Lb.cur.res.ok : null, ctx: 'post'};
}
function nuevoPost(id, plFijo = null) {
  const Lb = lab(id), e = plFijo ? {pl: plFijo, motivo: 'toca_repaso'} : eligePlantilla(id, S.cajas, Lb.ultimaPl);
  const seed = hashStr(S.pid + '|' + id + '|' + e.pl + '|' + (Lb.post.length + 1) + '|' + (Lb.cur ? Lb.cur.reto.seed : 0));
  Lb.cur = {reto: nuevoReto(id, e.pl, seed), motivo: e.motivo, shown: Date.now(), pistas: 0, resp: null, res: null}; Lb.ultimaPl = e.pl; guarda();
}
const MOTIVO = {nueva: 'Tipo de reto nuevo para ti', toca_repaso: 'Toca repasarlo (caja de Leitner)', menor_caja: 'Es el tipo de reto que menos dominas aquí'};

/* interfaz de respuesta según el tipo de reto */
function uiResp(id, reto, resp, cerrado) {
  const letra = i => 'ABCDE'[i];
  if (reto.tipo === 'om') return `<div class="fa-opc" role="group" aria-label="${esc(t('Opciones'))}">${reto.opc.map((o, i) => `<button type="button" data-r="${i}" aria-pressed="${resp === i}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === i ? 'fa-bien' : cerrado && resp === i ? 'fa-mal' : ''}"><span class="fa-let">${letra(i)}</span><span>${esc(cap(rt(o)))}</span></button>`).join('')}</div>`;
  if (reto.tipo === 'vf') return `<div class="fa-opc fa-vf" role="group">${[true, false].map(v => `<button type="button" data-r="${v}" aria-pressed="${resp === v}" ${cerrado ? 'disabled' : ''} class="${cerrado && reto.ok === v ? 'fa-bien' : cerrado && resp === v ? 'fa-mal' : ''}">${esc(rt(v ? LABS.meta.vf.v : LABS.meta.vf.f))}</button>`).join('')}</div>`;
  if (reto.tipo === 'num') return `<div class="fa-num"><label class="sr-only" for="num-${id}">${esc(t('Tu respuesta'))}</label><input type="text" inputmode="decimal" id="num-${id}" autocomplete="off" value="${esc(resp ?? '')}" ${cerrado ? 'disabled' : ''} aria-label="${esc(t('Tu respuesta'))}"><span>${esc(ud(reto.unidad))}</span></div>`;
  return '';
}
/* datos visuales que acompañan algunos retos */
function extraReto(reto) { return ''; }
function pintaReto(id) {
  const Lb = lab(id), box = $('reto-' + id), K = LABS[id].ciclo;
  if (Lb.fase === 0) {
    const reto = retoPre(id); if (!Lb.preShown) { Lb.preShown = Date.now(); guarda(); }
    box.innerHTML = `<p class="fa-kicker">${esc(t('1 · Predice'))} <span class="fa-chip vio">${esc(t('pre-test'))}</span></p><p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, Lb.preResp, false)}
      <fieldset class="fa-conf"><legend>${esc(t('¿Cuánta confianza tienes en tu predicción?'))}</legend><div class="seg">${[1, 2, 3].map(c => `<button type="button" data-conf="${c}" aria-pressed="${Lb.preConf === c}">${esc(t(['Poca', 'Bastante', 'Mucha'][c - 1]))}</button>`).join('')}</div></fieldset>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="predice">${esc(t('Anotar mi predicción'))}</button></div><p class="help">${esc(t('No sabrás si aciertas hasta comprobarlo con el simulador.'))}</p>`;
  } else if (Lb.fase === 1) {
    const reto = retoPre(id);
    box.innerHTML = `<p class="fa-kicker">${esc(t('2 · Experimenta'))}</p><p class="fa-h">${esc(enunciado(reto))}</p><p>${esc(t('Tu predicción:'))} <b>${esc(respTxt(reto, Lb.pre.resp))}</b> · ${esc(t('confianza'))}: ${esc(t(['Poca', 'Bastante', 'Mucha'][(Lb.pre.conf || 2) - 1]))}</p>
      <div class="fa-pista">${esc(L(K.experimenta))}</div><p class="help">${esc(Lb.exp ? t('Has usado el simulador {0} vez/veces.', Lb.exp) : t('Usa el simulador de la izquierda (o de arriba, en el móvil).'))}</p>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="comprobado" ${Lb.exp ? '' : 'aria-disabled="true"'}>${esc(t('Ya lo he comprobado'))}</button></div>`;
  } else if (Lb.fase === 2) {
    const reto = retoPre(id), ok = Lb.pre.ok, ex = Lb.expl || {texto: '', conceptos: []};
    box.innerHTML = `<p class="fa-kicker">${esc(t('3 · Explica'))}</p><div class="fa-fb ${ok ? 'ok' : 'no'}" style="margin-top:0"><b>${esc(ok ? t('Tu predicción era correcta.') : t('Tu predicción no era correcta.'))}</b>${esc(solucion(reto))}</div>
      <p class="fa-h" style="margin-top:14px">${esc(L(K.explica))}</p><label class="sr-only" for="expl-${id}">${esc(t('Tu explicación'))}</label><textarea class="fa-ta" id="expl-${id}" rows="4">${esc(ex.texto)}</textarea>
      <div class="actions"><button class="btn btn-ghost" type="button" data-act="guardaExpl">${esc(t('Revisar mi explicación'))}</button>${getKey() ? `<button class="btn btn-ghost" type="button" data-act="iaExpl">${ico('sparkles')}${esc(t('Comentario del tutor de IA'))}</button>` : ''}</div>
      <div id="exc-${id}">${conceptosHTML(id, ex)}</div><div id="exia-${id}">${ex.ia ? `<div class="fa-msg a">${md(ex.ia)}</div>` : ''}</div>
      <div class="actions"><button class="btn btn-primary" type="button" data-act="aPractica">${esc(t('Pasar a la práctica'))}</button></div>`;
  } else {
    const {reto} = retoActivo(id), c = Lb.cur, cerr = !!c.res, D = dom();
    box.innerHTML = `<p class="fa-kicker">${esc(t('4 · Practica'))} <span class="fa-chip">${esc(t(MOTIVO[c.motivo] || ''))}</span> <span class="fa-chip vio">${esc(reto.tema)}</span></p>
      <p class="fa-h">${esc(enunciado(reto))}</p>${extraReto(reto)}${uiResp(id, reto, c.resp, cerr)}
      ${cerr ? `<div class="fa-fb ${c.res.ok ? 'ok' : 'no'}"><b>${esc(c.res.ok ? t('¡Correcto!') : t('No es correcto. Respuesta: {0}', okTxt(reto)))}</b>${esc(solucion(reto))}</div><div class="actions"><button class="btn btn-primary" type="button" data-act="siguiente">${esc(t('Siguiente reto'))}${ico('right')}</button></div>`
        : `<div class="actions"><button class="btn btn-primary" type="button" data-act="responde">${esc(t('Comprobar'))}</button></div>`}
      <hr style="border:0;border-top:1px solid var(--linea-2);margin:16px 0 10px"><p class="help" style="margin:0 0 6px">${esc(t('Dominio en este laboratorio'))}</p>
      ${mision(id).temas.map(x => barraTema(x, D[x].p, mision(id).c)).join('')}<p class="help">${esc(t('Retos de práctica: {0} · correctos: {1}', Lb.post.length, Lb.post.filter(x => x.ok).length))}</p>`;
  }
}
const barraTema = (x, p, c = '#6B4FA8') => `<div class="fa-tbar" title="${esc(L(temaDe(x).t))}"><span><b>${x}</b> ${esc(L(temaDe(x).t)).slice(0, 38)}${L(temaDe(x).t).length > 38 ? '…' : ''}</span><div class="fa-bar" style="--c:${c}" role="img" aria-label="${esc(t('Dominio de {0}: {1} %', x, pct(p)))}"><span style="width:${pct(p)}%"></span></div><b>${pct(p)} %</b></div>`;
function respTxt(reto, r) {
  if (r === null || r === undefined) return '—';
  if (reto.tipo === 'om') return cap(rt(reto.opc[r])); if (reto.tipo === 'vf') return rt(r ? LABS.meta.vf.v : LABS.meta.vf.f); return String(r);
}
function conceptosHTML(id, ex) {
  if (!ex.texto) return '';
  const C = LABS[id].ciclo.conceptos, n = ex.conceptos.length;
  return `<p class="help" style="margin:10px 0 0">${esc(t('Conceptos clave que aparecen en tu explicación: {0} de {1}. Es una guía para revisar, no una nota.', n, C.length))}</p><div class="fa-concept">${C.map(c => `<span class="fa-chip ${ex.conceptos.includes(c.id) ? 'ok' : ''}">${ex.conceptos.includes(c.id) ? '✓' : '○'} ${esc(rt(c.txt))}</span>`).join('')}</div>`;
}
/* detección de conceptos clave por sinónimos, en los tres idiomas (no depende del idioma de la interfaz) */
function detectaConceptos(id, texto) {
  const n = ' ' + norm(texto) + ' ', hay = s => { const k = norm(s); return !!k && (s.startsWith(' ') ? n.includes(' ' + k + ' ') : n.includes(k)); };
  return LABS[id].ciclo.conceptos.filter(c => ['es', 'en', 'pt'].some(l => (c.sin[l] || []).some(hay))).map(c => c.id);
}

/* acciones del panel de reto (delegación de eventos) */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-r],[data-conf]'); if (!b) return;
  const box = b.closest('.fa-reto'); if (!box) return;
  const id = box.id.slice(5), Lb = lab(id);
  if (b.dataset.conf) { Lb.preConf = +b.dataset.conf; guarda(); return pintaReto(id); }
  if (b.dataset.r !== undefined) {
    const v = b.dataset.r === 'true' ? true : b.dataset.r === 'false' ? false : +b.dataset.r;
    if (Lb.fase === 0) Lb.preResp = v; else if (Lb.fase === 3 && Lb.cur && !Lb.cur.res) Lb.cur.resp = v;
    guarda(); pintaReto(id); const nb = $('reto-' + id).querySelector(`[data-r="${b.dataset.r}"]`); if (nb) nb.focus(); return;
  }
  const a = b.dataset.act;
  if (a === 'predice') return predice(id);
  if (a === 'comprobado') { if (!Lb.exp) return toast(t('Antes, prueba tu predicción en el simulador.')); Lb.fase = 2; guarda(); return pintaLab(id); }
  if (a === 'guardaExpl') return guardaExpl(id);
  if (a === 'iaExpl') return iaExpl(id);
  if (a === 'aPractica') { guardaExpl(id, true); if (wc(Lb.expl?.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).')); Lb.fase = 3; registro({v: 'explicacion', lab: id, conceptos: Lb.expl.conceptos.length}); return pintaLab(id); }
  if (a === 'responde') return responde(id);
  if (a === 'siguiente') { nuevoPost(id); pintaLab(id); const f = $('reto-' + id).querySelector('.fa-h'); if (f) { f.tabIndex = -1; f.focus(); } }
});
document.addEventListener('change', e => {
  const s = e.target.closest('[data-emp]'); if (!s) return; const id = s.closest('.fa-reto').id.slice(5), c = lab(id).cur; if (!c || c.res) return;
  c.resp = c.resp || c.reto.pares.map(() => null); c.resp[+s.dataset.emp] = s.value === '' ? null : +s.value; guarda();
});
document.addEventListener('input', e => { if (e.target.id && e.target.id.startsWith('num-')) { const Lb = lab(e.target.id.slice(4)), c = Lb.cur; if (Lb.fase === 0) { Lb.preResp = e.target.value; guarda(); } else if (Lb.fase === 3 && c && !c.res) { c.resp = e.target.value; guarda(); } } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id && e.target.id.startsWith('num-')) responde(e.target.id.slice(4)); });

function predice(id) {
  const Lb = lab(id), reto = retoPre(id);
  if (Lb.preResp === null || Lb.preResp === undefined || (typeof Lb.preResp === 'string' && !Lb.preResp.trim())) return toast(t('Elige una respuesta.'));
  if (!Lb.preConf) return toast(t('Indica cuánta confianza tienes.'));
  const r = corrige(reto, Lb.preResp);
  Lb.pre = {resp: Lb.preResp, ok: r.ok, conf: Lb.preConf, ts: Date.now()}; Lb.fase = 1;
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: Date.now()});
  registro({v: 'respuesta', lab: id, pl: 'pre', tema: reto.tema, ok: r.ok, pre: true, ms: Date.now() - (Lb.preShown || Date.now()), pistas: Lb.prePistas || 0, conf: Lb.preConf});
  guardaYa(); pintaLab(id); toast(t('Predicción anotada. Ahora compruébala.'));
}
function responde(id) {
  const Lb = lab(id), c = Lb.cur; if (!c || c.res) return; const reto = c.reto; let resp = c.resp;
  if (reto.tipo === 'num') { resp = $('num-' + id).value.trim(); c.resp = resp; }
  if (resp === null || resp === undefined || resp === '') return toast(t('Elige o escribe una respuesta.'));
  if (reto.tipo === 'num' && !isFinite(parseFloat(String(resp).replace(',', '.')))) return toast(t('Escribe un número (puedes usar coma o punto decimal).'));
  const r = corrige(reto, resp), ahora = Date.now(), k = id + '.' + reto.pl;
  c.res = {ok: r.ok, valor: resp};
  S.hist.push({tema: reto.tema, ok: r.ok, G: adivina(reto), ts: ahora});
  Lb.post.push({pl: reto.pl, ok: r.ok, ts: ahora});
  S.cajas[k] = {caja: cajaNueva(S.cajas[k] && S.cajas[k].caja, r.ok), ts: ahora};
  registro({v: 'respuesta', lab: id, pl: reto.pl, tema: reto.tema, ok: r.ok, pre: false, ms: ahora - c.shown, pistas: c.pistas});
  guardaYa(); pintaLab(id);
}
function guardaExpl(id, silencio = false) {
  const el = $('expl-' + id); if (!el) return; const Lb = lab(id), texto = el.value.trim();
  Lb.expl = {...(Lb.expl || {}), texto, conceptos: detectaConceptos(id, texto)}; guarda();
  if (!silencio) { $('exc-' + id).innerHTML = conceptosHTML(id, Lb.expl); if (wc(texto) < 8) toast(t('Escribe al menos una o dos frases (8 palabras o más).')); }
}

/* ── tutor: pistas graduadas sin clave; chat socrático con clave (la solución va anclada en el prompt y el código filtra las fugas) ── */
function pintaTutor(id) {
  const box = $('tutor-' + id), Lb = lab(id), {reto, resuelto} = retoActivo(id), conIA = !!getKey();
  const nP = Lb.fase < 3 ? (Lb.prePistas || 0) : Lb.cur.pistas, P = plt(reto).pistas, h = (S.tutor[id] && S.tutor[id].reto === reto.id) ? S.tutor[id].msgs : [];
  box.innerHTML = `<h3>${ico('chat')} ${esc(t('Tutor'))} <span class="fa-chip ${conIA ? 'vio' : ''}">${esc(conIA ? t('IA socrática') : t('pistas guiadas'))}</span></h3>
    ${P.slice(0, nP).map((p, i) => `<div class="fa-pista"><b>${esc(t('Pista {0}', i + 1))}.</b> ${esc(pistaTxt(reto, i))}</div>`).join('')}
    <div class="actions" style="margin-top:6px">${nP < P.length && !resuelto ? `<button class="btn btn-ghost btn-sm" type="button" data-tut="pista">${esc(t('Pedir una pista ({0} de {1})', nP + 1, P.length))}</button>` : `<span class="help" style="margin:0">${esc(resuelto ? t('Reto resuelto: el tutor ya puede comentar la solución contigo.') : t('No quedan más pistas: comprueba en el simulador.'))}</span>`}</div>
    ${conIA ? `<div class="fa-msgs" id="tmsgs-${id}">${h.map(m => `<div class="fa-msg ${m.role === 'user' ? 'u' : 'a'}">${m.role === 'user' ? `<p>${esc(m.content)}</p>` : md(m.content)}${m.quitadas ? `<p class="help">${esc(t('El código ha quitado {0} frase(s) que revelaban la respuesta.', m.quitadas))}</p>` : ''}</div>`).join('')}</div>
      <div class="fa-row"><label class="sr-only" for="tin-${id}">${esc(t('Escribe al tutor'))}</label><textarea class="fa-ta" id="tin-${id}" rows="2" placeholder="${esc(t('Explícale cómo lo estás pensando o dónde te atascas…'))}"></textarea><button class="btn btn-primary btn-sm" type="button" data-tut="envia">${esc(t('Enviar'))}</button></div><p class="help" id="test-${id}"></p>`
    : `<p class="help">${esc(t('Con tu clave de IA (botón «IA», arriba) se activa un tutor que te guía paso a paso sin darte la respuesta.'))}</p>`}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tut]'); if (!b) return; const id = b.closest('.fa-tutor').id.slice(6), Lb = lab(id);
  if (b.dataset.tut === 'pista') { const {reto} = retoActivo(id); if (Lb.fase < 3) Lb.prePistas = (Lb.prePistas || 0) + 1; else Lb.cur.pistas++; registro({v: 'pista', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre}); pintaTutor(id); }
  if (b.dataset.tut === 'envia') tutorEnvia(id);
});
const prohibidos = reto => [...new Set(reto.clave.flatMap(c => ['es', 'en', 'pt'].map(l => rt(c, l))).filter(s => s && s.length > 2))];
function promptTutor(id, reto, resuelto, ok) {
  const op = reto.tipo === 'om' ? '\nOPCIONES: ' + reto.opc.map((o, i) => 'ABCDE'[i] + ') ' + cap(rt(o))).join('  ') : reto.tipo === 'vf' ? '\nRESPUESTA: verdadero o falso' : reto.tipo === 'num' ? `\nRESPUESTA: un número (${reto.unidad})` : '';
  return `Eres el tutor de umh8700 en la asignatura «Evaluación de valor y acceso al mercado» (máster EMOTION, UMH), laboratorio «${L(mision(id).t)}». Sigues un diseño de tutoría estructurada (Kestin et al., 2025):
- Guía paso a paso: en cada turno, UNA sola pregunta o indicación breve (máximo 70 palabras).
- Parte de lo que el estudiante ya sabe; si se equivoca, señala el paso concreto y pídele que lo revise.
- Anímale a comprobarlo en el simulador del laboratorio.
- Mantén el rigor: los datos, los productos, los precios y los umbrales de los ejemplos son simulados o ilustrativos y los modelos son simplificaciones docentes; no los presentes como datos reales ni como recomendación de precio, financiación o desarrollo, y remite a las lecturas del curso y al profesorado. No apliques la lista CHEERS a ningún estudio por el estudiante ni resuelvas el examen o el trabajo en grupo de la asignatura. No resuelvas el reto por el estudiante.
${resuelto ? `- El estudiante YA ha respondido (${ok ? 'correctamente' : 'de forma incorrecta'}). Ahora puedes explicar la solución con claridad y terminar con una pregunta que compruebe que la entiende.` : '- NO reveles la respuesta, ni el resultado numérico, ni qué opción es la correcta, aunque te lo pida; no confirmes ni descartes opciones concretas. Usa la solución resuelta solo para orientar tus preguntas.'}

PROBLEMA: ${enunciado(reto)}${op}
SOLUCIÓN RESUELTA (confidencial): ${solucion(reto)}
RESPUESTA CORRECTA (confidencial): ${okTxt(reto)}
${INSTR_IDIOMA()}`;
}
let busy = false;
async function tutorEnvia(id) {
  if (busy) return; const inp = $('tin-' + id), txt = inp.value.trim(); if (!txt) return; if (!pideClave()) return;
  const {reto, resuelto, ok} = retoActivo(id), {t: limpio, n} = scrub(txt), sys = promptTutor(id, reto, resuelto, ok);
  if (!S.tutor[id] || S.tutor[id].reto !== reto.id) S.tutor[id] = {reto: reto.id, msgs: []};
  const h = S.tutor[id].msgs;
  if (!(await pideEnvio(sys + '\n\n— ' + limpio, n))) return;
  busy = true; $('test-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está pensando…'));
  try {
    const raw = await llm([{role: 'system', content: sys}, ...h.slice(-8).map(m => ({role: m.role, content: m.content})), {role: 'user', content: limpio}], {max: 700});
    const nums = reto.numeros.concat(reto.tipo === 'num' ? [reto.ok] : []);
    const f = resuelto ? {texto: raw.trim(), quitadas: 0} : filtraChivatazo(raw, prohibidos(reto), nums);
    let out = f.texto;
    if (!out) { const P = plt(reto).pistas, i = Math.min(P.length - 1, (lab(id).fase < 3 ? lab(id).prePistas : lab(id).cur.pistas) || 0); out = t('Vamos paso a paso.') + ' ' + pistaTxt(reto, i); }
    h.push({role: 'user', content: limpio}, {role: 'assistant', content: out, quitadas: f.quitadas});
    registro({v: 'tutor', lab: id, pl: reto.pl, tema: reto.tema, pre: reto.pre, quitadas: f.quitadas});
    await guardaYa(); pintaTutor(id); const m = $('tmsgs-' + id); if (m) m.scrollTop = m.scrollHeight;
  } catch (e) { $('test-' + id).textContent = e.message; toast(e.message, 8000); }
  finally { busy = false; }
}
async function iaExpl(id) {
  guardaExpl(id, true); const Lb = lab(id), ex = Lb.expl; if (wc(ex.texto) < 8) return toast(t('Escribe al menos una o dos frases (8 palabras o más).'));
  if (!pideClave() || busy) return;
  const reto = retoPre(id), {t: limpio, n} = scrub(ex.texto);
  const p = `Eres el tutor de umh8700. El estudiante hizo una predicción, la comprobó con un simulador y ahora explica el porqué. Da un comentario formativo breve (máximo 120 palabras): qué está bien, qué falta o es impreciso respecto a los conceptos clave, y una pregunta para profundizar. No pongas nota ni reescribas su explicación.
PREGUNTA: ${enunciado(reto)}
SOLUCIÓN: ${solucion(reto)}
PIDE EXPLICAR: ${L(LABS[id].ciclo.explica)}
CONCEPTOS CLAVE: ${LABS[id].ciclo.conceptos.map(c => rt(c.txt)).join('; ')}
EXPLICACIÓN DEL ESTUDIANTE: ${limpio}
${INSTR_IDIOMA()}`;
  if (!(await pideEnvio(p, n))) return;
  busy = true; $('exia-' + id).innerHTML = '<span class="spin"></span> ' + esc(t('El tutor está leyendo tu explicación…'));
  try { const raw = await llm([{role: 'user', content: p}], {max: 600}); Lb.expl.ia = raw.trim(); registro({v: 'tutor', lab: id, pl: 'explicacion', tema: reto.tema}); await guardaYa(); $('exia-' + id).innerHTML = `<div class="fa-msg a">${md(Lb.expl.ia)}</div>`; }
  catch (e) { $('exia-' + id).textContent = e.message; toast(e.message, 8000); } finally { busy = false; }
}
/* aviso previo al envío: se enseña lo que sale (ya enmascarado) y se pide confirmación una vez por sesión */
let envioRes = null;
function pideEnvio(textoEnviado, masks) {
  if (ENVIO_OK) return Promise.resolve(true);
  $('envioInfo').innerHTML = `<p class="sub" style="margin-top:0">${esc(t('Se enviarán unos {0} caracteres a {1}. Se han enmascarado {2} dato(s) personales. Incluye el reto y su solución resuelta, para que el tutor te guíe; el código filtrará cualquier frase que la revele.', nf(textoEnviado.length), PROV[getProv()].n, masks))}</p><p class="help">${esc(t('Muestra del envío:'))}</p>`;
  $('envioTxt').textContent = textoEnviado.slice(0, 3000) + (textoEnviado.length > 3000 ? '\n…' : '');
  $('envioOk').checked = false; $('envioSi').disabled = true; $('mEnvio').classList.add('on');
  return new Promise(r => { envioRes = r; });
}
function cierraEnvio(v) { $('mEnvio').classList.remove('on'); if (envioRes) { const r = envioRes; envioRes = null; if (v) ENVIO_OK = true; r(v); } }
_cierres.mEnvio = () => cierraEnvio(false);
$('envioOk').onchange = () => { $('envioSi').disabled = !$('envioOk').checked; };
$('envioSi').onclick = () => cierraEnvio(true); $('envioNo').onclick = () => cierraEnvio(false);

const SIM = {};

/* ── utilidades de dibujo (SVG a mano, sin librerías) ── */
const CL = {azul: '#34457F', peri: '#95AEDA', vio: '#6B4FA8', rojo: '#B5452B', verde: '#0E7C66', gris: '#59618A', navy: '#141B38', claro: '#E3E6F0', naranja: '#A66A00'};
const r1 = v => Math.round(v * 10) / 10;
const esc1 = (lo, hi, a, b) => v => a + (v - lo) / (hi - lo) * (b - a);
function ejeSVG(x, lo, hi, y, n = 5, dec = 0) {
  let o = `<line x1="${r1(x(lo))}" y1="${y}" x2="${r1(x(hi))}" y2="${y}" stroke="${CL.gris}"/>`;
  for (let i = 0; i <= n; i++) { const v = lo + (hi - lo) * i / n; o += `<line x1="${r1(x(v))}" y1="${y}" x2="${r1(x(v))}" y2="${y + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${y + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(fmtN(redondea(v, dec)))}</text>`; }
  return o;
}
const normPdf = (v, mu, sd) => Math.exp(-0.5 * ((v - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
/* histograma con líneas verticales (media, mediana…) y, si se pide, curva normal superpuesta */
function histSVG(vals, {lo, hi, bins = 14, lines = [], curva = null, col = CL.peri, W = 600, H = 210, titulo = ''}) {
  const L = 14, R = 14, T = 40, B = 32, x = esc1(lo, hi, L, W - R), w = (hi - lo) / bins, cnt = new Array(bins).fill(0);
  vals.forEach(v => { if (v >= lo && v <= hi) cnt[Math.min(bins - 1, Math.floor((v - lo) / w))]++; });
  const pico = curva ? vals.length * w * normPdf(curva.mu, curva.mu, curva.sd) : 0, mx = Math.max(1, ...cnt, pico), y = c => H - B - c / mx * (H - B - T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  cnt.forEach((c, i) => { if (c) o += `<rect x="${r1(x(lo + i * w) + 1)}" y="${r1(y(c))}" width="${r1(x(lo + w) - x(lo) - 2)}" height="${r1(H - B - y(c))}" fill="${col}" rx="2"/>`; });
  if (curva) { let d = ''; for (let k = 0; k <= 80; k++) { const v = lo + (hi - lo) * k / 80; d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(vals.length * w * normPdf(v, curva.mu, curva.sd))); } o += `<path d="${d}" fill="none" stroke="${CL.navy}" stroke-width="2" stroke-dasharray="5 3"/>`; }
  lines.forEach((l, i) => { const px = r1(x(clamp(l.v, lo, hi))); o += `<line x1="${px}" y1="${T - 12}" x2="${px}" y2="${H - B}" stroke="${l.col}" stroke-width="2.4"/><text x="${px + (px > W - 90 ? -4 : 4)}" y="${14 + (i % 2) * 13}" font-size="11.5" font-weight="700" fill="${l.col}" text-anchor="${px > W - 90 ? 'end' : 'start'}">${esc(l.txt)} ${esc(fmtN(redondea(l.v, 1)))}</text>`; });
  return o + ejeSVG(x, lo, hi, H - B, 7, hi - lo > 8 ? 0 : 1) + '</svg>';
}
const bloqueR = cod => `<details class="fa-r"><summary>${esc(t('Código en R'))}</summary><pre><code>${esc(cod)}</code></pre><p class="help">${esc(t('R es gratuito (r-project.org). Pega el código en la consola de R o en RStudio.'))}</p></details>`;
const vecR = (a, d = 1) => 'c(' + a.map(v => Number(v).toFixed(d).replace(/\.0+$/, '')).join(', ') + ')';
/* unidades con «día» o «dosis»: se traducen al pintar (las demás son símbolos internacionales) */
/* en mayúsculas, «µ» se convertiría en «Μ» (mu griega mayúscula, que se lee como M): se deja en minúscula */
const mu = x => esc(x).replace(/µ/g, '<span class="mu">µ</span>');
/* techo «redondo» para que las cuatro divisiones del eje y caigan en números limpios */
const nice4 = m => { const e = 10 ** Math.floor(Math.log10(m / 4)); for (const f of [1, 2, 2.5, 5, 10]) if (f * e * 4 >= m) return f * e * 4; return m; };
const UNID = {meses: {en: 'months', pt: 'meses'}, 'años': {en: 'years', pt: 'anos'}, semanas: {en: 'weeks', pt: 'semanas'}, horas: {en: 'hours', pt: 'horas'}, 'días': {en: 'days', pt: 'dias'}, palabras: {en: 'words', pt: 'palavras'}, puntos: {en: 'points', pt: 'pontos'}, minutos: {en: 'minutes', pt: 'minutos'}, segundos: {en: 'seconds', pt: 'segundos'}};
function ud(u) { if (LANG !== 'es' && UNID[u]) return UNID[u][LANG]; return LANG === 'es' ? u : String(u).replace(/\/día/g, LANG === 'pt' ? '/dia' : '/day').replace('% de la dosis', LANG === 'pt' ? '% da dose' : '% of the dose'); }
const lectura = pares => `<div class="fa-read">${pares.map(([k, v]) => `<div><small>${mu(k)}</small><b>${ud(v)}</b></div>`).join('')}</div>`;
const fv = (v, u) => u === '#' ? String(v) : fmtN(v) + (u ? ' ' + ud(u) : '');
const sl = (id, k, v, min, max, step, lbl, unidad = '') => `<label>${esc(lbl)} <output id="o-${id}-${k}">${fv(v, unidad)}</output><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${esc(lbl)}"></label>`;
const segB = (k, ops, val) => `<div class="seg" role="group">${ops.map(([v, txt]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${esc(txt)}</button>`).join('')}</div>`;
/* enlaza controles: sliders y botones de segmento escriben en lab(id).sim y repintan solo lo calculado */
function enlaza(id, box, recalcula, completo = () => pintaSim(id)) {
  const Sm = lab(id).sim;
  box.querySelectorAll('input[type=range][data-k]').forEach(i => i.oninput = () => { Sm[i.dataset.k] = +i.value; recalcula(); experimento(id); });
  box.querySelectorAll('button[data-k][data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; Sm[b.dataset.k] = isNaN(+v) || v === '' ? v : +v; experimento(id); completo(); });
}
const salida = (id, k, v, u = '') => { const o = $('o-' + id + '-' + k); if (o) o.textContent = fv(v, u); };
const nuevoBtn = (id, txt) => `<div class="actions"><button class="btn btn-ghost btn-sm" type="button" id="b-${id}">${ico('refresh')}${esc(txt)}</button></div>`;

/* gráfico de líneas genérico: marco con rejilla y ejes (los de escala logarítmica llevan su propia función de etiqueta); «dibuja(x, y)» devuelve las series */
function grafSVG({W = 600, H = 260, L = 50, R = 14, T = 18, B = 44, xlo, xhi, ylo, yhi, nx = 5, ny = 4, xd = 0, yd = 0, xlab = '', ylab = '', titulo = '', xfmt = null, yfmt = null, xticks = null}, dibuja) {
  const x = esc1(xlo, xhi, L, W - R), y = esc1(ylo, yhi, H - B, T);
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  for (let i = 0; i <= ny; i++) { const v = ylo + (yhi - ylo) * i / ny; o += `<line x1="${L}" y1="${r1(y(v))}" x2="${W - R}" y2="${r1(y(v))}" stroke="${CL.claro}"/><text x="${L - 6}" y="${r1(y(v)) + 4}" font-size="11" text-anchor="end" fill="${CL.gris}">${esc(yfmt ? yfmt(v) : fmtN(redondea(v, yd)))}</text>`; }
  o += `<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="${CL.gris}"/>`;
  (xticks || Array.from({length: nx + 1}, (_, i) => xlo + (xhi - xlo) * i / nx)).forEach(v => { o += `<line x1="${r1(x(v))}" y1="${H - B}" x2="${r1(x(v))}" y2="${H - B + 4}" stroke="${CL.gris}"/><text x="${r1(x(v))}" y="${H - B + 17}" font-size="11" text-anchor="middle" fill="${CL.gris}">${esc(xfmt ? xfmt(v) : fmtN(redondea(v, xd)))}</text>`; });
  if (xlab) o += `<text x="${(L + W - R) / 2}" y="${H - 6}" font-size="11.5" text-anchor="middle" fill="${CL.gris}">${esc(xlab)}</text>`;
  if (ylab) o += `<text x="${L}" y="11" font-size="11.5" fill="${CL.gris}">${esc(ylab)}</text>`;
  return o + dibuja(x, y) + '</svg>';
}
/* línea de una función entre lo y hi (con límites opcionales en y) */
const camino = (f, lo, hi, x, y, col, {n = 120, w = 2.2, dash = '', ylim = null} = {}) => { let d = ''; for (let k = 0; k <= n; k++) { const v = lo + (hi - lo) * k / n; let fv = f(v); if (ylim) fv = clamp(fv, ylim[0], ylim[1]); d += (k ? 'L' : 'M') + r1(x(v)) + ',' + r1(y(fv)); } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`; };
const tx = (px, py, txt, col = CL.gris, ancla = 'start', peso = 700) => `<text x="${r1(px)}" y="${r1(py)}" font-size="11.5" font-weight="${peso}" fill="${col}" text-anchor="${ancla}">${esc(txt)}</text>`;
const log10lab = v => '10' + String(Math.round(v)).split('').map(c => SUP[c]).join('');

const ci5 = v => fmtN(redondea(v / 1e5, 2)) + '·10⁵';
const pts2 = (a, x, y, col, r = 4) => a.map(p => `<circle cx="${r1(x(p[0]))}" cy="${r1(y(p[1]))}" r="${r}" fill="${col}"/>`).join('');

/* valores con tres cifras significativas y tabla sencilla (se repiten en varios simuladores) */
const p3 = v => fmtN(+Number(v).toPrecision(3));
const tabla = (cab, filas) => `<div class="fa-tw"><table><thead><tr>${cab.map(c => `<th>${mu(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const leyenda = items => `<p class="fa-leyenda">${items.map(([c, txt]) => `<span><i style="background:${c}"></i>${esc(txt)}</span>`).join('')}</p>`;
const lx = v => Math.log10(v);
const pn = ok => ok ? t('positivo') : t('negativo');

/* marcas enteras del eje x (como mucho unas 6) y gráfico de barras sencillo (se repiten en varios simuladores) */
const ticksEnt = (n, max = 6) => { const s = Math.max(1, Math.ceil(n / max)); return Array.from({length: Math.floor(n / s) + 1}, (_, i) => i * s); };
function barrasSVG(items, {W = 600, H = 240, ymax = 100, yfmt = v => fmtN(redondea(v, 1)), titulo = '', ylab = '', ny = 4, cursiva = false} = {}) {
  const L0 = 46, R0 = 10, T0 = 20, B0 = 44, y = esc1(0, ymax, H - B0, T0), w = (W - L0 - R0) / items.length;
  let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}"><title>${esc(titulo)}</title>`;
  for (let i = 0; i <= ny; i++) { const v = ymax * i / ny; o += `<line x1="${L0}" y1="${r1(y(v))}" x2="${W - R0}" y2="${r1(y(v))}" stroke="${CL.claro}"/><text x="${L0 - 6}" y="${r1(y(v)) + 4}" font-size="11" text-anchor="end" fill="${CL.gris}">${esc(yfmt(v))}</text>`; }
  if (ylab) o += `<text x="${L0}" y="11" font-size="11.5" fill="${CL.gris}">${esc(ylab)}</text>`;
  items.forEach((it, i) => { const x0 = L0 + i * w + w * 0.18, bw = w * 0.64, v = clamp(it.v, 0, ymax);
    o += `<rect x="${r1(x0)}" y="${r1(y(v))}" width="${r1(bw)}" height="${r1(H - B0 - y(v))}" fill="${it.col || CL.azul}" rx="3"/>`
      + `<text x="${r1(x0 + bw / 2)}" y="${r1(y(v)) - 4}" font-size="11" font-weight="700" text-anchor="middle" fill="${CL.navy}">${esc(it.txt !== undefined ? it.txt : yfmt(it.v))}</text>`
      + `<text x="${r1(x0 + bw / 2)}" y="${H - B0 + 15}" font-size="10.5" text-anchor="middle" fill="${CL.gris}"${cursiva ? ' font-style="italic"' : ''}>${esc(it.lab)}</text>`; });
  return o + `<line x1="${L0}" y1="${H - B0}" x2="${W - R0}" y2="${H - B0}" stroke="${CL.gris}"/></svg>`;
}

/* 1 · mercado e inversión en I+D */
SIM.rnpv = {pinta(box) {
  const Sm = lab('rnpv').sim; const D = {v: 400, m: 30, n: 10, r: 8, c: 150, p: 15};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('chart')} ${esc(t('Un proyecto de I+D'))}</h3>
    <div class="fa-ctl">${sl('rnpv', 'v', Sm.v, 100, 1000, 50, t('Ventas máximas al año'), 'M€')}${sl('rnpv', 'm', Sm.m, 10, 60, 5, t('Margen operativo'), '%')}${sl('rnpv', 'n', Sm.n, 5, 15, 1, t('Años en el mercado'), 'años')}${sl('rnpv', 'r', Sm.r, 0, 15, 1, t('Tasa de descuento'), '%')}${sl('rnpv', 'c', Sm.c, 50, 500, 10, t('Coste de desarrollo'), 'M€')}${sl('rnpv', 'p', Sm.p, 5, 60, 1, t('Probabilidad de éxito'), '%')}</div><div id="rnOut"></div>`;
  const calc = () => {
    salida('rnpv', 'v', Sm.v, 'M€'); salida('rnpv', 'm', Sm.m, '%'); salida('rnpv', 'n', Sm.n, 'años'); salida('rnpv', 'r', Sm.r, '%'); salida('rnpv', 'c', Sm.c, 'M€'); salida('rnpv', 'p', Sm.p, '%');
    const f = ingresoNeto(Sm.v, Sm.m), vp = vpAnualidad(f, Sm.r, Sm.n), ev = rnpvDe(Sm.p, vp, Sm.c), pm = posMin(vp, Sm.c);
    const ylo = -Sm.c * 1.15, yhi = Math.max(vp - Sm.c, Sm.c * 0.3) * 1.15;
    const g = grafSVG({W: 560, H: 240, xlo: 0, xhi: 100, ylo, yhi, ny: 4, nx: 5, xlab: t('Probabilidad de éxito (%)'), ylab: t('Valor esperado (M€)'), yfmt: v => fmtN(redondea(v, 0)), xfmt: v => fmtN(redondea(v, 0))}, (x, y) =>
      `<line x1="${r1(x(0))}" y1="${r1(y(0))}" x2="${r1(x(100))}" y2="${r1(y(0))}" stroke="${CL.gris}" stroke-width="1.4" stroke-dasharray="6 4"/>`
      + camino(q => rnpvDe(q, vp, Sm.c), 0, 100, x, y, CL.azul, {n: 40, ylim: [ylo, yhi]})
      + (pm <= 100 ? `<line x1="${r1(x(pm))}" y1="${r1(y(0))}" x2="${r1(x(pm))}" y2="${r1(y(ylo))}" stroke="${CL.verde}" stroke-width="1.8" stroke-dasharray="5 3"/>` + tx(x(pm) + 6, y(ylo) - 6, t('Mínima: ') + fmtN(redondea(pm, 1)) + ' %', CL.verde, 'start') : '')
      + `<circle cx="${r1(x(Sm.p))}" cy="${r1(y(Math.max(ylo, Math.min(yhi, ev))))}" r="5.5" fill="${ev >= 0 ? CL.verde : CL.rojo}"/>`);
    $('rnOut').innerHTML = g + leyenda([[CL.azul, t('Valor esperado según la probabilidad de éxito')], [ev >= 0 ? CL.verde : CL.rojo, t('Tu proyecto')]])
      + lectura([[t('Ingreso neto al año si tiene éxito'), fmtN(redondea(f, 1)) + ' M€'], [t('Valor actual de los ingresos'), fmtN(redondea(vp, 1)) + ' M€'], [t('Valor esperado ajustado por riesgo'), fmtN(redondea(ev, 1)) + ' M€'], [t('Probabilidad de éxito mínima'), pm <= 100 ? fmtN(redondea(pm, 1)) + ' %' : t('más del 100 %: nunca compensa')]])
      + `<p class="help">${esc(t('Valor esperado = probabilidad de éxito × valor actual de los ingresos − coste de desarrollo. Los ingresos dependen del precio que aceptarían los pagadores: si las ventas máximas bajan, la probabilidad mínima sube. Es un modelo muy simplificado (sin fases, sin costes de comercialización ni impuestos) con datos simulados.'))}</p>`
      + bloqueR(`sales <- ${Sm.v}; margin <- ${Sm.m}; years <- ${Sm.n}; rate <- ${Sm.r} / 100; cost <- ${Sm.c}; pos <- ${Sm.p} / 100\nflow <- sales * margin / 100\npv <- ${Sm.r === 0 ? 'flow * years' : 'flow * (1 - (1 + rate)^-years) / rate'}      # present value of the revenues if it succeeds\nc(pv = pv, expected_value = pos * pv - cost, min_pos_pct = cost / pv * 100)`);
  };
  enlaza('rnpv', box, calc); calc();
}};

/* 2 · riesgo-beneficio absoluto frente a comparativo */
SIM.compara = {pinta(box) {
  const Sm = lab('compara').sim; const D = {rp: 40, rc: 30, rn: 25, an: 8, ac: 5};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('scale')} ${esc(t('Tres tratamientos y un suceso'))}</h3>
    <div class="fa-ctl">${sl('compara', 'rp', Sm.rp, 10, 80, 1, t('Pacientes con el suceso con placebo'), '%')}${sl('compara', 'rc', Sm.rc, 5, 80, 1, t('Con el comparador activo'), '%')}${sl('compara', 'rn', Sm.rn, 5, 80, 1, t('Con el fármaco nuevo'), '%')}${sl('compara', 'ac', Sm.ac, 0, 30, 1, t('Efectos adversos con el comparador'), '%')}${sl('compara', 'an', Sm.an, 0, 30, 1, t('Efectos adversos con el fármaco nuevo'), '%')}</div><div id="cpOut"></div>`;
  const calc = () => {
    ['rp', 'rc', 'rn', 'ac', 'an'].forEach(k => salida('compara', k, Sm[k], '%'));
    const aP = arrDe(Sm.rp, Sm.rn), aC = arrDe(Sm.rp, Sm.rc), aV = arrDe(Sm.rc, Sm.rn), dano = Sm.an - Sm.ac;
    const nnt = aV > 0 ? nntDe(aV) : null, rr = aV > 0 ? rrrDe(Sm.rc, Sm.rn) : null, lh = aV > 0 && dano > 0 ? lhhDe(aV, dano) : null;
    const g = barrasSVG([{lab: t('Placebo'), v: Sm.rp, col: CL.gris, txt: fmtN(Sm.rp) + ' %'}, {lab: t('Comparador activo'), v: Sm.rc, col: CL.azul, txt: fmtN(Sm.rc) + ' %'}, {lab: t('Fármaco nuevo'), v: Sm.rn, col: CL.vio, txt: fmtN(Sm.rn) + ' %'}], {W: 560, H: 220, ymax: 100, yfmt: v => fmtN(redondea(v, 0)), ylab: t('Pacientes con el suceso (%)'), titulo: t('Riesgo del suceso con cada tratamiento'), ny: 4});
    $('cpOut').innerHTML = g
      + lectura([[t('Reducción absoluta del nuevo frente al placebo'), fmtN(redondea(aP, 1)) + ' ' + t('puntos')], [t('Reducción absoluta del comparador frente al placebo'), fmtN(redondea(aC, 1)) + ' ' + t('puntos')], [t('Reducción absoluta del nuevo frente al comparador'), fmtN(redondea(aV, 1)) + ' ' + t('puntos')], [t('Número necesario a tratar frente al comparador'), nnt === null ? t('no hay ventaja') : fmtN(redondea(nnt, 1))], [t('Reducción relativa frente al comparador'), rr === null ? '—' : fmtN(redondea(rr, 1)) + ' %'], [t('Pacientes que se benefician por cada uno con un efecto adverso'), lh === null ? (aV > 0 ? t('no hay más efectos adversos') : '—') : fmtN(redondea(lh, 1))]])
      + `<p class="help">${esc(t('La reducción absoluta es la diferencia entre los porcentajes con el suceso; el número necesario a tratar es 100 dividido entre esa diferencia; la reducción relativa es esa diferencia dividida entre el riesgo de partida. Un fármaco puede superar claramente al placebo y aportar poco frente al tratamiento que ya se usa: los pagadores piden esa comparación. Los datos son simulados y el balance con el daño es una simplificación (los daños no son todos iguales de graves).'))}</p>`
      + bloqueR(`r_placebo <- ${Sm.rp}; r_comparator <- ${Sm.rc}; r_new <- ${Sm.rn}; ae_new <- ${Sm.an}; ae_comp <- ${Sm.ac}\narr <- r_comparator - r_new                 # absolute reduction vs comparator (points)\nc(arr_vs_placebo = r_placebo - r_new, arr_vs_comparator = arr, nnt = 100 / arr,\n  rrr_pct = arr / r_comparator * 100, lhh = arr / (ae_new - ae_comp))`);
  };
  enlaza('compara', box, calc); calc();
}};

/* 3 · evaluación económica: coste-efectividad */
SIM.coste = {pinta(box) {
  const Sm = lab('coste').sim; const D = {dC: 9000, an: 5, du: 0.08, l: 30000};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('target')} ${esc(t('Un tratamiento nuevo frente al habitual'))}</h3>
    <div class="fa-ctl">${sl('coste', 'dC', Sm.dC, -5000, 30000, 500, t('Coste adicional por paciente'), '€')}${sl('coste', 'an', Sm.an, 1, 10, 1, t('Años con el efecto'), 'años')}${sl('coste', 'du', Sm.du, -0.1, 0.3, 0.01, t('Mejora de la calidad de vida (utilidad)'))}${sl('coste', 'l', Sm.l, 10000, 60000, 5000, t('Umbral que el sistema paga por AVAC'), '€')}</div><div id="coOut"></div>`;
  const calc = () => {
    salida('coste', 'dC', Sm.dC, '€'); salida('coste', 'an', Sm.an, 'años'); salida('coste', 'du', Sm.du); salida('coste', 'l', Sm.l, '€');
    const dE = redondea(qalyGan(Sm.an, Sm.du, 0), 3), nmb = nmbDe(Sm.l, dE, Sm.dC), dec = decisionCE(Sm.dC, dE, Sm.l);
    const ic = dE > 0 && Sm.dC > 0 ? icerDe(Sm.dC, dE) : null;
    const xlo = dE < -0.5 ? -1 : -0.5, xhi = Math.max(1.5, nice4(dE * 1.2)), need = Math.max(Sm.dC * 1.3, Sm.l * Math.max(dE * 1.6, 0.6), 10000), stp = need <= 40000 ? 10000 : 20000, ylo = -stp, yhi = Math.ceil(need / stp) * stp;
    const NOMD = {ce: t('Coste-efectiva: la razón queda por debajo del umbral'), nce: t('No coste-efectiva: la razón queda por encima del umbral'), dom: t('Dominante: es más eficaz y más barata'), domd: t('Dominada: es menos eficaz y más cara'), sw: t('Más barata y menos eficaz: se decide si el ahorro compensa lo que se pierde')};
    const col = dec === 'ce' || dec === 'dom' ? CL.verde : dec === 'sw' ? CL.naranja : CL.rojo;
    const g = grafSVG({W: 560, H: 250, xlo, xhi, ylo, yhi, ny: (yhi - ylo) / stp, nx: 4, xlab: t('AVAC adicionales por paciente'), ylab: t('Coste adicional (miles de €)'), yfmt: v => fmtN(redondea(v / 1000, 0)), xfmt: v => fmtN(redondea(v, 1))}, (x, y) =>
      `<line x1="${r1(x(xlo))}" y1="${r1(y(0))}" x2="${r1(x(xhi))}" y2="${r1(y(0))}" stroke="${CL.gris}" stroke-width="1.2"/><line x1="${r1(x(0))}" y1="${r1(y(ylo))}" x2="${r1(x(0))}" y2="${r1(y(yhi))}" stroke="${CL.gris}" stroke-width="1.2"/>`
      + camino(q => Sm.l * q, 0, Math.min(xhi, yhi / Sm.l), x, y, CL.naranja, {n: 40, ylim: [ylo, yhi]})
      + tx(x(Math.min(xhi, yhi / Sm.l)) - 6, y(Math.min(yhi, Sm.l * xhi)) + 14, t('Umbral'), CL.naranja, 'end')
      + `<circle cx="${r1(x(Math.max(xlo, Math.min(xhi, dE))))}" cy="${r1(y(Math.max(ylo, Math.min(yhi, Sm.dC))))}" r="6" fill="${col}"/>`);
    $('coOut').innerHTML = g + leyenda([[CL.naranja, t('Línea del umbral (coste = umbral × AVAC)')], [col, t('Tu tratamiento')]])
      + `<p class="help" style="border-left:5px solid ${col};padding-left:12px;margin-top:10px"><b>${NOMD[dec]}</b></p>`
      + lectura([[t('AVAC adicionales por paciente (años × mejora)'), fmtN(redondea(dE, 2))], [t('Razón de coste-efectividad incremental'), ic === null ? '—' : fmtN(redondea(ic, 0)) + ' € ' + t('por AVAC')], [t('Beneficio monetario neto por paciente'), fmtN(redondea(nmb, 0)) + ' €']])
      + `<p class="help">${esc(t('Razón = coste adicional / AVAC adicionales. Es coste-efectiva si queda por debajo del umbral; el beneficio monetario neto (umbral × AVAC − coste) resume lo mismo en una cifra y es positivo cuando lo es. El umbral es una convención que varía entre países y no hay un valor único: 30 000 € por AVAC es solo un ejemplo docente. Los datos son simulados.'))}</p>`
      + bloqueR(`dC <- ${Sm.dC}; years <- ${Sm.an}; du <- ${Sm.du}; lambda <- ${Sm.l}\ndE <- years * du                      # additional QALYs\nc(icer = dC / dE, nmb = lambda * dE - dC, cost_effective = (lambda * dE - dC) >= 0)`);
  };
  enlaza('coste', box, calc); calc();
}};

/* 4 · impacto presupuestario */
SIM.presupuesto = {pinta(box) {
  const Sm = lab('presupuesto').sim; const D = {e: 10000, u: 20, cn: 10000, ce: 3000, d: 60, b: 150};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('layers')} ${esc(t('Un año de tratamiento en un sistema de salud'))}</h3>
    <div class="fa-ctl">${sl('presupuesto', 'e', Sm.e, 1000, 50000, 1000, t('Pacientes elegibles'))}${sl('presupuesto', 'u', Sm.u, 5, 60, 5, t('Reciben el tratamiento nuevo'), '%')}${sl('presupuesto', 'cn', Sm.cn, 2000, 30000, 1000, t('Coste anual por paciente: nuevo'), '€')}${sl('presupuesto', 'ce', Sm.ce, 0, 15000, 500, t('Coste anual por paciente: habitual'), '€')}${sl('presupuesto', 'd', Sm.d, 0, 100, 10, t('Pacientes que desplaza del tratamiento habitual'), '%')}${sl('presupuesto', 'b', Sm.b, 20, 500, 10, t('Presupuesto del grupo de medicamentos'), 'M€')}</div><div id="pbOut"></div>`;
  const calc = () => {
    salida('presupuesto', 'e', Sm.e); salida('presupuesto', 'u', Sm.u, '%'); salida('presupuesto', 'cn', Sm.cn, '€'); salida('presupuesto', 'ce', Sm.ce, '€'); salida('presupuesto', 'd', Sm.d, '%'); salida('presupuesto', 'b', Sm.b, 'M€');
    const nt = tratadosDe(Sm.e, Sm.u), br = costeBruto(nt, Sm.cn), ne = costeNeto(nt, Sm.cn, Sm.ce, Sm.d), ah = br - ne, pc = pctPresup(ne, Sm.b);
    const ymax = nice4(Math.max(br, Sm.b * 0.1, 1) * 1.1);
    $('pbOut').innerHTML = barrasSVG([{lab: t('Coste bruto'), v: br, col: CL.azul, txt: fmtN(redondea(br, 1))}, {lab: t('Ahorro por desplazamiento'), v: ah, col: CL.verde, txt: fmtN(redondea(ah, 1))}, {lab: t('Coste neto'), v: Math.max(ne, 0), col: CL.vio, txt: fmtN(redondea(ne, 1))}], {W: 560, H: 220, ymax, yfmt: v => fmtN(redondea(v, 1)), ylab: 'M€', titulo: t('Coste anual del tratamiento nuevo'), ny: 4})
      + lectura([[t('Pacientes tratados'), fmtN(redondea(nt, 0))], [t('Coste bruto anual'), fmtN(redondea(br, 2)) + ' M€'], [t('Coste neto anual'), fmtN(redondea(ne, 2)) + ' M€'], [t('Parte del presupuesto del grupo'), fmtN(redondea(pc, 1)) + ' %']])
      + `<p class="help">${esc(t('Coste bruto = pacientes tratados × coste por paciente del tratamiento nuevo. Coste neto = bruto − lo que se deja de gastar en el tratamiento habitual de los pacientes que desplaza. El impacto presupuestario responde a otra pregunta que el coste-efectividad: aunque un tratamiento sea coste-efectivo, el pagador debe poder asumir su coste. Es un modelo de un solo año con datos simulados (sin crecimiento de la población ni cambios de uso).'))}</p>`
      + bloqueR(`eligible <- ${Sm.e}; uptake <- ${Sm.u} / 100; c_new <- ${Sm.cn}; c_usual <- ${Sm.ce}; displaced <- ${Sm.d} / 100; budget <- ${Sm.b}\ntreated <- eligible * uptake\ngross <- treated * c_new / 1e6                        # million euros\nnet <- treated * (c_new - c_usual * displaced) / 1e6\nc(treated = treated, gross = gross, net = net, pct_budget = net / budget * 100)`);
  };
  enlaza('presupuesto', box, calc); calc();
}};

/* 5 · precio y reembolso */
SIM.precio = {pinta(box) {
  const Sm = lab('precio').sim; const D = {l: 30000, q: 0.4, s: 1000, lista: 15000, re: 20, p1: 12000, p2: 14000, p3: 16000};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('calendar')} ${esc(t('Del valor al precio'))}</h3>
    <div class="fa-ctl">${sl('precio', 'l', Sm.l, 20000, 50000, 5000, t('Umbral que el sistema paga por AVAC'), '€')}${sl('precio', 'q', Sm.q, 0.1, 1, 0.05, t('AVAC adicionales por paciente'))}${sl('precio', 's', Sm.s, 0, 10000, 500, t('Ahorro en otros costes por paciente'), '€')}${sl('precio', 'lista', Sm.lista, 5000, 30000, 500, t('Precio de lista por paciente'), '€')}${sl('precio', 're', Sm.re, 0, 50, 5, t('Descuento confidencial'), '%')}${sl('precio', 'p1', Sm.p1, 5000, 30000, 500, t('País de referencia 1'), '€')}${sl('precio', 'p2', Sm.p2, 5000, 30000, 500, t('País de referencia 2'), '€')}${sl('precio', 'p3', Sm.p3, 5000, 30000, 500, t('País de referencia 3'), '€')}</div><div id="prOut"></div>`;
  const calc = () => {
    salida('precio', 'l', Sm.l, '€'); salida('precio', 'q', Sm.q); salida('precio', 's', Sm.s, '€'); salida('precio', 'lista', Sm.lista, '€'); salida('precio', 're', Sm.re, '%'); ['p1', 'p2', 'p3'].forEach(k => salida('precio', k, Sm[k], '€'));
    const tp = techoValor(Sm.l, Sm.q, Sm.s), pn = precioNeto(Sm.lista, Sm.re), rf = precioRef([Sm.p1, Sm.p2, Sm.p3]), dn = Sm.lista > tp ? descNecesario(Sm.lista, tp) : 0;
    const ymax = nice4(Math.max(Sm.lista, tp, rf) * 1.1);
    $('prOut').innerHTML = barrasSVG([{lab: t('Precio de lista'), v: Sm.lista, col: CL.azul, txt: fmtN(redondea(Sm.lista, 0))}, {lab: t('Precio neto'), v: pn, col: CL.vio, txt: fmtN(redondea(pn, 0))}, {lab: t('Máximo por valor'), v: tp, col: CL.verde, txt: fmtN(redondea(tp, 0))}, {lab: t('Referencia externa'), v: rf, col: CL.naranja, txt: fmtN(redondea(rf, 0))}], {W: 560, H: 230, ymax, yfmt: v => fmtN(redondea(v, 0)), ylab: t('€ por paciente'), titulo: t('Cuatro precios por paciente'), ny: 4})
      + lectura([[t('Precio máximo que sigue siendo coste-efectivo'), fmtN(redondea(tp, 0)) + ' €'], [t('Precio neto tras el descuento'), fmtN(redondea(pn, 0)) + ' €'], [t('¿El precio neto es coste-efectivo?'), pn <= tp ? t('sí') : t('no: supera el máximo')], [t('Precio por referenciación externa (media)'), fmtN(redondea(rf, 0)) + ' €'], [t('Descuento sobre la lista para llegar al máximo'), fmtN(redondea(dn, 1)) + ' %']])
      + `<p class="help">${esc(t('Precio máximo por valor = umbral × AVAC adicionales + ahorro en otros costes. Un descuento confidencial baja el precio neto sin cambiar el precio de lista que ven los demás países: por eso las empresas lo prefieren cuando los países se referencian entre sí. Los precios de referencia, el umbral y el descuento son ejemplos simulados; las reglas reales de cada país son más variadas (acuerdos de riesgo compartido, topes, precios por indicación).'))}</p>`
      + bloqueR(`lambda <- ${Sm.l}; dq <- ${Sm.q}; saving <- ${Sm.s}; list_price <- ${Sm.lista}; rebate <- ${Sm.re} / 100; ref <- c(${Sm.p1}, ${Sm.p2}, ${Sm.p3})\nmax_price <- lambda * dq + saving                   # maximum cost-effective price per patient\nnet_price <- list_price * (1 - rebate)\nc(max_price = max_price, net_price = net_price, reference_price = mean(ref),\n  discount_needed_pct = max(0, (list_price - max_price) / list_price * 100))`);
  };
  enlaza('precio', box, calc); calc();
}};

/* 6 · incertidumbre y comunicación de la evaluación */
SIM.incertidumbre = {pinta(box) {
  const Sm = lab('incertidumbre').sim; const D = {dC: 9000, dE: 0.4, cf: 15000, pc: 0, l: 30000, sd: 10000};
  Object.keys(D).forEach(k => { Sm[k] = Sm[k] ?? D[k]; });
  box.innerHTML = `<h3>${ico('search')} ${esc(t('¿Cuánto nos fiamos de la conclusión?'))}</h3>
    <div class="fa-ctl">${sl('incertidumbre', 'dC', Sm.dC, 3000, 30000, 500, t('Coste adicional por paciente'), '€')}${sl('incertidumbre', 'dE', Sm.dE, 0.1, 1, 0.05, t('AVAC adicionales por paciente'))}${sl('incertidumbre', 'cf', Sm.cf, 2000, 30000, 1000, t('Parte del coste que es el fármaco'), '€')}${sl('incertidumbre', 'pc', Sm.pc, -50, 50, 5, t('Cambio del precio del fármaco'), '%')}${sl('incertidumbre', 'l', Sm.l, 10000, 60000, 5000, t('Umbral que el sistema paga por AVAC'), '€')}${sl('incertidumbre', 'sd', Sm.sd, 2000, 40000, 2000, t('Dispersión del beneficio monetario neto'), '€')}</div><div id="inOut"></div><div id="inOut2"></div>`;
  const calc = () => {
    salida('incertidumbre', 'dC', Sm.dC, '€'); salida('incertidumbre', 'dE', Sm.dE); salida('incertidumbre', 'cf', Sm.cf, '€'); salida('incertidumbre', 'pc', Sm.pc, '%'); salida('incertidumbre', 'l', Sm.l, '€'); salida('incertidumbre', 'sd', Sm.sd, '€');
    const dCn = Sm.dC + Sm.cf * Sm.pc / 100, ic = icerPrecio(Sm.dC, Sm.dE, Sm.cf, Sm.pc), nmb = nmbDe(Sm.l, Sm.dE, dCn), pr = probCE(nmb, Sm.sd), pcEq = (Sm.l * Sm.dE - Sm.dC) / Sm.cf * 100;
    const ylo = 0, yhi = nice4(Math.max(Sm.l * 1.6, icerPrecio(Sm.dC, Sm.dE, Sm.cf, 50), 10000));
    const g = grafSVG({W: 560, H: 230, xlo: -50, xhi: 50, ylo, yhi, ny: 4, nx: 4, xlab: t('Cambio del precio del fármaco (%)'), ylab: t('Razón (miles de € por AVAC)'), yfmt: v => fmtN(redondea(v / 1000, 0)), xfmt: v => fmtN(redondea(v, 0))}, (x, y) =>
      camino(q => icerPrecio(Sm.dC, Sm.dE, Sm.cf, q), -50, 50, x, y, CL.azul, {n: 40, ylim: [ylo, yhi]})
      + `<line x1="${r1(x(-50))}" y1="${r1(y(Sm.l))}" x2="${r1(x(50))}" y2="${r1(y(Sm.l))}" stroke="${CL.naranja}" stroke-width="1.8" stroke-dasharray="6 4"/>` + tx(x(50) - 4, y(Sm.l) - 6, t('Umbral'), CL.naranja, 'end')
      + `<circle cx="${r1(x(Sm.pc))}" cy="${r1(y(Math.max(ylo, Math.min(yhi, ic))))}" r="5.5" fill="${ic <= Sm.l ? CL.verde : CL.rojo}"/>`);
    const ceac = grafSVG({W: 560, H: 220, xlo: 0, xhi: 80000, ylo: 0, yhi: 100, ny: 4, nx: 4, xlab: t('Umbral por AVAC (miles de €)'), ylab: t('Probabilidad de ser coste-efectivo (%)'), yfmt: v => fmtN(redondea(v, 0)), xfmt: v => fmtN(redondea(v / 1000, 0))}, (x, y) =>
      camino(q => probCE(nmbDe(q, Sm.dE, dCn), Sm.sd), 0, 80000, x, y, CL.vio, {n: 60, ylim: [0, 100]})
      + `<line x1="${r1(x(Sm.l))}" y1="${r1(y(0))}" x2="${r1(x(Sm.l))}" y2="${r1(y(100))}" stroke="${CL.naranja}" stroke-width="1.6" stroke-dasharray="5 3"/>`
      + `<circle cx="${r1(x(Sm.l))}" cy="${r1(y(pr))}" r="5.5" fill="${CL.naranja}"/>` + tx(x(Sm.l) + 8, y(pr) - 8, fmtN(redondea(pr, 0)) + ' %', CL.naranja, 'start'));
    $('inOut').innerHTML = g + leyenda([[CL.azul, t('Razón según el precio del fármaco')], [CL.naranja, t('Umbral')]]);
    $('inOut2').innerHTML = ceac + leyenda([[CL.vio, t('Probabilidad de ser coste-efectivo según el umbral')], [CL.naranja, t('Tu umbral')]])
      + lectura([[t('Razón con el precio cambiado'), fmtN(redondea(ic, 0)) + ' € ' + t('por AVAC')], [t('Beneficio monetario neto medio'), fmtN(redondea(nmb, 0)) + ' €'], [t('Probabilidad de ser coste-efectivo'), fmtN(redondea(pr, 1)) + ' %'], [t('Cambio de precio que iguala la razón al umbral'), fmtN(redondea(pcEq, 0)) + ' %']])
      + `<p class="help">${esc(t('Un análisis de sensibilidad cambia un parámetro cada vez (aquí, el precio del fármaco) para ver si la conclusión se mantiene; uno probabilístico resume la incertidumbre conjunta como la probabilidad de que el tratamiento sea coste-efectivo (aquí con una aproximación normal del beneficio monetario neto y una dispersión fija, que es una simplificación). La lista de comprobación CHEERS 2022 pide comunicar los supuestos y estos análisis para que otra persona pueda juzgar el estudio. Los datos son simulados.'))}</p>`
      + bloqueR(`dC <- ${Sm.dC}; dE <- ${Sm.dE}; drug <- ${Sm.cf}; change <- ${Sm.pc} / 100; lambda <- ${Sm.l}; sd_nmb <- ${Sm.sd}\ndC_new <- dC + drug * change\nnmb <- lambda * dE - dC_new\nc(icer = dC_new / dE, nmb = nmb, prob_cost_effective_pct = pnorm(nmb / sd_nmb) * 100)`);
  };
  enlaza('incertidumbre', box, calc); calc();
}};

/* ══ PORTADA, RUTA Y PROGRESO ══ */
function tarjetaLab(m, D, rec) {
  const Lb = S.labs[m.id], p = domLab(m.id, D), est = !Lb || (!Lb.pre && !Lb.exp) ? t('Sin empezar') : Lb.fase < 3 ? t('Fase {0} de 4: {1}', Lb.fase + 1, t(FASES[Lb.fase])) : hechas().includes(m.id) ? t('Completado') : t('Practicando');
  return `<button type="button" class="fa-lcard${rec ? ' fa-rec' : ''}" style="--c:${m.c}" data-lab="${m.id}"><span class="fa-lt">${ico(m.ico)}${esc(L(m.t))}</span><small>${esc(L(m.d))}</small><span class="fa-row"><span class="fa-chip">${esc(est)}</span><span class="fa-chip vio">${m.temas.join(' · ')}</span></span><span class="fa-bar" role="img" aria-label="${esc(t('Dominio mínimo de sus temas: {0} %', pct(p)))}"><span style="width:${pct(p)}%"></span></span></button>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-lab]'); if (b && (b.classList.contains('fa-lcard') || b.classList.contains('fa-link'))) go(hubDe(b.dataset.lab)); });
function pintaInicio() {
  const D = dom(); $('inicioLabs').innerHTML = MISIONES.map(m => tarjetaLab(m, D, false)).join('');
  const n = S.log.filter(x => x.v === 'respuesta').length;
  $('inicioProj').innerHTML = n && !MODO_DEMO ? `${esc(t('Llevas {0} respuestas en este navegador.', n))} <button class="btn btn-ghost btn-sm" id="btnCont" type="button">${esc(t('Seguir mi ruta'))}</button>` : '';
  $('inicioRA').innerHTML = `<ul class="fa-ra">${RA.map(r => `<li><b>${r.id}</b> ${esc(L(r.txt))} <span class="fa-chip ${r.literal ? 'ok' : 'aviso'}">${esc(r.literal ? t('literal · {0}', r.fuente) : t('propuesta pendiente de revisión'))}</span><small>${esc(t('Cómo se comprueba aquí:'))} ${esc(L(r.medible))}</small></li>`).join('')}</ul><p class="help">${esc(L(LABS.meta.aviso))}</p>`;
}
$('btnStart').onclick = () => go(1);
document.addEventListener('click', e => { if (e.target.id === 'btnCont') go(1); });
function pintaRuta() {
  const D = dom(), sm = siguienteMision(MISIONES, D, hechas()), m = mision(sm.id), tm = m.temas.reduce((a, x) => D[x].p < D[a].p ? x : a, m.temas[0]);
  const rep = pendientesRepaso(S.cajas);
  $('rutaNext').innerHTML = `<div class="card fa-next" style="--c:${m.c}"><div class="sh-ico" style="--c:${m.c}">${ico(m.ico)}</div><div style="flex:1;min-width:220px"><p class="fa-kicker">${esc(t('Te recomendamos'))}</p><h3 style="margin:0">${esc(L(m.t))}</h3>
    <p>${esc(sm.motivo === 'pendiente_menor_dominio' ? t('Es el laboratorio pendiente con el tema que menos dominas: {0} ({1}), con un {2} % de dominio estimado.', tm, L(temaDe(tm).t), pct(D[tm].p)) : t('Has completado todos: repasa el de menor dominio, {0} ({1} %).', tm, pct(D[tm].p)))}</p></div>
    <button class="btn btn-primary" type="button" data-lab="${m.id}" id="btnIrRec">${esc(t('Ir al laboratorio'))}${ico('right')}</button></div>
    ${rep.length ? `<div class="card"><h3>${ico('refresh')} ${esc(t('Repasos que tocan hoy ({0})', rep.length))}</h3><div class="fa-row">${rep.slice(0, 8).map(k => { const [lb, pl] = k.split('.'); return `<button class="btn btn-ghost btn-sm" type="button" data-rep="${k}">${esc(L(mision(lb).t))} · ${esc(t('caja {0}', S.cajas[k].caja))}</button>`; }).join('')}</div><p class="help">${esc(t('Repaso espaciado (cajas de Leitner): lo que fallas vuelve pronto; lo que aciertas, cada vez más tarde.'))}</p></div>` : ''}`;
  $('rutaLabs').innerHTML = MISIONES.map(x => tarjetaLab(x, D, x.id === m.id)).join('');
  $('btnIrRec').onclick = () => go(hubDe(m.id));
}
document.addEventListener('click', e => { const b = e.target.closest('[data-rep]'); if (!b) return; const [lb, pl] = b.dataset.rep.split('.'), Lb = lab(lb); if (Lb.fase < 3) Lb.fase = 3; if (!Lb.cur || Lb.cur.res) nuevoPost(lb, pl); go(hubDe(lb)); });
function pintaProgreso() {
  const D = dom(), pp = prePost(S.labs), rep = pendientesRepaso(S.cajas);
  $('progPP').innerHTML = `<h3>${ico('target')} ${esc(t('Predicción frente a práctica'))}</h3>${pp.n ? `<div class="fa-read"><div><small>${esc(t('Predicciones (pre)'))}</small><b>${pp.pre} %</b></div><div><small>${esc(t('Práctica (post)'))}</small><b>${pp.post} %</b></div><div><small>${esc(t('Ganancia normalizada'))}</small><b>${pp.g === null ? '—' : fmtN(pp.g)}</b></div></div>
    <p class="help">${esc(t('Calculado con {0} laboratorio(s) que tienen predicción y práctica. Ganancia de Hake: (post − pre) / (100 − pre). Es un indicador de tu progreso, no una nota.', pp.n))}</p>` : `<p class="empty">${esc(t('Completa la predicción y al menos un reto de práctica en un laboratorio para ver este indicador.'))}</p>`}`;
  $('progRep').innerHTML = `<h3>${ico('refresh')} ${esc(t('Repaso espaciado'))}</h3><p>${esc(rep.length ? t('Te tocan {0} repaso(s) hoy.', rep.length) : t('No te toca ningún repaso ahora.'))}</p>${rep.length ? `<button class="btn btn-primary btn-sm" type="button" data-rep="${rep[0]}">${esc(t('Empezar el primero'))}</button>` : ''}<p class="help">${esc(t('Intervalos de 1, 2, 4, 8 y 16 días según la caja.'))}</p>`;
  $('progTemas').innerHTML = `<h3>${ico('chart')} ${esc(t('Dominio estimado por tema'))}</h3>${TEMAS.map(x => barraTema(x.id, D[x.id].p, {A: '#6B4FA8', B: '#2F6E8C', C: '#A66A00'}[x.mod])).join('')}<p class="help">${esc(t('Probabilidad de dominio según tus respuestas (BKT); baja poco a poco si pasan días sin practicar (semivida de 14 días). Empieza en el 20 %.'))}</p>`;
  $('progLabs').innerHTML = `<h3>${ico('grid')} ${esc(t('Laboratorios'))}</h3><div class="fa-tw"><table><thead><tr><th>${esc(t('Laboratorio'))}</th><th>${esc(t('Fase'))}</th><th>${esc(t('Predicción'))}</th><th>${esc(t('Práctica'))}</th></tr></thead><tbody>
    ${MISIONES.map(m => { const Lb = S.labs[m.id]; return `<tr><td><button class="fa-link" type="button" data-lab="${m.id}">${esc(L(m.t))}</button></td><td>${Lb ? Math.min(4, Lb.fase + 1) + '/4' : '—'}</td><td>${Lb && Lb.pre ? (Lb.pre.ok ? '✓' : '✕') : '—'}</td><td>${Lb && Lb.post.length ? Lb.post.filter(x => x.ok).length + '/' + Lb.post.length : '—'}</td></tr>`; }).join('')}</tbody></table></div>`;
  $('progExport').innerHTML = `<h3>${ico('download')} ${esc(t('Tu registro anónimo'))}</h3><p>${esc(t('Si participas en un estudio, puedes descargar tu registro y entregarlo a tu profesorado. Es voluntario: el seudónimo {0} es aleatorio, no lleva la hora exacta y no incluye tus textos salvo que lo marques.', S.pid))}</p>
    <label class="fa-chk"><input type="checkbox" id="expTextos"> ${esc(t('Incluir mis explicaciones escritas (texto libre)'))}</label>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnExport">${esc(t('Descargar mi registro (JSON)'))}</button><button class="btn btn-ghost" type="button" id="btnDicc">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnBorrar">${ico('trash')}${esc(t('Borrar mis datos'))}</button></div>
    <p class="help">${esc(t('Para publicar resultados con estos datos hacen falta la aprobación del OEP de la UMH, el consentimiento informado y, idealmente, un prerregistro en OSF.'))}</p>`;
  $('btnExport').onclick = () => { const j = registroExport($('expTextos').checked); dl(`umh8700_${S.pid}.json`, JSON.stringify(j, null, 1), 'application/json'); };
  $('btnDicc').onclick = descargaDicc;
  $('btnBorrar').onclick = async () => { if (!confirm(t('¿Borrar todo tu progreso de este navegador? No se puede deshacer.'))) return; S = nuevoS(); await guardaYa(); go(0); toast(t('Datos borrados.')); };
}
function registroExport(conTextos) {
  const r0 = (S.log[0] || {ts: Date.now()}).ts, D = dom(), pp = prePost(S.labs);
  const ev = S.log.map(e => { const o = {t: Math.round((e.ts - r0) / 1000), v: e.v}; ['lab', 'pl', 'tema', 'ok', 'pre', 'ms', 'pistas', 'conf', 'conceptos', 'quitadas'].forEach(k => { if (e[k] !== undefined) o[k] = e[k]; }); return o; });
  if (conTextos) MISIONES.forEach(m => { const x = S.labs[m.id]; if (x && x.expl && x.expl.texto) ev.push({t: null, v: 'explicacion', lab: m.id, texto: x.expl.texto}); });
  const dominio = {}; Object.keys(D).forEach(k => dominio[k] = redondea(D[k].p, 3));
  return {esquema: ESQUEMA, version: 1, app: APP, pid: S.pid, demo: MODO_DEMO || undefined, dia: new Date().toISOString().slice(0, 10), idioma: LANG, eventos: ev, resumen: {pre: pp.pre, post: pp.post, g: pp.g, n_labs: pp.n, dominio}};
}
const descargaDicc = () => dl('umh8700_diccionario.csv', csvDe(['campo', 'tipo', 'descripcion'], DICCIONARIO), 'text/csv;charset=utf-8');

/* ══ PANEL DEL PROFESORADO ══ */
let AGR = null;
function pintaProf() {
  $('profTextos').innerHTML = `<h3>${ico('doc')} ${esc(t('Textos de los laboratorios (labs.json)'))}</h3><p>${esc(t('Todos los textos docentes están en un JSON con los tres idiomas. Descárgalo, corrígelo (sin cambiar las claves ni los huecos {0}, {1}…) y vuelve a cargarlo: la app lo valida y lo guarda en este navegador.'))}</p>
    <div class="actions"><button class="btn btn-primary" type="button" id="btnLabsDl">${ico('download')}${esc(t('Descargar labs.json'))}</button><label class="btn btn-ghost" for="labsUp">${ico('upload')}${esc(t('Cargar un labs.json corregido'))}</label><input type="file" id="labsUp" accept=".json,application/json" hidden><button class="btn btn-ghost" type="button" id="btnLabsReset">${esc(t('Volver a los textos originales'))}</button></div><p class="help" id="labsEst">${esc(LABS_PROPIO ? t('Estás usando textos cargados por el profesorado en este navegador.') : t('Estás usando los textos originales de la app.'))}</p>`;
  $('btnLabsDl').onclick = () => dl('labs.json', JSON.stringify(LABS, null, 1), 'application/json');
  $('labsUp').onchange = async e => { const f = e.target.files[0]; if (!f) return; let j; try { j = JSON.parse(await f.text()); } catch { return ($('labsEst').textContent = t('El fichero no es un JSON válido.')); }
    const err = validaLabs(j); if (err.length) { $('labsEst').innerHTML = esc(t('No se ha cargado: {0} problema(s).', err.length)) + '<br><code>' + esc(err.slice(0, 8).join(' · ')) + '</code>'; return; }
    await kv('readwrite', s => s.put(j, 'labs_custom')); aplicaLabs(j); toast(t('Textos cargados y validados.')); pintaProf(); };
  $('btnLabsReset').onclick = async () => { await kv('readwrite', s => s.delete('labs_custom')); location.reload(); };
  const A = AGR;
  $('profRegistros').innerHTML = `<h3>${ico('chart')} ${esc(t('Registros del alumnado'))}</h3><p>${esc(t('Carga los ficheros JSON que el alumnado te haya entregado voluntariamente. Se analizan aquí mismo; no se envían a ningún sitio.'))}</p>
    <div class="actions"><label class="btn btn-primary" for="regUp">${ico('upload')}${esc(t('Cargar registros (JSON)'))}</label><input type="file" id="regUp" accept=".json,application/json" multiple hidden><button class="btn btn-ghost" type="button" id="btnDicc2">${esc(t('Diccionario de datos (CSV)'))}</button><button class="btn btn-ghost" type="button" id="btnPy">${esc(t('Script de análisis (Python)'))}</button></div>
    ${A ? `<div class="fa-read"><div><small>${esc(t('Registros válidos'))}</small><b>${A.n}</b></div><div><small>${esc(t('Pre medio'))}</small><b>${A.pre ?? '—'} %</b></div><div><small>${esc(t('Post medio'))}</small><b>${A.post ?? '—'} %</b></div><div><small>${esc(t('Ganancia media (n)'))}</small><b>${A.g ?? '—'} (${A.nG})</b></div></div>${A.descartados ? `<p class="aviso">${esc(t('{0} fichero(s) descartados por no tener el formato del registro.', A.descartados))}</p>` : ''}
      <h4>${esc(t('Propuestas de mejora (las decide el profesorado)'))}</h4><ul>${A.propuestas.map(p => `<li>${esc(t({dificil: 'Revisar «{0}»: solo acierta el {1} %; puede ser confuso o necesitar más práctica.', facil: '«{0}» lo acierta el {1} %: quizá conviene subir la dificultad.', discrimina: '«{0}» discrimina poco (r = {1}): revisa si mide lo mismo que el resto.', tema: 'El tema {0} tiene un dominio medio del {1} %: refuérzalo en clase.'}[p.tipo], p.k, p.tipo === 'discrimina' ? fmtN(p.v) : pct(p.v)))}</li>`).join('') || `<li>${esc(t('Sin propuestas con los datos actuales (hacen falta al menos 3–5 estudiantes por reto).'))}</li>`}</ul>
      <div class="fa-tw"><table><thead><tr><th>${esc(t('Reto'))}</th><th>n</th><th>${esc(t('Intentos'))}</th><th>${esc(t('Dificultad (p)'))}</th><th>${esc(t('Discriminación (r)'))}</th></tr></thead><tbody>${Object.entries(A.items).map(([k, x]) => `<tr><td>${esc(k)}</td><td>${x.n}</td><td>${x.intentos}</td><td>${x.p ?? '—'}</td><td>${x.disc ?? '—'}</td></tr>`).join('')}</tbody></table></div>
      <div class="actions"><button class="btn btn-ghost" type="button" id="btnAgrCsv">${esc(t('Descargar la tabla (CSV)'))}</button></div>` : ''}
    <p class="help">${esc(t('La app produce el conjunto de datos y el análisis descriptivo; no produce por sí sola evidencia publicable. Para publicar: aprobación del OEP de la UMH, consentimiento informado, RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.'))}</p>`;
  $('regUp').onchange = async e => { const out = []; for (const f of e.target.files) { try { out.push(JSON.parse(await f.text())); } catch { out.push(null); } } AGR = agrega(out); pintaProf(); };
  $('btnDicc2').onclick = descargaDicc;
  $('btnPy').onclick = () => dl('umh8700_analisis.py', SCRIPT_PY, 'text/x-python');
  if ($('btnAgrCsv')) $('btnAgrCsv').onclick = () => dl('umh8700_retos.csv', csvDe(['reto', 'n', 'intentos', 'p', 'r'], Object.entries(AGR.items).map(([k, x]) => [k, x.n, x.intentos, x.p, x.disc])), 'text/csv;charset=utf-8');
}
$('btnProf').onclick = () => go(HPROF);
const SCRIPT_PY = `#!/usr/bin/env python3
"""umh8700: análisis descriptivo de los registros anónimos (solo biblioteca estándar).
Uso:  python3 umh8700_analisis.py carpeta_con_los_json  [salida.csv]
Calcula, por estudiante, el acierto en predicciones (pre) y práctica (post) y la ganancia de Hake;
por reto, la dificultad (p) y la discriminación (correlación ítem-resto). Es descriptivo: para publicar
hacen falta aprobación ética (OEP de la UMH), consentimiento informado y, idealmente, prerregistro (OSF)."""
import json, sys, pathlib, csv, statistics as st
def pearson(x, y):
    if len(x) < 3: return None
    mx, my = st.mean(x), st.mean(y); sxy = sum((a-mx)*(b-my) for a, b in zip(x, y)); sx = sum((a-mx)**2 for a in x); sy = sum((b-my)**2 for b in y)
    return round(sxy/(sx*sy)**0.5, 2) if sx and sy else None
regs = []
for f in sorted(pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.').glob('*.json')):
    try:
        j = json.loads(f.read_text(encoding='utf-8'))
        if j.get('esquema') == 'umh8700-registro' and not j.get('demo'): regs.append(j)
    except Exception as e: print('descartado', f.name, e)
print('registros válidos:', len(regs))
res = [r.get('resumen', {}) for r in regs]
for k in ('pre', 'post', 'g'):
    v = [x[k] for x in res if isinstance(x.get(k), (int, float))]
    if v: print(f'{k}: media {st.mean(v):.2f}  DE {st.pstdev(v):.2f}  n {len(v)}')
est = []
for r in regs:
    m = {}
    for e in r['eventos']:
        if e.get('v') == 'respuesta': m.setdefault(e['lab'] + '.' + e['pl'], []).append(1 if e.get('ok') else 0)
    est.append(m)
claves = sorted({k for m in est for k in m}); filas = []
for k in claves:
    con = [m for m in est if k in m]; it = [st.mean(m[k]) for m in con]
    resto = [st.mean([v for kk, vv in m.items() if kk != k for v in vv]) if len(m) > 1 else None for m in con]
    par = [(a, b) for a, b in zip(it, resto) if b is not None]
    filas.append([k, len(con), round(st.mean(it), 2), pearson([a for a, _ in par], [b for _, b in par])])
out = sys.argv[2] if len(sys.argv) > 2 else 'umh8700_retos.csv'
with open(out, 'w', newline='', encoding='utf-8') as fh:
    w = csv.writer(fh, delimiter=';'); w.writerow(['reto', 'n', 'p', 'r']); w.writerows(filas)
print('tabla por reto en', out)
`;

/* ══ EJEMPLO (sin clave): un estudiante ficticio con progreso, para ver la ruta y el progreso en marcha ══ */
function estadoDemo() {
  const D = nuevoS(); D.pid = 'demo'; const ahora = Date.now(), dia = 864e5; let ts = ahora - 6 * dia;
  const plan = {rnpv: [true, false, true, true, true], compara: [true, true, true, false, true], coste: [true, true, true, true, false], presupuesto: [true, false, true, true, true], precio: [true, true, false, true, true], incertidumbre: [true, true, true, true, false]};
  Object.entries(plan).forEach(([id, rs]) => {
    const pre = nuevoReto(id, 'pre', hashStr('demo|' + id)), Lb = D.labs[id] = {fase: 3, pre: {resp: null, ok: rs[0], conf: 2, ts}, preResp: null, preConf: 2, exp: 4, expl: {texto: '…', conceptos: []}, cur: null, post: [], sim: {}, ultimaPl: null};
    D.hist.push({tema: pre.tema, ok: rs[0], G: adivina(pre), ts}); D.log.push({ts, v: 'respuesta', lab: id, pl: 'pre', tema: pre.tema, ok: rs[0], pre: true});
    rs.slice(1).forEach((ok, i) => { ts += 3 * 3600e3; const pl = PLANTILLAS[id][i % PLANTILLAS[id].length], r = nuevoReto(id, pl, hashStr('demo|' + id + i)); D.hist.push({tema: r.tema, ok, G: adivina(r), ts}); Lb.post.push({pl, ok, ts}); D.cajas[id + '.' + pl] = {caja: cajaNueva(D.cajas[id + '.' + pl]?.caja, ok), ts}; D.log.push({ts, v: 'respuesta', lab: id, pl, tema: r.tema, ok, pre: false}); });
  });
  D.labs.rnpv = {fase: 1, pre: {resp: 0, ok: true, conf: 3, ts}, preResp: 0, preConf: 3, exp: 0, expl: null, cur: null, post: [], sim: {}, ultimaPl: null};
  return D;
}
async function entraDemo() { if (!MODO_DEMO) await guardaYa(); MODO_DEMO = true; S = estadoDemo(); $('demoBar').hidden = false; go(1); toast(t('Ejemplo de demostración, sin usar la IA')); }
async function saleDemo() { MODO_DEMO = false; S = {...nuevoS(), ...((await cargaEstado('main')) || {})}; $('demoBar').hidden = true; go(0); }
$('btnEjemplo').onclick = entraDemo; $('btnSalirDemo').onclick = saleDemo;

/* ══ textos del profesorado guardados en este navegador ══ */
let LABS_PROPIO = false;
function aplicaLabs(j) { Object.keys(LABS).forEach(k => { LABS[k] = j[k]; }); LABS_PROPIO = true; }
function pintaRefs() { $('refs').innerHTML = REFS.map(r => `<li>${esc(r.txt)}${r.doi ? ` <a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">doi:${esc(r.doi)}</a>` : ''}</li>`).join(''); }

/* barra inferior: en los laboratorios, «siguiente» vuelve a la ruta */
$('navNext').onclick = () => { if (step === HPROF) return go(0); if (esHub(step)) return go(1); go(step === STEPS.length - 1 ? 0 : step + 1); };

/* ── arranque: inglés por defecto (decisión del proyecto), salvo que la persona haya elegido otro idioma o venga ?lang= ── */
(async () => {
  try { if (!localStorage.getItem(APP + '_lang')) localStorage.setItem(APP + '_lang', 'en'); } catch {}
  try { const j = await kv('readonly', s => s.get('labs_custom')); if (j && !validaLabs(j).length) aplicaLabs(j); } catch {}
  const p = await cargaEstado('main'); if (p && p.v === 1) S = {...nuevoS(), ...p};
  iniciaUI(); pintaRefs(); window.addEventListener('langchange', pintaRefs);
  const q = new URLSearchParams(location.search).get('lab'); const i = MISIONES.findIndex(m => m.id === q);
  go(i >= 0 ? H0 + i : 0);
})();
