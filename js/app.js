'use strict';
/* Regalo interactivo de Navidad. Los textos están en contenido.js y las medidas de cada escena en datos-escena.js */
{
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, attrs = {}) => { const e = document.createElement(tag); if (cls) e.className = cls; for (const k in attrs) k === 'text' ? e.textContent = attrs[k] : e.setAttribute(k, attrs[k]); return e; };
const espera = ms => new Promise(r => setTimeout(r, ms));
const poner = (e, x, y, w, h) => { e.style.left = x + 'px'; e.style.top = y + 'px'; if (w != null) e.style.width = w + 'px'; if (h != null) e.style.height = h + 'px'; return e; };
const parrafos = (t, cls = 'carta') => { const d = el('div', cls); t.split(/\n\s*\n/).forEach(p => d.append(el('p', '', { text: p.trim() }))); return d; };
const IMG = 'recursos/imagenes/';
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cargar = src => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(i); i.src = src; if (i.decode) i.decode().then(() => r(i), () => {}); });

/* ---------- progreso guardado ---------- */
const SORPRESAS = ['foto', 'cancion', 'pesebre', 'trivia', 'voz', 'video'];
const CLAVE = 'regalo-navidad-v1';
const PIEZAS_X = 3, PIEZAS_Y = 5, N = PIEZAS_X * PIEZAS_Y;
const nuevoEstado = () => ({ hechas: [], adornos: [], trivia: {}, triviaVista: false, piezas: desordenar(), voz: [], cojin: false, final: false });
function desordenar() {
  // ninguna pieza empieza en su lugar
  let a; do { a = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } } while (a.some((v, i) => v === i));
  return a;
}
let E = nuevoEstado();
// abrir la página con ?reiniciar al final borra el progreso de este dispositivo
if (/reiniciar/i.test(location.search + location.hash)) { try { localStorage.removeItem(CLAVE); } catch {} try { history.replaceState(null, '', location.pathname); } catch {} }
try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && Array.isArray(g.hechas) && Array.isArray(g.piezas) && g.piezas.length === N) E = { ...E, ...g }; } catch {}
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch {} };
const hecha = id => E.hechas.includes(id);
const todas = () => SORPRESAS.every(hecha);

/* ---------- música y sonido ---------- */
const Musica = {
  ctx: null, gan: null, muda: false, pausas: new Set(), apagada: false, vol: .5,
  iniciar() {
    if (this.ctx) return;
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.gan = this.ctx.createGain(); this.gan.gain.value = 0; this.gan.connect(this.ctx.destination);
      this.ctx.resume();
      fetch(CONTENIDO.musica).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => this.ctx.decodeAudioData(b, ok, no))).then(buf => {
        const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(this.gan); s.start(); this.ajustar(3);
      }).catch(() => {});
      this.ctx.onstatechange = () => this.boton();
    } catch {}
    $('#sonido').hidden = false; this.boton();
  },
  ajustar(seg = 1.2) {
    if (!this.ctx) return; const v = this.muda || this.apagada || this.pausas.size ? 0 : this.vol, t = this.ctx.currentTime, g = this.gan.gain;
    const a = g.value; g.cancelScheduledValues(t); g.setValueAtTime(a, t); g.linearRampToValueAtTime(v, t + seg);
  },
  pausar(q) { this.pausas.add(q); this.ajustar(); },
  seguir(q) { this.pausas.delete(q); this.ajustar(2); },
  apagar(seg) { this.apagada = true; this.ajustar(seg); setTimeout(() => $('#sonido').hidden = true, seg * 1000); },
  boton() { const m = this.muda || !this.ctx || this.ctx.state !== 'running'; const b = $('#sonido'); b.classList.toggle('mudo', m); b.setAttribute('aria-label', m ? 'Activar la música' : 'Silenciar la música'); }
};
$('#sonido').onclick = () => {
  if (Musica.ctx && Musica.ctx.state !== 'running') { Musica.muda = false; Musica.ctx.resume().then(() => { Musica.ajustar(); Musica.boton(); }); return; }
  Musica.muda = !Musica.muda; Musica.ajustar(.5); Musica.boton();
};
document.addEventListener('visibilitychange', () => { if (!Musica.ctx) return; document.hidden ? Musica.ctx.suspend() : Musica.ctx.resume().then(() => Musica.boton(), () => {}); });

/* ---------- nieve ---------- */
function nieve(cv, n, tam, vel = 1) {
  const c = cv.getContext('2d'); let cop = [], vivo = true, ult = 0;
  const med = () => { const r = Math.min(devicePixelRatio || 1, 2); cv.width = (cv.offsetWidth || 300) * r; cv.height = (cv.offsetHeight || 300) * r; };
  med(); for (let i = 0; i < n; i++) cop.push({ x: Math.random(), y: Math.random(), r: .4 + Math.random() * .8, f: Math.random() * 6 });
  (function paso(t) {
    if (!vivo) return; requestAnimationFrame(paso); if (t - ult < 32) return; const dt = Math.min(60, t - ult) / 1000; ult = t;
    if (!cv.isConnected) { vivo = false; return; } if (cv.closest('[hidden]')) return;
    c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = '#fff'; const k = cv.width / (cv.offsetWidth || 1);
    for (const p of cop) { p.y += dt * .055 * vel * (.5 + p.r); p.x += Math.sin(t / 1700 + p.f) * dt * .012; if (p.y > 1.03) { p.y = -.03; p.x = Math.random(); } c.globalAlpha = .35 + p.r * .45; c.beginPath(); c.arc(p.x * cv.width, p.y * cv.height, p.r * tam * k, 0, 7); c.fill(); }
  })(0);
  return { medir: med };
}

