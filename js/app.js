import * as THREE from '../vendor/three.module.js';
import { LENSES, LENS_ORDER, RANGES, RANGE_ORDER, EXAMPLE_ASTIGMATISM_D, SMEAR_ARCMIN_PER_D, lensLabel, curveAt, blurArcmin, snellen, residualCyl } from './data.js';
import { SCENES, SCENE_ORDER, paintLight } from './scenes.js';
import { clip, DRAFTS } from './script.js';

const DISCLAIMER = 'Illustration only. This is not a prediction of your vision. Results vary from person to person.';
const EYE = 1.25;            // eye height the scene is built around, metres
const CW = 1024, CH = 768;   // card texture size
const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';

const state = { lens: 'mono', scene: 'day', range: 'typical', glasses: false, toricOn: true, rot: 0, narr: 'scene' };

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
document.getElementById('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 200);
camera.position.set(0, EYE, 0);
camera.rotation.order = 'YXZ';
const world = new THREE.Group(); // everything the patient sees; shifted to head height in VR
scene.add(world);

const mkCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function mkTex(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function mkPlane(w, h, canvas, opts = {}) {
  const tex = mkTex(canvas);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, ...opts }));
  m.userData.tex = tex; m.userData.canvas = canvas;
  return m;
}
function placeAt(obj, azDeg, y, r) {
  const a = (azDeg * Math.PI) / 180;
  obj.position.set(Math.sin(a) * r, y, -Math.cos(a) * r);
  obj.rotation.set(0, -a, 0);
}

// ---------- backdrop ----------
const bdCanvas = mkCanvas(4096, 2048);
const bdGeo = new THREE.SphereGeometry(60, 64, 32); bdGeo.scale(-1, 1, 1);
const backdrop = new THREE.Mesh(bdGeo, new THREE.MeshBasicMaterial({ map: mkTex(bdCanvas) }));
backdrop.position.y = EYE; backdrop.rotation.y = -Math.PI / 2;
world.add(backdrop);

// ---------- cards ----------
const CARD_AZ = [-31, 0, 31];
const cards = CARD_AZ.map((az) => {
  const src = mkCanvas(CW, CH), out = mkCanvas(CW, CH), tmp = mkCanvas(CW, CH), lab = mkCanvas(1024, 150);
  const g = new THREE.Group();
  const face = mkPlane(0.8, 0.6, out);
  const label = mkPlane(0.8, 0.117, lab); label.position.y = 0.37;
  const frame = new THREE.Mesh(new THREE.PlaneGeometry(0.83, 0.63), new THREE.MeshBasicMaterial({ color: 0x0b0d10 })); frame.position.z = -0.002;
  g.add(frame, face, label); placeAt(g, az, EYE + 0.08, 1.6); world.add(g);
  return { g, face, label, src, out, tmp, lab, def: null };
});

// ---------- night lights ----------
const lights = new THREE.Group(); world.add(lights);
const lightTex = new Map(); // colour -> { canvas, tex }

// ---------- in-headset panels ----------
const vrUI = new THREE.Group(); vrUI.visible = false; world.add(vrUI);
const capCanvas = mkCanvas(1600, 300);
const capMesh = mkPlane(1.5, 0.28, capCanvas); placeAt(capMesh, 0, EYE - 0.4, 1.6); vrUI.add(capMesh);
const panelCanvas = mkCanvas(1400, 640);
const panelMesh = mkPlane(1.2, 0.549, panelCanvas); panelMesh.position.set(0, EYE - 0.72, -0.95); panelMesh.rotation.x = -0.6; vrUI.add(panelMesh);
const infoCanvas = document.getElementById('info');
const infoMesh = mkPlane(0.64, 0.98, infoCanvas); placeAt(infoMesh, 64, EYE + 0.02, 1.6); vrUI.add(infoMesh);