/* ---------- escena: medidas y cámara ---------- */
let modo, D, S1 = {}, S2 = {}, enFinal = false, ocupado = false;
const elegirModo = () => innerWidth / innerHeight < .82 ? 'portrait' : 'landscape';
function base(w, h, seg) {
  // llena la pantalla sin recortar la zona importante
  const W = innerWidth, H = innerHeight, cubre = Math.max(W / w, H / h), tope = Math.min(W / (w * seg[0]), H / (h * seg[1]));
  return Math.min(cubre, tope);
}
function camara(S, fx = .5, fy = .5, k = 1, dur = 0, anclaY = .5, anclaX = .5) {
  S.cam = [fx, fy, k, anclaY, anclaX];
  const W = innerWidth, H = innerHeight, s = base(S.w, S.h, S.seg) * k, w = S.w * s, h = S.h * s;
  let x = W * anclaX - fx * w, y = H * anclaY - fy * h;
  x = w > W ? Math.min(0, Math.max(W - w, x)) : (W - w) / 2; y = h > H ? Math.min(0, Math.max(H - h, y)) : (H - h) / 2;
  S.l.style.setProperty('--dur', dur + 's'); S.l.classList.toggle('suave', dur > 0);
  S.l.style.transform = `translate(${x}px,${y}px) scale(${s})`; S.s = s; S.x = x; S.y = y;
}
// cada animación es una hoja con todos sus cuadros
function cuadroDe(src, i, c, f) { const d = el('div', 'cuadroHoja'); d.style.backgroundImage = `url(${src})`; d.style.backgroundSize = `${c * 100}% ${f * 100}%`; d.style.backgroundPosition = `${c > 1 ? (i % c) * 100 / (c - 1) : 0}% ${f > 1 ? Math.floor(i / c) * 100 / (f - 1) : 0}%`; return d; }
function tira(S, nombre, caja, cls = '') {
  const d = poner(el('div', 'tira ' + cls), ...caja), [n, c, f] = D.hojas[nombre]; d.cuadros = [];
  for (let i = 0; i < n; i++) { const q = cuadroDe(`${IMG}${modo}/${nombre}.webp?v=5`, i, c, f); d.append(q); d.cuadros.push(q); }
  S.l.append(d); return d;
}
async function animar(d, de, a, ms) {
  // funde cada cuadro sobre el anterior
  const paso = a > de ? 1 : -1; d.cuadros.forEach((c, i) => { c.style.transition = 'none'; c.style.opacity = i === de ? 1 : 0; c.style.zIndex = i; }); d.offsetWidth;
  for (let i = de + paso; ; i += paso) {
    if ((paso > 0 && i > a) || (paso < 0 && i < a)) break; const c = d.cuadros[i], p = d.cuadros[i - paso];
    if (paso > 0) { c.offsetWidth; c.style.transition = `opacity ${ms}ms linear`; c.style.opacity = 1; await espera(ms); }
    else { c.style.opacity = 1; p.style.transition = `opacity ${ms}ms linear`; p.offsetWidth; p.style.opacity = 0; await espera(ms); }
  }
}
function fuego(d) {
  let i = 0; d.cuadros.forEach((c, k) => { c.style.transition = 'opacity 420ms linear'; c.style.opacity = k ? 0 : 1; });
  const id = setInterval(() => { if (!d.isConnected) return clearInterval(id); if (d.closest('[hidden]') || document.hidden || calma) return;
    const sig = (i + 1) % d.cuadros.length; d.cuadros.forEach((c, k) => { c.style.zIndex = k === sig ? 2 : k === i ? 1 : 0; if (k !== sig && k !== i) c.style.opacity = 0; });
    d.cuadros[sig].style.opacity = 1; i = sig; }, 480);
}

const OBJETOS = {
  frame: { id: 'foto', nombre: 'Cuadro con nuestra fotografía', abre: () => abrirFoto() },
  board: { id: 'trivia', nombre: 'Tablero de trivia', abre: () => abrirTrivia() },
  sofa: { id: 'video', nombre: 'Sofá', abre: () => abrirSofa() },
  gift: { id: 'voz', nombre: 'Regalo debajo del árbol', abre: () => abrirVoz() },
  globe: { id: 'pesebre', nombre: 'Bola de cristal', abre: () => abrirBola() },
  gramo: { id: 'cancion', nombre: 'Gramófono', abre: () => abrirCancion() }
};

function montar1() {
  D = DATOS[modo]; const l = $('#escena1 .lienzo'); l.innerHTML = ''; const [w, h] = D.s1;
  S1 = { l, w, h, seg: modo === 'portrait' ? [.93, .9] : [.95, .9], obj: {} };
  poner(l, 0, 0, w, h); $('#escena1 .fondo').style.backgroundImage = `url(${IMG}${modo}/cabana.jpg)`;
  l.append(el('img', 'capaImg', { src: `${IMG}${modo}/cabana.jpg`, alt: '' }));
  const [vx, vy, vw, vh] = D.win, cv = poner(el('canvas', 'nieveVentana'), vx, vy, vw, vh), m = `url(${IMG}${modo}/cielo.png)`;
  cv.style.webkitMaskImage = m; cv.style.maskImage = m; l.append(cv); nieve(cv, 60, modo === 'portrait' ? 2.3 : 2.5, 1.4);
  // foto dentro del marco
  S1.cuadro = poner(el('div', 'cuadro'), ...D.photo); l.append(S1.cuadro); pintarPiezas(S1.cuadro);
  // adornos: recortes de la misma escena
  const [bx, by, bw, bh] = D.treebox; S1.adornos = D.orn.map(([x, y, r]) => {
    const a = poner(el('div', 'adorno'), x - r, y - r, 2 * r, 2 * r); a.style.backgroundImage = `url(${IMG}${modo}/adornos.webp?v=5)`; a.style.backgroundSize = `${bw}px ${bh}px`; a.style.backgroundPosition = `${bx - x + r}px ${by - y + r}px`; l.append(a); return a; });
  S1.luces = el('div', 'capaImg luces'); S1.luces.append(el('img', 'capaImg', { alt: '', src: `${IMG}${modo}/completo.webp?v=5` })); l.append(S1.luces);
  const [sx, sy] = D.star, hr = w * (modo === 'portrait' ? .2 : .1); S1.halo = poner(el('div', 'haloEstrella'), sx - hr, sy - hr, 2 * hr, 2 * hr); l.append(S1.halo);
  // la foto y la nieve quedan por encima de la capa iluminada
  l.append(cv, S1.cuadro);
  S1.fuego = tira(S1, 'fuego', D.fire, 'pluma'); fuego(S1.fuego);
  const [fx, fy, fw, fh] = D.fire; l.append(poner(el('div', 'calor'), fx - fw * 1.1, fy - fh * .7, fw * 3.2, fh * 2.6));
  S1.cojin = tira(S1, 'cojin', D.cush, 'pluma'); S1.cojin.cuadros.forEach((c, i) => c.style.opacity = E.cojin && i === S1.cojin.cuadros.length - 1 ? 1 : 0);
  let n = 0; for (const k of ['sofa', 'frame', 'board', 'gift', 'gramo', 'globe']) {
    const o = OBJETOS[k], [x, y, ow, oh] = D.box[k], d = (n++ * 1.1) + 's';
    const b = el('img', 'brillo pulso', { alt: '', src: `${IMG}${modo}/brillo-${k}.webp` }); b.style.setProperty('--d', d); poner(b, D.glow[k][0], D.glow[k][1], D.glow[k][2], D.glow[k][3]);
    const c = poner(el('span', 'chispa'), x + ow * .2, y + oh * .22); c.style.setProperty('--d', d);
    const marca = poner(el('img', 'marca', { alt: '', src: IMG + 'estrella.png' }), x + ow * (k === 'sofa' ? .52 : k === 'globe' ? .8 : k === 'gramo' ? (modo === 'portrait' ? .62 : .46) : .9), y + oh * .08);
    const bt = poner(el('button', 'objeto', { 'aria-label': o.nombre }), x, y, ow, oh);
    bt.style.clipPath = `polygon(${D.forma[k].map(p => p[0] + '% ' + p[1] + '%').join(',')})`; // solo responde la silueta del objeto
    bt.onclick = () => { if (!ocupado) o.abre(); };
    for (const ev of ['pointerenter', 'focus', 'pointerdown']) bt.addEventListener(ev, () => b.classList.add('fuerte'));
    for (const ev of ['pointerleave', 'blur', 'pointercancel']) bt.addEventListener(ev, () => b.classList.remove('fuerte'));
    l.append(b, c, bt, marca); S1.obj[k] = { b, bt, marca, c }; o.k = k;
  }
  const [ex, ey] = D.env, ew = D.cush[2] * .72; S1.sobre = poner(el('button', 'sobreZona', { 'aria-label': 'Sobre morado' }), ex - ew / 2, ey - ew * .22, ew, ew * .44); S1.sobre.hidden = !E.cojin; S1.sobre.onclick = () => { if (!ocupado) abrirSobre(); };
  l.insertBefore(S1.sobre, S1.obj.gift.b);
  const [tx, ty, tw, th] = D.box.tree; S1.arbol = poner(el('button', 'objeto', { 'aria-label': 'Árbol de Navidad' }), tx, ty, tw, th * .82); S1.arbol.onclick = () => { if (!ocupado && todas()) finalizar(); }; l.insertBefore(S1.arbol, S1.obj.sofa.b);
  refrescar(); camara(S1);
}
function refrescar() {
  E.adornos.forEach((id, i) => S1.adornos[i].classList.add('si'));
  for (const k in OBJETOS) S1.obj[k].marca.classList.toggle('si', hecha(OBJETOS[k].id));
  const t = todas() && E.adornos.length === 6; S1.luces.style.opacity = t ? 1 : ''; S1.halo.classList.toggle('si', t); S1.halo.classList.toggle('late', t); S1.arbol.hidden = !t; // la estrella late para invitar a tocar el árbol
}

/* Cada sorpresa suma su adorno una sola vez */
let pendientes = [];
function completar(id) { if (hecha(id)) return; E.hechas.push(id); guardar(); pendientes.push(id); if ($('#capa').hidden) entregar(); }
async function entregar() {
  if (ocupado) return; ocupado = true;
  while (pendientes.length) {
    const id = pendientes.shift(); if (E.adornos.includes(id)) continue; const i = E.adornos.length; E.adornos.push(id); guardar();
    const k = Object.keys(OBJETOS).find(q => OBJETOS[q].id === id), [x, y, w, h] = D.box[k], [ax, ay] = D.orn[i];
    S1.obj[k].marca.classList.add('si'); await espera(500);
    const v = poner(el('div', 'viajera'), 0, 0); S1.l.append(v); const x0 = x + w / 2, y0 = y + h / 2, cx = (x0 + ax) / 2, cy = Math.min(y0, ay) - S1.h * .08;
    const an = v.animate([...Array(25)].map((_, n) => { const t = n / 24, u = 1 - t; return { transform: `translate(${u * u * x0 + 2 * u * t * cx + t * t * ax}px,${u * u * y0 + 2 * u * t * cy + t * t * ay}px) scale(${1.2 + Math.sin(t * Math.PI) * 1.1})`, opacity: t < .05 ? t * 20 : 1 }; }), { duration: 1900, easing: 'ease-in-out', fill: 'forwards' });
    await an.finished.catch(() => {}); S1.adornos[i].classList.add('si'); v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }); await espera(1500); v.remove();
  }
  ocupado = false; if (todas() && !E.final) finalizar();
}