// ---------- controls shared by the page and the headset panel ----------
function groups() {
  const set = (k, v) => () => { state[k] = v; };
  const g = [
    { title: 'Lens', items: LENS_ORDER.map((id) => ({ label: LENSES[id].short, active: state.lens === id, act: () => { state.lens = id; } })) },
    { title: 'Scene', items: SCENE_ORDER.map((id) => ({ label: SCENES[id].name, active: state.scene === id, act: set('scene', id) })) },
    { title: 'Range of outcomes', items: RANGE_ORDER.map((id) => ({ label: RANGES[id].label, active: state.range === id, act: set('range', id) })) },
    { title: 'Glasses', items: [
      { label: 'Without glasses', active: !state.glasses, act: set('glasses', false) },
      { label: 'Reading glasses on', active: state.glasses, act: set('glasses', true) } ] },
  ];
  if (state.lens === 'toric') g.push({ title: `Astigmatism (example eye: ${EXAMPLE_ASTIGMATISM_D} D)`, items: [
    { label: 'Not corrected', active: !state.toricOn, act: set('toricOn', false) },
    { label: 'Toric lens', active: state.toricOn, act: set('toricOn', true) },
    { label: 'Rotate \u2212', act: () => { state.rot = Math.max(0, state.rot - 5); state.toricOn = true; } },
    { label: `${state.rot}\u00b0 off axis`, info: true },
    { label: 'Rotate +', act: () => { state.rot = Math.min(30, state.rot + 5); state.toricOn = true; } } ] });
  g.push({ title: 'Narration', items: [['intro', 'Welcome'], ['zones', 'Three zones'], ['limits', 'Caveats'], ['lens', 'This lens'], ['scene', 'This scene'], ['closing', 'Next steps']]
    .map(([id, label]) => ({ label, active: state.narr === id, act: set('narr', id) })) });
  return g;
}
const clipId = () => (state.narr === 'lens' ? `lens.${state.lens}` : state.narr === 'scene' ? `${state.scene}.${state.lens}` : state.narr);

// ---------- drawing ----------
function wrap(ctx, s, maxW) {
  const lines = []; let line = '';
  for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines;
}
const canFilter = 'filter' in CanvasRenderingContext2D.prototype;
function blurInto(dst, src, px) {
  const c = dst.getContext('2d'); c.save();
  c.clearRect(0, 0, dst.width, dst.height);
  if (px < 0.4) { c.drawImage(src, 0, 0); c.restore(); return; }
  if (canFilter) {
    c.filter = `blur(${px.toFixed(2)}px)`;
    c.drawImage(src, -60, -60, dst.width + 120, dst.height + 120); // underlay so edges do not darken
    c.drawImage(src, 0, 0);
  } else { // fallback: shrink and re-enlarge
    const k = Math.max(1, px * 1.6), w = Math.max(8, dst.width / k), h = Math.max(8, dst.height / k);
    const s = mkCanvas(w, h); s.getContext('2d').drawImage(src, 0, 0, w, h);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(s, 0, 0, dst.width, dst.height);
  }
  c.restore();
}

function cardLogmar(def) {
  const sc = SCENES[state.scene], L = LENSES[state.lens], near = def.dist < 1;
  let v = state.glasses && near ? L.curve[0] : curveAt(state.lens, def.dist);
  v += RANGES[state.range].shift;
  if (sc.dim) v += near ? L.dimPenalty : L.dimPenalty * 0.5;
  return v;
}