/* ---------- capa de ventanas ---------- */
let alCerrar = null, focoPrevio = null, turno = 0;
function abrir(cont, { clase = '', cerrar = true, luego = null, nombre = '' } = {}) {
  const c = $('#capa'); turno++; focoPrevio = document.activeElement; c.className = clase; c.innerHTML = ''; c.append(cont); cont.classList.add('caja'); alCerrar = luego; c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', nombre);
  if (cerrar) { const b = el('button', 'cerrar', { 'aria-label': 'Cerrar' }); b.onclick = () => cerrarCapa(); cont.append(b); }
  c.hidden = false; c.querySelectorAll('.carta').forEach(ajustarLetra); c.offsetWidth; c.classList.add('ver'); c.cerrable = cerrar; setTimeout(() => { const f = $('#capa .cerrar'); if (f) f.focus({ preventScroll: true }); }, 60);
}
// en pantallas pequeñas reduce la letra para que el mensaje se vea completo
function ajustarLetra(c) { c.style.fontSize = ''; for (let f = parseFloat(getComputedStyle(c).fontSize); f > 17 && c.scrollHeight > c.clientHeight + 1; f -= .5) c.style.fontSize = f + 'px'; }
async function cerrarCapa() {
  const c = $('#capa'), f = alCerrar, t = turno; alCerrar = null; if (c.hidden) return; c.classList.remove('ver'); await espera(600); if (t !== turno) return;
  c.hidden = true; c.innerHTML = ''; if (f) f(); if (focoPrevio && focoPrevio.isConnected) focoPrevio.focus({ preventScroll: true });
  if (!ocupado && pendientes.length) entregar();
}
$('#capa').addEventListener('click', e => { if ((e.target === $('#capa')) && $('#capa').cerrable) cerrarCapa(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#capa').hidden && $('#capa').cerrable) cerrarCapa(); });

/* ---------- A. rompecabezas ---------- */
const armado = () => E.piezas.every((v, i) => v === i);
const estiloPieza = (p, v, i) => { const c = i % PIEZAS_X, f = Math.floor(i / PIEZAS_X); p.style.width = 100 / PIEZAS_X + .05 + '%'; p.style.height = 100 / PIEZAS_Y + .05 + '%'; p.style.left = c * 100 / PIEZAS_X + '%'; p.style.top = f * 100 / PIEZAS_Y + '%';
  p.style.backgroundImage = `url(${CONTENIDO.foto})`; p.style.backgroundSize = `${PIEZAS_X * 100}% ${PIEZAS_Y * 100}%`; p.style.backgroundPosition = `${(v % PIEZAS_X) * 100 / (PIEZAS_X - 1)}% ${Math.floor(v / PIEZAS_X) * 100 / (PIEZAS_Y - 1)}%`; };
function pintarPiezas(d) { d.innerHTML = ''; const ok = armado(); E.piezas.forEach((v, i) => { const p = el('div', 'pieza'); estiloPieza(p, v, i); if (!ok) p.style.boxShadow = 'inset 0 0 0 1px rgba(255,240,210,.5)'; d.append(p); }); }
function verFoto(luego) { const c = el('div'); c.append(el('img', 'fotoGrande', { src: CONTENIDO.foto, alt: 'Nuestra fotografía' })); abrir(c, { nombre: 'Nuestra fotografía', luego }); }
function abrirFoto() {
  const m = el('div', 'marcoRompe'), g = el('div', 'rejilla'); m.append(g);
  const prop = 1388 / 2576, alto = Math.min(innerHeight * .84 - 40, (innerWidth - 74) / prop, 760); g.style.height = alto + 'px'; g.style.width = alto * prop + 'px';
  let sel = null; const ps = E.piezas.map((v, i) => { const p = el('button', 'pieza', { 'aria-label': `Pieza ${i + 1}` }); p.v = v; p.i = i; estiloPieza(p, v, i); g.append(p); return p; });
  const fin = nueva => { g.classList.add('armada'); ps.forEach(p => { p.classList.remove('sel'); p.tabIndex = -1; }); if (nueva) g.append(el('div', 'barrido')); const z = el('button', 'zoomFoto', { 'aria-label': 'Ampliar la fotografía' }); z.onclick = () => verFoto(); setTimeout(() => g.append(z), nueva ? 1500 : 0); };
  const cambiar = (a, b) => { if (a !== b) { [a.i, b.i] = [b.i, a.i]; for (const p of [a, b]) { E.piezas[p.i] = p.v; estiloPieza(p, p.v, p.i); p.setAttribute('aria-label', `Pieza ${p.i + 1}`); } guardar(); pintarPiezas(S1.cuadro); } if (armado()) { fin(true); completar('foto'); } };
  const tocar = p => { if (armado()) return; if (!sel) { sel = p; p.classList.add('sel'); } else { const s = sel; sel = null; s.classList.remove('sel'); cambiar(s, p); } };
  ps.forEach(p => {
    let ini = null;
    p.onpointerdown = e => { if (armado() || e.button) return; ini = { x: e.clientX, y: e.clientY, mov: false }; p.setPointerCapture(e.pointerId); };
    p.onpointermove = e => { if (!ini) return; const dx = e.clientX - ini.x, dy = e.clientY - ini.y; if (!ini.mov && Math.hypot(dx, dy) < 7) return; ini.mov = true; p.classList.add('arr');
      const r = g.getBoundingClientRect(), pw = r.width / PIEZAS_X, ph = r.height / PIEZAS_Y; // la pieza nunca sale del marco
      p.style.left = Math.max(0, Math.min(r.width - pw, (p.i % PIEZAS_X) * pw + dx)) + 'px'; p.style.top = Math.max(0, Math.min(r.height - ph, Math.floor(p.i / PIEZAS_X) * ph + dy)) + 'px'; };
    p.onpointerup = () => { if (!ini) return; const mov = ini.mov; ini = null; if (!mov) return tocar(p);
      const r = g.getBoundingClientRect(), q = p.getBoundingClientRect(), c = Math.max(0, Math.min(PIEZAS_X - 1, Math.floor((q.left + q.width / 2 - r.left) / r.width * PIEZAS_X))), f = Math.max(0, Math.min(PIEZAS_Y - 1, Math.floor((q.top + q.height / 2 - r.top) / r.height * PIEZAS_Y)));
      p.classList.remove('arr'); if (sel) { sel.classList.remove('sel'); sel = null; } const o = ps.find(z => z.i === f * PIEZAS_X + c); o === p ? estiloPieza(p, p.v, p.i) : cambiar(p, o); };
    p.onpointercancel = () => { ini = null; p.classList.remove('arr'); estiloPieza(p, p.v, p.i); };
    p.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(p); return; } const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -PIEZAS_X, ArrowDown: PIEZAS_X }[e.key]; if (d) { e.preventDefault(); const o = ps.find(z => z.i === p.i + d); if (o) o.focus(); } };
  });
  if (armado()) fin(false);
  abrir(m, { nombre: 'Rompecabezas de nuestra fotografía' });
}

/* ---------- B. canción ---------- */
function abrirCancion() {
  const C = CONTENIDO.cancion, t = el('div', 'tarjeta'), f = parrafos(C.tarjeta, 'carta fieltro'), pie = el('div', 'centro'); t.append(el('div', 'cinta'), f); f.append(pie);
  const b = el('button', 'boton morado', { text: '▶\uFE0E  Escuchar la canción' }); pie.append(b); let quitar = () => {}, iniciada = false;
  b.onclick = () => {
    iniciada = true; Musica.pausar('cancion'); b.remove(); pie.style.margin = '0';
    const r = el('div', 'reproductorYT'), y = el('iframe', '', { allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: '', title: `${C.titulo}, de ${C.artista}`, referrerpolicy: 'strict-origin-when-cross-origin' });
    y.src = `https://www.youtube.com/embed/${C.youtube}?autoplay=1&playsinline=1&rel=0&enablejsapi=1` + (location.origin.startsWith('http') ? '&origin=' + encodeURIComponent(location.origin) : '');
    r.append(y); pie.append(r); r.scrollIntoView({ behavior: 'smooth', block: 'end' }); let vivo = false, listo = false;
    const alterna = () => { if (listo || !r.isConnected) return; listo = true; quitar(); Musica.seguir('cancion'); r.innerHTML = '';
      const im = el('img', '', { alt: `${C.titulo}, de ${C.artista}`, src: `https://i.ytimg.com/vi/${C.youtube}/hqdefault.jpg` }); im.onerror = () => { im.onerror = null; im.src = IMG + 'cancion.jpg'; }; r.append(im);
      const d = el('div', 'despues'); d.append(el('b', '', { text: `“${C.titulo}”, de ${C.artista}` }), el('span', '', { text: 'Escúchala después.' })); const a = el('a', 'boton morado', { href: 'https://youtu.be/' + C.youtube, target: '_blank', rel: 'noopener', text: 'Abrir en YouTube' }); a.onclick = () => Musica.pausar('cancion'); pie.append(d, a); a.scrollIntoView({ behavior: 'smooth', block: 'end' }); completar('cancion'); };
    const oir = e => { if (e.source !== y.contentWindow || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return; vivo = true; let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.event === 'onError') alterna(); const st = m.event === 'onStateChange' ? m.info : m.info && m.info.playerState; if (st === 1) { listo = true; completar('cancion'); } };
    const viola = e => { if (/youtube/.test(e.blockedURI)) alterna(); };
    addEventListener('message', oir); document.addEventListener('securitypolicyviolation', viola);
    const saluda = setInterval(() => { try { y.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube.com'); y.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'], id: 1, channel: 'widget' }), 'https://www.youtube.com'); y.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onError'], id: 1, channel: 'widget' }), 'https://www.youtube.com'); } catch {} }, 500);
    const plazo = setTimeout(() => { if (!vivo) alterna(); }, 9000);
    quitar = () => { clearInterval(saluda); clearTimeout(plazo); removeEventListener('message', oir); document.removeEventListener('securitypolicyviolation', viola); };
  };
  abrir(t, { nombre: 'Canción dedicada', luego: () => { quitar(); Musica.seguir('cancion'); if (iniciada) completar('cancion'); } });
}

/* ---------- C. bola de cristal ---------- */
function abrirBola() {
  const b = el('div', 'bola'), [gx, gy, gr] = DATOS.globo; const fo = el('div', 'fondoBola'); fo.style.cssText = `left:${(gx - gr) * 100}%;top:${(gy - gr) * 100}%;width:${gr * 200}%;height:${gr * 200}%`;
  const cv = el('canvas'), tq = el('button', 'tocar', { 'aria-label': 'Agitar la bola de cristal' }), men = el('div', 'sobreCristal'), carta = parrafos(CONTENIDO.pesebre, 'carta fieltro'); men.append(carta);
  b.append(fo, el('img', '', { src: IMG + 'globo0.webp', alt: 'Pesebre navideño de fieltro' }), el('img', 'viva', { src: IMG + 'globo1.webp', alt: '' }), cv, tq);
  const caja = el('div', 'bolaCaja'); caja.append(b, men); const T = 900; cv.width = cv.height = T; const c = cv.getContext('2d'), R = gr * T * .94, X = gx * T, Y = gy * T; let ener = 0, id = 0, tt = [], ult = 0, puedo = false;
  const P = [...Array(190)].map(() => ({ s: R * (.47 + Math.random() * .2), x: 0, y: 0, vx: 0, vy: 0, r: 1.6 + Math.random() * 3.6, f: Math.random() * 7 })); P.forEach(p => { p.x = (Math.random() * 1.5 - .75) * R; p.y = p.s; p.h = p.x * .92; });
  const paso = t => { if (!cv.isConnected) return; id = requestAnimationFrame(paso); const dt = Math.min(.04, (t - ult) / 1000 || .016); ult = t; ener *= Math.pow(.62, dt); c.clearRect(0, 0, T, T); c.fillStyle = '#fff';
    for (const p of P) {
      const an = Math.atan2(p.y, p.x), rr = Math.hypot(p.x, p.y), k = ener * R; p.vx += ((p.h - p.x) * 1.4 * Math.max(0, 1 - ener) - p.x * ener * .7 - Math.sin(an) * k * 1.5 + Math.sin(t / 420 + p.f * 3) * k * 1.2 - p.vx * 1.5) * dt; p.vy += (-p.y * ener * .7 + Math.cos(an) * k * 1.5 + Math.cos(t / 510 + p.f * 2) * k * 1.4 - k * .55 + R * .24 * (.6 + p.r / 5) - p.vy * 1.5) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; const r2 = Math.hypot(p.x, p.y); if (r2 > R * .97) { p.x *= R * .97 / r2; p.y *= R * .97 / r2; p.vx *= .4; p.vy *= .4; } if (p.y > p.s) { p.y = p.s; p.vy *= -.1; p.vx *= .8; }
      c.globalAlpha = p.y > p.s - 1 && ener < .2 ? .75 : .92; c.beginPath(); c.arc(X + p.x, Y + p.y, p.r, 0, 7); c.fill();
    } };
  const agitar = () => { if (puedo && men.classList.contains('ver')) return; tt.forEach(clearTimeout); tt = []; ener = 2.6; b.classList.remove('luz', 'mecer'); b.offsetWidth; b.classList.add('mecer'); men.classList.remove('ver');
    tt.push(setTimeout(() => b.classList.add('luz'), 6200), setTimeout(() => { men.classList.add('ver'); puedo = true; carta.scrollTop = 0; completar('pesebre'); }, 9400)); };
  let px = null, giro = 0; tq.onclick = agitar; tq.onpointerdown = e => { px = e.clientX; giro = 0; }; tq.onpointermove = e => { if (px == null || (e.pointerType === 'mouse' && !e.buttons)) return; giro += Math.abs(e.clientX - px); px = e.clientX; if (giro > 120) { giro = 0; agitar(); } };
  // al tocar fuera de la carta, el mensaje se guarda y la bola queda visible para agitarla otra vez
  men.onclick = e => { if (e.target === men) men.classList.remove('ver'); };
  abrir(caja, { nombre: 'Bola de cristal con el pesebre', luego: () => { cancelAnimationFrame(id); tt.forEach(clearTimeout); } }); id = requestAnimationFrame(paso); tt.push(setTimeout(agitar, 900));
}