function renderCard(card) {
  const def = card.def; if (!def) return;
  const ppa = CW / def.patch, L = LENSES[state.lens], cyl = residualCyl(state);
  const lm = cardLogmar(def), shown = lm + 0.17 * cyl; // about 0.17 logMAR lost per dioptre of astigmatism
  const smear = cyl * SMEAR_ARCMIN_PER_D * ppa;
  const o = card.out.getContext('2d');
  if (smear > 1) {
    blurInto(card.tmp, card.src, blurArcmin(lm) * ppa);
    const n = Math.min(28, Math.max(2, Math.ceil(smear / 2))), ax = (100 * Math.PI) / 180;
    o.clearRect(0, 0, CW, CH);
    for (let i = 0; i < n; i++) {
      const t = (i / (n - 1) - 0.5) * smear;
      o.globalAlpha = 1 / (i + 1);
      o.drawImage(card.tmp, Math.cos(ax) * t - 20, Math.sin(ax) * t - 20, CW + 40, CH + 40);
    }
    o.globalAlpha = 1;
  } else blurInto(card.out, card.src, blurArcmin(lm) * ppa);
  if (L.veil) { o.fillStyle = `rgba(128,128,128,${L.veil})`; o.fillRect(0, 0, CW, CH); }
  card.face.userData.tex.needsUpdate = true;

  const l = card.lab.getContext('2d');
  l.fillStyle = '#0b0d10'; l.fillRect(0, 0, 1024, 150);
  l.font = `700 54px ${FONT}`; l.fillStyle = '#f2f4f6'; l.textBaseline = 'alphabetic'; l.textAlign = 'left'; l.fillText(def.label, 26, 66);
  l.font = `500 36px ${FONT}`; l.fillStyle = '#aeb6bf'; l.fillText(`${def.zone} \u00b7 ${def.where} \u00b7 shown enlarged`, 26, 122);
  l.textAlign = 'right'; l.font = `600 40px ${FONT}`; l.fillStyle = '#f0c36a';
  l.fillText(`about ${snellen(shown)}${state.glasses && def.dist < 1 ? ' with readers' : ''}`, 998, 66);
  card.label.userData.tex.needsUpdate = true;
}

function buildScene() {
  const sc = SCENES[state.scene];
  const b = bdCanvas.getContext('2d'); b.save(); b.scale(2, 2); sc.backdrop(b, 2048, 1024); b.restore();
  backdrop.material.map.needsUpdate = true;
  cards.forEach((card, i) => {
    const def = sc.cards[i]; card.def = def; card.g.visible = !!def; if (!def) return;
    const s = card.src.getContext('2d'); s.clearRect(0, 0, CW, CH); def.paint(s, CW, CH, CW / def.patch);
    if (sc.dim && !sc.night) { s.fillStyle = 'rgba(0,0,0,.3)'; s.fillRect(0, 0, CW, CH); }
  });
  lights.clear();
  (sc.lights || []).forEach((L) => {
    if (!lightTex.has(L.c)) { const cv = mkCanvas(512, 512); lightTex.set(L.c, { cv, tex: mkTex(cv) }); }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: lightTex.get(L.c).tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    const az = (L.az * Math.PI) / 180, el = (L.el * Math.PI) / 180, R = 30;
    m.position.set(Math.sin(az) * Math.cos(el) * R, EYE + Math.sin(el) * R, -Math.cos(az) * Math.cos(el) * R);
    m.lookAt(0, EYE, 0); m.userData.s = R * 0.19 * L.s; lights.add(m);
  });
}

function renderLights() {
  const L = LENSES[state.lens], k = RANGES[state.range].halo, cyl = residualCyl(state);
  lightTex.forEach(({ cv, tex }, color) => { paintLight(cv.getContext('2d'), 512, color, L.halo, k); tex.needsUpdate = true; });
  lights.children.forEach((m) => m.scale.set(m.userData.s, m.userData.s * (1 + cyl * 0.9), 1));
}