/* ---------- D. trivia ---------- */
function abrirTrivia() {
  const T = CONTENIDO.trivia, Q = T.preguntas, LET = 'ABCD', caja = el('div'), t = el('div', 'trivia fieltro verde'); caja.append(t); caja.style.width = 'min(760px,100%)';
  const cab = () => { t.innerHTML = ''; t.scrollTop = 0; t.append(el('h2', '', { text: T.titulo }), el('p', 'frase', { text: T.frase })); };
  const intro = () => { cab(); const d = parrafos(T.intro, 'introTrivia fieltro'), z = el('div', 'centro'), b = el('button', 'boton', { text: 'Comenzar' }); b.onclick = () => { E.triviaVista = true; guardar(); tablero(); }; z.append(b); d.append(z); t.append(d, cartas(true)); };
  const cartas = quietas => { const g = el('div', 'tarjetas'); Q.forEach((q, i) => { const c = el('button', 'tarj' + (E.trivia[i] ? ' hecha' : ''), { text: i + 1, 'aria-label': `Pregunta ${i + 1}` + (E.trivia[i] ? ', contestada' : '') }); c.style.setProperty('--g', [-2, 1.5, -1, 2, -1.5][i % 5] + 'deg'); c.disabled = quietas; c.onclick = () => pregunta(i); g.append(c); }); return g; };
  const tablero = () => { cab(); t.append(cartas(false)); if (Q.every((_, i) => E.trivia[i])) { const z = el('div', 'centro'), b = el('button', 'boton', { text: 'Volver a jugar' }); b.onclick = () => { E.trivia = {}; guardar(); tablero(); }; z.append(b); t.append(z); } };
  const pregunta = i => {
    const q = Q[i], d = el('div', 'pregunta fieltro'), r = el('div', 'resp', { 'aria-live': 'polite' }); t.innerHTML = ''; t.scrollTop = 0; t.append(d); d.append(el('h3', '', { text: `${i + 1}. ${q.p}` }));
    const bs = q.o.map((o, k) => { const b = el('button', 'opc'); b.append(el('b', '', { text: LET[k] }), el('span', '', { text: o })); b.onclick = () => { E.trivia[i] = LET[k]; guardar(); ver(true); if (Q.every((_, n) => E.trivia[n])) completar('trivia'); }; d.append(b); return b; }); d.append(r);
    const ver = nueva => { const e = E.trivia[i], ok = LET.indexOf(q.correcta); bs.forEach((b, k) => { b.disabled = true; b.classList.toggle('bien', k === ok); b.classList.toggle('elegida', LET[k] === e); });
      r.append(el('p', '', { text: e === q.correcta ? '¡Correcto! 💛' : `La respuesta correcta es: ${q.correcta}. ${q.o[ok].replace(/\.$/, '')}.` })); if (e !== q.correcta && q.explicacion) r.append(el('p', '', { text: q.explicacion }));
      const b = el('button', 'boton', { text: 'Volver al tablero' }); b.onclick = tablero; r.append(b); if (nueva) b.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    if (E.trivia[i]) ver(false);
  };
  E.triviaVista ? tablero() : intro(); abrir(caja, { nombre: T.titulo });
}

/* ---------- E. mensajes de voz ---------- */
function abrirVoz() {
  const caja = el('div', 'voz fieltro'), au = new Audio(); let act = -1; au.preload = 'metadata'; const mm = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
  const pos = CONTENIDO.audios.map(() => 0);
  const P = CONTENIDO.audios.map((src, i) => {
    const d = el('div', 'pista'), b = el('button', 'play', { 'aria-label': `Reproducir audio ${i + 1}` }), L = el('div', 'linea'), r = el('input', '', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': `Avance del audio ${i + 1}` }), tm = el('div', 'tiempo'), a = el('span', '', { text: '0:00' }), z = el('span', '', { text: mm(DATOS.duraciones[i]) }), o = el('button', 'otra', { 'aria-label': `Volver a escuchar el audio ${i + 1}` });
    b.innerHTML = '<svg class="pl" viewBox="0 0 24 24"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8c.6-.4.6-1.2 0-1.6l-10-6.8C8.900 4 8 4.400 8 5.200z"/></svg><svg class="pa" viewBox="0 0 24 24"><rect x="6" y="5" width="4.400" height="14" rx="1.500"/><rect x="13.600" y="5" width="4.400" height="14" rx="1.500"/></svg>'; o.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4.500 12a7.500 7.500 0 1 0 2.400-5.500"/><path d="M4.500 3.800v4.200h4.200"/></svg>';
    tm.append(a, z); L.append(r, tm); d.append(b, L, o); caja.append(d);
    b.onclick = () => act === i && !au.paused ? au.pause() : tocar(i); o.onclick = () => tocar(i, 0); r.oninput = () => { const s = r.value / 1000 * DATOS.duraciones[i]; pos[i] = s; if (act === i) au.currentTime = s; pinta(i); };
    return { d, b, r, a, dur: DATOS.duraciones[i] }; });
  const pinta = i => { const p = P[i], v = Math.min(1, pos[i] / p.dur); p.r.value = v * 1000; p.r.style.setProperty('--v', v * 100 + '%'); p.a.textContent = mm(pos[i]); };
  const estado = () => P.forEach((p, i) => { const s = act === i && !au.paused; p.d.classList.toggle('sonando', s); p.b.setAttribute('aria-label', (s ? 'Pausar' : 'Reproducir') + ` audio ${i + 1}`); });
  const tocar = (i, desde) => { if (desde != null) pos[i] = desde; if (pos[i] >= P[i].dur - .15) pos[i] = 0; const s = pos[i]; if (act !== i) { act = i; au.src = CONTENIDO.audios[i]; } const ir = () => { if (Math.abs(au.currentTime - s) > .3) au.currentTime = s; }; au.readyState ? ir() : au.addEventListener('loadedmetadata', ir, { once: true }); au.play().catch(() => {}); Musica.pausar('voz'); };
  au.onplay = () => { Musica.pausar('voz'); estado(); }; au.onpause = estado; au.ontimeupdate = () => { if (act >= 0 && !au.ended && !au.seeking) { pos[act] = au.currentTime; pinta(act); } };
  au.onended = () => { const i = act; pos[i] = P[i].dur; pinta(i); estado(); if (!E.voz.includes(i)) { E.voz.push(i); guardar(); } if (CONTENIDO.audios.every((_, k) => E.voz.includes(k))) completar('voz'); if (i + 1 < P.length && pos[i + 1] === 0) tocar(i + 1); };
  abrir(caja, { nombre: 'Mensaje de voz', luego: () => { au.pause(); au.removeAttribute('src'); Musica.seguir('voz'); } });
}

/* ---------- F. sofá, sobre y video ---------- */
async function abrirSofa() {
  const S = CONTENIDO.sofa, [x, y, w, h] = D.box.sofa; camara(S1, (x + w / 2) / S1.w, (y + h / 2) / S1.h, modo === 'portrait' ? 1.12 : 1.7, 1.6, .3);
  const p = el('div', 'planes fieltro'), g = el('div', 'rejPlanes'); p.append(el('h2', '', { text: S.titulo }), g); let elegido = null;
  S.planes.forEach(q => { const b = el('button', 'plan'); b.append(el('img', '', { src: `${IMG}plan-${q.id}.webp`, alt: '' }), el('span', '', { text: q.texto })); b.onclick = () => { if (!elegido) { elegido = q; cerrarCapa(); } }; g.append(b); });
  abrir(p, { clase: 'abajo', nombre: S.titulo, luego: async () => {
    if (!elegido) return camara(S1, .5, .5, 1, 1.4); ocupado = true; await plan(elegido.id);
    if (!E.cojin) { const [ex, ey] = D.env; camara(S1, ex / S1.w, ey / S1.h, modo === 'portrait' ? 1.7 : 2.3, 1.8); await espera(1500); await animar(S1.cojin, 0, S1.cojin.cuadros.length - 1, 1750 / S1.cojin.cuadros.length); E.cojin = true; guardar(); }
    else { const [ex, ey] = D.env; camara(S1, ex / S1.w, ey / S1.h, modo === 'portrait' ? 1.7 : 2.3, 1.8); }
    S1.sobre.hidden = false; ocupado = false; if (pendientes.length) entregar(); S1.sobre.focus({ preventScroll: true }); alejarAlTocar(); } });
}
function alejarAlTocar() { const f = e => { if (e.target.closest('.sobreZona,#sonido')) { if (e.target.closest('.sobreZona')) document.removeEventListener('click', f, true); return; } document.removeEventListener('click', f, true); e.stopPropagation(); e.preventDefault(); camara(S1, .5, .5, 1, 1.6); }; setTimeout(() => document.addEventListener('click', f, true), 50); }
async function plan(id) {
  const a = el('div', 'accion ' + id); a.append(el('img', '', { src: `${IMG}plan-${id}.webp`, alt: '' })); const add = (cls, v) => { const i = el('i', cls); for (const k in v) i.style.setProperty('--' + k, v[k]); a.append(i); };
  if (id === 'peli') { a.prepend(el('i', 'haz')); [30, 42, 52, 60, 38, 56, 47].forEach((x, i) => add('maiz', { x: x + '%', dx: (x - 47) * 9 + '%', r: .3 + i * .24 + 's' })); }
  if (id === 'cocina') [22, 40, 56, 34, 48].forEach((x, i) => add('vapor', { x: x + '%', r: i * .38 + 's' }));
  if (id === 'jugar') [18, 70, 44, 30, 60].forEach((x, i) => add('punto', { x: x + '%', r: .2 + i * .34 + 's' }));
  if (id === 'comida') { add('globo', { x: '-4%', y: '4%', r: '.1s', c: '72%' }); add('globo', { x: '76%', y: '14%', r: '.7s', c: '8%' }); }
  abrir(a, { clase: 'claro', cerrar: false }); await espera(3700); await cerrarCapa();
}
let video = null;
function abrirSobre() {
  const S = CONTENIDO.sofa, s = el('div', 'sobre'); for (const c of ['atras', 'hoja', 'frente', 'solapa']) s.append(el('div', c)); s.append(el('img', 'broche', { src: IMG + 'estrella.png', alt: '' }));
  video = el('video', '', { src: S.video, playsinline: '', controls: '', preload: 'auto' }); const v = video, tn = v.play(); // el toque deja el video listo para sonar
  if (tn) tn.then(() => { if (!v.isConnected) { v.pause(); v.currentTime = 0; } }, () => {});
  Musica.pausar('video'); abrir(s, { cerrar: false, nombre: 'Sobre morado' }); setTimeout(() => s.classList.add('abierto'), 900); setTimeout(() => cine(v), 3300);
}
function cine(v) {
  const c = el('div', 'cine'); c.append(v); const gi = el('button', '', { id: 'girar', 'aria-label': 'Girar el video para verlo más grande' }); gi.innerHTML = '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="9" height="12" rx="1.6"/><path d="M15 21h4.400a1.600 1.600 0 0 0 1.600-1.600V14.500M8 5.500A8 8 0 0 1 18.500 9M18.900 5.400V9.200h-3.800"/></svg>'; gi.onclick = () => c.classList.toggle('girado'); c.append(gi); const salir = () => { v.pause(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); Musica.seguir('video'); camara(S1, .5, .5, 1, 1.6); };
  abrir(c, { nombre: 'Video', luego: salir }); c.classList.remove('caja'); v.currentTime = 0; v.play().catch(() => {});
  v.onended = () => { if (v.webkitExitFullscreen) try { v.webkitExitFullscreen(); } catch {} salir(); completar('video'); abrir((() => { const d = el('div'); d.append(parrafos(CONTENIDO.sofa.despues, 'carta fieltro')); return d; })(), { nombre: 'Mensaje' }); };
}

/* ---------- segunda escena ---------- */
function montar2() {
  D = DATOS[modo]; const l = $('#escena2 .lienzo'); l.innerHTML = ''; const [w, h] = D.s2; S2 = { l, w, h, seg: modo === 'portrait' ? [.86, .84] : [.93, .9] }; poner(l, 0, 0, w, h); $('#escena2 .fondo').style.backgroundImage = `url(${IMG}${modo}/juntos.jpg?v=5)`;
  l.append(el('img', 'capaImg', { src: `${IMG}${modo}/juntos.jpg?v=5`, alt: 'Los dos, como muñecos de fieltro, sentados juntos en el sofá' })); fuego(tira(S2, 's2fuego', D.s2fire, 'pluma')); const [fx, fy, fw, fh] = D.s2fire; l.append(poner(el('div', 'calor'), fx - fw, fy - fh * .7, fw * 3, fh * 2.6));
  S2.regalos = tira(S2, 'regalo', D.gifts, 'pluma');
}
function ubicarFinal() {
  let m = $('#mensajeFinal'); if (!m) { m = el('div'); m.id = 'mensajeFinal'; m.append(parrafos(CONTENIDO.final, 'carta fieltro')); $('#escena2').append(m); }
  const c = $('.carta', m), W = innerWidth, H = innerHeight, st = Math.max(10, parseInt(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0); let alto;
  if (modo === 'portrait') { const hy = D.headTop / S2.h; camara(S2, D.heads / S2.w, hy, Math.min(1.35, Math.max(1, .6 * H / (hy * S2.h * base(S2.w, S2.h, S2.seg)))), 3, .6); const an = Math.min(W - 24, 560); alto = S2.y + D.headTop * S2.s - st - 10; m.style.cssText = `left:${(W - an) / 2}px;top:${st}px;width:${an}px;max-height:${alto}px`; }
  else { camara(S2, .5, 0, 1, 3, 0); const izq = S2.x + D.headLeft * S2.s, an = Math.min(600, izq - 44); alto = H - 36; m.style.cssText = `left:${Math.max(18, (izq - an) / 2)}px;width:${an}px;max-height:${alto}px;top:50%;margin-top:0`; }
  for (let f = 27; f >= 16; f -= .5) { c.style.fontSize = f + 'px'; c.style.maxHeight = 'none'; if (c.scrollHeight <= alto) break; } c.style.maxHeight = alto + 'px'; if (modo !== 'portrait') m.style.top = (H - c.offsetHeight) / 2 + 'px'; return m;
}
async function finalizar() {
  if (enFinal || ocupado) return; ocupado = true; E.final = true; guardar(); Musica.apagar(7);
  for (const k in S1.obj) { S1.obj[k].b.className = 'brillo'; S1.obj[k].c.remove(); }
  const yaLucia = S1.halo.classList.contains('si');
  $('#escena1').inert = true; S1.halo.classList.remove('late'); S1.halo.classList.add('si', 'estalla'); await espera(yaLucia ? 100 : 700); S1.luces.style.opacity = 1; await Promise.all([espera(yaLucia ? 1100 : 3800), precargar2()]);
  const [x, y, w, h] = D.box.sofa; for (const k in S1.obj) S1.obj[k].marca.classList.remove('si'); camara(S1, (x + w / 2) / S1.w, (y + h * .3) / S1.h, modo === 'portrait' ? 1.5 : 1.75, 4.5); await espera(2700);
  enFinal = true; montar2(); const e2 = $('#escena2'); const [gx, gy, gw, gh] = D.gifts; camara(S2, .5, .5, 1, 0, .5); if (modo !== 'portrait') camara(S2, .5, 0, 1, 0, 0); e2.hidden = false; e2.style.opacity = 0; e2.offsetWidth; e2.style.opacity = 1; await espera(2600); $('#escena1').hidden = true; await espera(1500);
  camara(S2, (gx + gw / 2) / S2.w, (gy + gh * .42) / S2.h, modo === 'portrait' ? 1.75 : 2.1, 3.4); await espera(3500); await animar(S2.regalos, 0, S2.regalos.cuadros.length - 1, 3000 / S2.regalos.cuadros.length); await espera(4200);
  const m = ubicarFinal(); await espera(1700); m.classList.add('ver'); ocupado = false;
  await espera(5000); const b = el('button', 'boton', { id: 'reiniciar', text: 'Reiniciar' }); b.onclick = reiniciar; $('#escena2').append(b); b.offsetWidth; b.classList.add('ver');
}
// borra el progreso de este dispositivo y vuelve al regalo cerrado
function reiniciar() { try { localStorage.removeItem(CLAVE); } catch {} location.reload(); }
const precargar2 = () => Promise.all(['juntos.jpg?v=5', 'regalo.webp?v=5', 's2fuego.webp?v=5'].map(f => cargar(`${IMG}${modo}/${f}`)));

/* ---------- inicio ---------- */
const cajaR = $('#cajaRegalo'); cajaR.append(el('img', '', { src: IMG + 'inicio/regalo.webp', alt: '' }));
const hojasR = DATOS.inicio.map((h, k) => IMG + `inicio/abrir${k + 1}.webp`); const listasR = Promise.all(hojasR.map(cargar));
DATOS.inicio.forEach(([n, c, f], k) => { for (let i = 0; i < n; i++) cajaR.append(cuadroDe(hojasR[k], i, c, f)); }); cajaR.cuadros = [...cajaR.children]; const luzR = el('div', ''); luzR.id = 'luzRegalo'; luzR.style.zIndex = 20; cajaR.append(luzR);
function medirInicio() { const l = Math.max(innerWidth, innerHeight) * 1.0, L = Math.max(l, Math.min(innerWidth / .5, innerHeight / .62)); const lado = innerWidth < innerHeight ? Math.max(innerHeight, Math.min(innerWidth / .44, innerHeight * 1.05)) : Math.max(innerWidth, L); poner(cajaR, innerWidth / 2, innerHeight / 2, lado, lado); const [x, y, w] = DATOS.regalo; const b = $('#abrir'); poner(b, innerWidth / 2 + (x - .5) * lado, innerHeight / 2 + (y - .5) * lado, w * lado, w * lado); }
medirInicio(); const nv = nieve($('#nieveInicio'), 110, 2.4);
modo = elegirModo(); const lista = Promise.all(['cabana.jpg', 'fuego.webp?v=5', 'cojin.webp?v=5'].map(f => cargar(`${IMG}${modo}/${f}`)));
$('#abrir').onclick = async () => {
  const b = $('#abrir'); if (b.disabled) return; b.disabled = true; b.style.opacity = 0; Musica.iniciar(); await listasR;
  cajaR.style.transform = 'translate(-50%,-50%) scale(1.12)'; setTimeout(() => luzR.classList.add('si'), 380); await animar(cajaR, 0, cajaR.cuadros.length - 1, 1900 / cajaR.cuadros.length); $('#destello').style.opacity = 1; await Promise.all([espera(1350), lista]);
  modo = elegirModo(); montar1(); $('#escena1').hidden = false; $('#inicio').hidden = true; ocupado = true; $('#destello').style.opacity = 0; await espera(900);
  const c = el('div'); const carta = parrafos(CONTENIDO.bienvenida, 'carta fieltro'); c.append(carta); let id; const fin = () => { clearTimeout(id); cerrarCapa(); };
  abrir(c, { clase: 'claro', cerrar: false, nombre: 'Bienvenida', luego: () => { ocupado = false; const falta = E.hechas.filter(h => !E.adornos.includes(h)); if (falta.length) { pendientes = falta; entregar(); } else if (todas() && !E.final) finalizar(); } });
  id = setTimeout(fin, 32000); setTimeout(() => { $('#capa').addEventListener('click', fin, { once: true }); addEventListener('keydown', fin, { once: true }); }, 1500);
};

/* ---------- cambios de tamaño ---------- */
let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => {
  if (!$('#inicio').hidden) { medirInicio(); nv.medir(); return; } const m = elegirModo();
  if (enFinal) { if (m !== modo) { modo = m; montar2(); S2.regalos.cuadros.at(-1).style.opacity = 1; } if ($('#mensajeFinal')) { ubicarFinal(); } else camara(S2, .5, modo === 'portrait' ? .5 : 0, 1, 0, modo === 'portrait' ? .5 : 0); return; }
  if (!S1.l) return; if (m !== modo && !(ocupado && E.final)) { modo = m; montar1(); } else camara(S1, ...S1.cam.slice(0, 3), 0, ...S1.cam.slice(3));
}, 180); });
addEventListener('dragstart', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());
}