function drawInfo() {
  const c = infoCanvas.getContext('2d'), W = infoCanvas.width, H = infoCanvas.height, L = LENSES[state.lens], M = 30;
  c.fillStyle = '#12151a'; c.fillRect(0, 0, W, H);
  let y = 56; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.font = `700 38px ${FONT}`; c.fillStyle = '#f2f4f6'; c.fillText(L.name, M, y, W - 2 * M);
  if (lensLabel(state.lens) !== L.name) { y += 34; c.font = `500 24px ${FONT}`; c.fillStyle = '#aeb6bf'; c.fillText(L.brand, M, y); }
  y += 42; c.font = `400 25px ${FONT}`; c.fillStyle = '#d5dae0';
  wrap(c, L.oneLine, W - 2 * M).forEach((ln) => { c.fillText(ln, M, y); y += 32; });
  y += 6; c.font = `600 23px ${FONT}`; c.fillStyle = '#9fe0b0'; wrap(c, L.cost, W - 2 * M).forEach((ln) => { c.fillText(ln, M, y); y += 29; });
  y += 12; c.font = `700 22px ${FONT}`; c.fillStyle = '#f0c36a'; c.fillText('OUT OF 100 PEOPLE IN THE FDA STUDY', M, y); y += 8;
  const step = (W - 2 * M) / 50;
  const dots = (n, col) => { for (let i = 0; i < 100; i++) { c.fillStyle = i < n ? col : '#333a44'; c.beginPath(); c.arc(M + step / 2 + (i % 50) * step, y + 8 + Math.floor(i / 50) * step, step * 0.36, 0, 7); c.fill(); } y += 2 * step + 10; };
  L.facts.forEach((f) => {
    y += 36; c.font = `600 25px ${FONT}`; c.fillStyle = '#f2f4f6';
    wrap(c, `${f.n} ${f.text}`, W - 2 * M).forEach((ln) => { c.fillText(ln, M, y); y += 31; }); y -= 22;
    dots(f.n, '#6fb1ff');
    if (f.c !== undefined) { y += 22; c.font = `500 22px ${FONT}`; c.fillStyle = '#aeb6bf'; c.fillText(`${f.c} ${f.cLabel}`, M, y); y += 9; dots(f.c, '#8a94a0'); }
  });
  c.font = `400 18px ${FONT}`; c.fillStyle = '#8a94a0';
  const src = wrap(c, 'Source: ' + L.source, W - 2 * M); c.font = `500 20px ${FONT}`; const dis = wrap(c, DISCLAIMER, W - 2 * M);
  let yb = H - 22 - dis.length * 26 - src.length * 23;
  c.font = `400 18px ${FONT}`; src.forEach((ln) => { c.fillText(ln, M, yb); yb += 23; }); yb += 10;
  c.fillStyle = '#d5dae0'; c.font = `500 20px ${FONT}`; dis.forEach((ln) => { c.fillText(ln, M, yb); yb += 26; });
  infoMesh.userData.tex.needsUpdate = true;
}

function captionParts() {
  const s = clip(clipId());
  if (!s) return { title: '', words: '', cover: [] };
  return { title: s.title, words: s.words.trim(), cover: s.cover, audio: s.audio, id: s.id };
}
function drawCaption() {
  const p = captionParts(), c = capCanvas.getContext('2d');
  c.fillStyle = 'rgba(11,13,16,.92)'; c.fillRect(0, 0, 1600, 300);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  if (p.words) {
    c.fillStyle = '#f2f4f6'; let fs = 44, lines;
    do { c.font = `500 ${fs}px ${FONT}`; lines = wrap(c, p.words, 1520); fs -= 2; } while (lines.length * (fs + 2) * 1.22 > 270 && fs > 20);
    lines.forEach((ln, i) => c.fillText(ln, 40, 22 + (i + 0.8) * (fs + 2) * 1.22));
  } else {
    c.font = `600 34px ${FONT}`; c.fillStyle = '#f0c36a'; c.fillText(`${p.title} \u2014 your words go here. Outline:`, 40, 56);
    c.font = `400 32px ${FONT}`; c.fillStyle = '#d5dae0'; let y = 104;
    for (const pt of p.cover) for (const ln of wrap(c, '\u2022 ' + pt, 1520)) { if (y < 290) c.fillText(ln, 40, y); y += 40; }
  }
  capMesh.userData.tex.needsUpdate = true;
  const el = document.getElementById('caption');
  el.replaceChildren();
  if (p.words && DRAFTS.includes(p.id)) el.append(Object.assign(document.createElement('p'), { className: 'todo', textContent: 'Draft for you to rewrite:' }));
  // On the page: your words first, then the outline as a working note. The headset shows only your words.
  el.append(Object.assign(document.createElement('p'), p.words ? { className: 'words', textContent: p.words } : { className: 'todo', textContent: `${p.title} \u2014 your words go here.` }));
  el.append(Object.assign(document.createElement('p'), { className: 'note', textContent: 'Outline (not shown to patients):' }));
  const ul = document.createElement('ul'); p.cover.forEach((t) => ul.append(Object.assign(document.createElement('li'), { textContent: t }))); el.append(ul);
}

let panelHits = [], hover = -1;
function drawPanel() {
  const c = panelCanvas.getContext('2d'), W = 1400, H = 640, G = groups();
  c.fillStyle = '#12151a'; c.beginPath(); c.roundRect(0, 0, W, H, 28); c.fill();
  panelHits = [];
  const rowH = (H - 30) / (G.length + 0.45); let y = 14;
  G.forEach((g) => {
    c.font = `600 24px ${FONT}`; c.fillStyle = '#8a94a0'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(g.title.toUpperCase(), 28, y + 26);
    const bw = (W - 56 - (g.items.length - 1) * 12) / g.items.length, by = y + 36, bh = rowH - 46;
    g.items.forEach((it, i) => {
      const bx = 28 + i * (bw + 12), idx = panelHits.length;
      c.beginPath(); c.roundRect(bx, by, bw, bh, 14);
      c.fillStyle = it.info ? '#12151a' : it.active ? '#6fb1ff' : idx === hover ? '#3a4453' : '#262c35'; c.fill();
      c.font = `600 ${bh > 52 ? 30 : 26}px ${FONT}`; c.fillStyle = it.active ? '#0b0d10' : '#f2f4f6'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(it.label, bx + bw / 2, by + bh / 2 + 2, bw - 16);
      panelHits.push({ x: bx, y: by, w: bw, h: bh, act: it.act });
    });
    y += rowH;
  });
  c.font = `500 22px ${FONT}`; c.fillStyle = '#aeb6bf'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(DISCLAIMER, W / 2, H - 16);
  panelMesh.userData.tex.needsUpdate = true;
}

function drawControls() {
  const host = document.getElementById('controls'); host.replaceChildren();
  groups().forEach((g) => {
    const f = document.createElement('fieldset'); f.append(Object.assign(document.createElement('legend'), { textContent: g.title }));
    g.items.forEach((it) => {
      if (it.info) { f.append(Object.assign(document.createElement('span'), { className: 'readout', textContent: it.label })); return; }
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: it.label });
      if (it.active !== undefined) b.setAttribute('aria-pressed', String(!!it.active));
      b.addEventListener('click', () => apply(it.act)); f.append(b);
    });
    host.append(f);
  });
}

let builtScene = null, audio = null;
function refresh() {
  if (builtScene !== state.scene) { buildScene(); builtScene = state.scene; }
  cards.forEach(renderCard); renderLights(); drawInfo(); drawCaption(); drawPanel(); drawControls();
  document.getElementById('where').textContent = `${lensLabel(state.lens)} \u00b7 ${SCENES[state.scene].name} \u00b7 ${RANGES[state.range].label.toLowerCase()}`;
}
function apply(act) {
  const before = clipId();
  act(); refresh();
  const p = captionParts();
  if (p.audio && p.id !== before) { try { audio?.pause(); audio = new Audio(`audio/${p.id}.mp3`); audio.play().catch(() => {}); } catch (e) { /* no audio yet */ } }
}

// ---------- looking around on a flat screen ----------
let drag = null;
const el = renderer.domElement;
el.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, ry: camera.rotation.y, rx: camera.rotation.x }; el.setPointerCapture(e.pointerId); });
el.addEventListener('pointermove', (e) => { if (!drag) return; camera.rotation.y = drag.ry + (e.clientX - drag.x) * 0.0035; camera.rotation.x = Math.max(-0.9, Math.min(0.9, drag.rx + (e.clientY - drag.y) * 0.0035)); });
el.addEventListener('pointerup', () => { drag = null; });
function resize() {
  const r = document.getElementById('stage').getBoundingClientRect();
  if (renderer.xr.isPresenting || !r.width) return;
  renderer.setSize(r.width, r.height); camera.aspect = r.width / r.height;
  camera.fov = Math.min(96, Math.max(50, (2 * Math.atan(Math.tan((49 * Math.PI) / 180) / camera.aspect) * 180) / Math.PI)); camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

// ---------- headset ----------
const ray = new THREE.Raycaster(), tm = new THREE.Matrix4();
const ctrls = [0, 1].map((i) => {
  const c = renderer.xr.getController(i);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1)]), new THREE.LineBasicMaterial({ color: 0x6fb1ff }));
  line.scale.z = 1.5; c.add(line); scene.add(c);
  c.addEventListener('select', () => { const h = hitPanel(c); if (h >= 0 && panelHits[h].act) apply(panelHits[h].act); });
  return c;
});
function hitPanel(c) {
  tm.identity().extractRotation(c.matrixWorld);
  ray.ray.origin.setFromMatrixPosition(c.matrixWorld); ray.ray.direction.set(0, 0, -1).applyMatrix4(tm);
  const hit = ray.intersectObject(panelMesh)[0]; if (!hit) return -1;
  const x = hit.uv.x * 1400, y = (1 - hit.uv.y) * 640;
  return panelHits.findIndex((b) => b.act && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
}
let xrFrames = 0;
renderer.xr.addEventListener('sessionstart', () => { vrUI.visible = true; xrFrames = 0; });
renderer.xr.addEventListener('sessionend', () => { vrUI.visible = false; world.position.y = 0; resize(); });

const vrBtn = document.getElementById('vr'), vrNote = document.getElementById('vrnote');
async function setupVR() {
  let ok = false;
  try { ok = !!navigator.xr && (await navigator.xr.isSessionSupported('immersive-vr')); } catch (e) { ok = false; }
  if (!ok) { vrBtn.disabled = true; vrNote.textContent = 'Headset view is not available in this browser window. Drag to look around.'; return; }
  vrNote.textContent = 'Seated use. Point and pull the trigger, or pinch, to choose.';
  vrBtn.addEventListener('click', async () => {
    try {
      const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] });
      await renderer.xr.setSession(s);
    } catch (e) { vrNote.textContent = 'The headset view could not start: ' + e.message; }
  });
}

renderer.setAnimationLoop(() => {
  if (renderer.xr.isPresenting) {
    if (xrFrames++ === 20) { // settle the scene at the wearer's seated eye height
      const p = new THREE.Vector3(); renderer.xr.getCamera().getWorldPosition(p);
      if (p.y > 0.4) world.position.y = p.y - EYE;
    }
    let h = -1; for (const c of ctrls) { const k = hitPanel(c); if (k >= 0) h = k; }
    if (h !== hover) { hover = h; drawPanel(); }
  }
  renderer.render(scene, camera);
});

// keep the current choices when the page is republished
const hot = window.claude?.hot;
hot?.snapshot?.(() => state);
function start(saved) { if (saved && typeof saved === 'object') for (const k of Object.keys(state)) if (k in saved) state[k] = saved[k]; resize(); refresh(); setupVR(); }
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
window.__iol = { state, apply, camera, vrUI };
