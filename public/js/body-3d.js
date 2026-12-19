// Rotatable 3D muscle-and-skeleton body. One viewer is shared by every body map on screen;
// the flat SVG map stays underneath as the fallback for phones without WebGL.
// Model: Z-Anatomy, prepared by hpfrei (CC BY-SA 4.0) — see /models/body.LICENSE.txt
import { BACK_MAP, SEGMENT_NAMES, SEGMENT_PATHS, painColor } from '/shared/clinical.js';

const KEYS = Object.keys(SEGMENT_PATHS);
const N = KEYS.length;
const CREDIT = '3D model: Z-Anatomy, hpfrei · CC BY-SA 4.0';
const ORGAN_COLOURS = { brain: '#e59aa6', eyes: '#f2f4f8', mouth: '#d86a70', heart: '#b5121b', lungR: '#f08f8f', lungL: '#f08f8f', liver: '#8b3a2b', gallbladder: '#4f8a3c', stomach: '#e8916f',
  spleen: '#7d3560', pancreas: '#e9c46a', kidneyR: '#a8432f', kidneyL: '#a8432f', smallInt: '#eea07c', colon: '#c9785a', appendix: '#d9604c', bladder: '#d8c36a' };
const WAVE = { smallInt: [0.0024, 0.011, 3], colon: [0.002, 0.02, 1.6], stomach: [0.0022, 0.03, 2.2] }; // height, spacing (model metres), speed
const PUSHED = ['liver', 'gallbladder', 'spleen', 'kidneyR', 'kidneyL', 'pancreas'];
let viewer = null, loading = null, broken = false;

// BACK_MAP is written for the flat drawing, which is seen from the viewer's side. A 3D point already has its
// anatomical side, so swap left and right before looking up the name of the same place on the back.
const swap = (k) => k.replace(/(R|L)$/, (c) => (c === 'R' ? 'L' : 'R'));
export const backCode = (key) => BACK_MAP[swap(key)] || key;

/** Which front-view segment a point belongs to. h: 0 = crown, 1 = sole. x: offset from the midline / body height (+ = patient's left). */
export function regionAt(h, x, arm) {
  const s = x >= 0 ? 'L' : 'R', ax = Math.abs(x);
  if (arm) return (h < 0.25 ? 'sh' : h < 0.37 ? 'uarm' : h < 0.51 ? 'farm' : 'hand') + s;
  if (h < 0.125) return ax > 0.045 && h > 0.04 ? 'ear' + s : 'head';
  if (h < 0.17) return 'throat';
  if (h < 0.29) return ax > 0.095 ? 'sh' + s : 'chest' + s;
  if (h < 0.45) return ax > 0.045 ? 'abd' + s : h < 0.41 ? 'epi' : 'pelvis';
  if (h < 0.52) return 'pelvis';
  return (h < 0.69 ? 'thigh' : h < 0.76 ? 'knee' : h < 0.95 ? 'shin' : 'foot') + s;
}

async function build() {
  const [THREE, { GLTFLoader }, { DRACOLoader }] = await Promise.all([
    import('/vendor/three/three.module.min.js'), import('/vendor/three/GLTFLoader.js'), import('/vendor/three/DRACOLoader.js')]);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 3)); // sharp edges even on low-density screens
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const draco = new DRACOLoader().setDecoderPath('/vendor/three/');
  const gltf = await new GLTFLoader().setDRACOLoader(draco).loadAsync('/models/body.glb');
  draco.dispose();

  const model = gltf.scene;
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  const H = size.y;
  const pivot = new THREE.Group();
  model.position.sub(mid);
  pivot.add(model);
  pivot.updateMatrixWorld(true); // segments below are computed from the centred positions
  const scene = new THREE.Scene();
  // Soft studio reflections, so wet-looking organs catch the light.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#8f97a8');
  for (const [x, y, z, size, power] of [[4, 5, 6, 4, 3], [-6, 2, 3, 3, 1.4], [0, 3, -7, 5, 1.8], [0, -6, 0, 6, 0.6]]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(size / 2, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power) }));
    lamp.position.set(x, y, z);
    studio.add(lamp);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio, 0.05).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();
  scene.add(pivot, new THREE.HemisphereLight(0xffffff, 0x8a7a70, 1.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(1, 1.5, 3);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(28, 1, H / 50, H * 20);

  // Pain colours are painted in the shader: every vertex knows its segment, front or back.
  const tint = Array.from({ length: N * 2 }, () => new THREE.Vector4(0, 0, 0, 0));
  const materials = new Map();
  const paint = (base) => {
    if (materials.has(base)) return materials.get(base);
    const m = base.clone();
    // The model ships brown muscles; anatomy charts draw them red.
    if (base.name === 'Mat_Muscle_Pro') { m.color.set('#c2342f'); m.roughness = 0.55; m.metalness = 0; }
    m.side = THREE.DoubleSide;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTint = { value: tint };
      sh.vertexShader = 'attribute float aRegion;\nvarying float vRegion;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRegion = aRegion;');
      sh.fragmentShader = 'uniform vec4 uTint[' + N * 2 + '];\nvarying float vRegion;\n' +
        sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  vec4 tn = uTint[int(vRegion + 0.5)];\n  diffuseColor.rgb = mix(diffuseColor.rgb, tn.rgb, tn.a);');
    };
    materials.set(base, m);
    return m;
  };

  // First pass: which segment each vertex is in, and where the middle of that segment lies (front to back).
  const meshes = [];
  const v = new THREE.Vector3();
  model.traverse((o) => { if (o.isMesh) meshes.push(o); });
  const near = new Array(N).fill(Infinity), far = new Array(N).fill(-Infinity);
  const parts = meshes.map((mesh) => {
    const pos = mesh.geometry.attributes.position;
    if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
    const c = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());
    const ch = (H / 2 - c.y) / H, cx = Math.abs(c.x) / H;
    const arm = ch > 0.17 && ch < 0.62 && cx > 0.11;
    const key = new Uint8Array(pos.count), depth = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      const k = KEYS.indexOf(regionAt((H / 2 - v.y) / H, v.x / H, arm));
      key[i] = k; depth[i] = v.z;
      if (v.z < near[k]) near[k] = v.z;
      if (v.z > far[k]) far[k] = v.z;
    }
    return { mesh, key, depth };
  });
  const middle = near.map((z, i) => (z + far[i]) / 2);
  for (const { mesh, key, depth } of parts) {
    const region = new Float32Array(key.length);
    for (let i = 0; i < key.length; i++) region[i] = key[i] + (depth[i] < middle[key[i]] ? N : 0);
    mesh.geometry.setAttribute('aRegion', new THREE.BufferAttribute(region, 1));
    mesh.material = paint(mesh.material);
  }

  // Travelling waves along the gut and stomach wall (peristalsis).
  const clock = { value: 0 };
  const ripple = (material, height, spacing, speed) => {
    material.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = clock;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n  transformed += normalize(normal) * ' + height.toFixed(5) + ' * sin((position.x + position.y) / ' + spacing.toFixed(5) + ' - uTime * ' + speed.toFixed(2) + ');');
    };
    material.customProgramCacheKey = () => 'wave' + height + spacing + speed;
  };
  let paused = false; // the movement is the point of this view, so it runs until the person pauses it
  const bump = (x, at, width) => Math.exp(-(((x - at) / width) ** 2));
  const animate = (t) => {
    clock.value = t;
    const beat = (t * 1.2) % 1; // 72 beats a minute: the atria, then the stronger ventricle stroke
    const pulse = 0.035 * bump(beat, 0.12, 0.06) + 0.07 * bump(beat, 0.34, 0.08);
    const breath = (1 - Math.cos((t * 2 * Math.PI) / 4)) / 2; // 15 breaths a minute
    for (const mesh of organs.children) {
      const { code, home } = mesh.userData;
      if (code === 'heart') mesh.scale.setScalar(1 - pulse);
      else if (code.startsWith('lung')) mesh.scale.set(1 + 0.06 * breath, 1 + 0.05 * breath, 1 + 0.08 * breath);
      else if (PUSHED.includes(code)) mesh.position.y = home.y - H * 0.006 * breath; // the diaphragm pushes these down
      if (code === 'stomach') mesh.scale.setScalar(1 + 0.025 * Math.sin(t * 2.1));
      if (code === 'bladder') mesh.scale.setScalar(1 + 0.03 * Math.sin(t * 0.7));
    }
  };
  let running = 0;
  const run = () => {
    if (running || paused) return;
    const frame = (ms) => {
      if (paused || !organs.visible || !host.isConnected) { running = 0; return; }
      if (!document.hidden) { animate(ms / 1000); draw(); }
      running = requestAnimationFrame(frame);
    };
    running = requestAnimationFrame(frame);
  };

  // Internal organs are a second, smaller file, fetched the first time they are asked for.
  const organs = new THREE.Group();
  organs.visible = false;
  pivot.add(organs);
  let organsLoading = null;
  const loadOrgans = () => (organsLoading = organsLoading || Promise.all([
    fetch('/models/organs.json').then((r) => r.json()), fetch('/models/organs.bin').then((r) => r.arrayBuffer())]).then(([list, bin]) => {
    for (const p of list.parts) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(bin, p.pos, p.vertices * 3), (q) => (q / list.unit) * H), 3));
      g.setIndex(new THREE.BufferAttribute(p.wide ? new Uint32Array(bin, p.ind, p.indices) : new Uint16Array(bin, p.ind, p.indices), 1));
      g.computeVertexNormals();
      const lung = p.code.startsWith('lung');
      // Centre each organ on itself, so that beating and breathing grow and shrink it in place.
      g.computeBoundingBox();
      const home = g.boundingBox.getCenter(new THREE.Vector3());
      g.translate(-home.x, -home.y, -home.z);
      const material = new THREE.MeshPhysicalMaterial({ color: ORGAN_COLOURS[p.code] || '#cc8888', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.35, side: THREE.DoubleSide, transparent: lung, opacity: lung ? 0.62 : 1, depthWrite: !lung });
      if (WAVE[p.code]) ripple(material, ...WAVE[p.code]);
      const mesh = new THREE.Mesh(g, material);
      mesh.position.copy(home);
      mesh.userData.code = p.code;
      mesh.userData.home = home;
      organs.add(mesh);
    }
  }).catch((e) => { organsLoading = null; console.warn('3D organs unavailable', e); }));
  const showOrgans = (on) => {
    organs.visible = on;
    for (const [base, m] of materials) {
      // Inside view: muscles are taken away and the skeleton stays as a faint outline around the organs.
      m.visible = !(on && base.name === 'Mat_Muscle_Pro');
      m.transparent = on; m.opacity = on ? 0.16 : 1; m.depthWrite = !on; m.needsUpdate = true;
    }
  };
  // First tap only marks a place (blue) and names it; the second tap on it opens its details.
  let armed = '';
  const ARMED = '#2f5bea';
  const colourOf = (code, s) => (code === armed ? ARMED : painColor(s.pain));
  const paintAll = () => {
    const sel = armed ? { ...state.sel, [armed]: state.sel[armed] || {} } : state.sel;
    paintOrgans(sel);
    tint.forEach((t) => t.set(0, 0, 0, 0));
    for (const [code, s] of Object.entries(sel)) {
      const colour = new THREE.Color(colourOf(code, s));
      KEYS.forEach((key, i) => {
        if (key === code) tint[i].set(colour.r, colour.g, colour.b, 0.85);
        if (backCode(key) === code) tint[i + N].set(colour.r, colour.g, colour.b, 0.85);
      });
    }
  };
  const paintOrgans = (sel) => organs.children.forEach((mesh) => {
    const s = sel[mesh.userData.code];
    mesh.material.color.set(s ? colourOf(mesh.userData.code, s) : ORGAN_COLOURS[mesh.userData.code] || '#cc8888');
    mesh.material.emissive.set(s ? colourOf(mesh.userData.code, s) : '#000000');
    mesh.material.emissiveIntensity = 0.35;
  });

  const host = document.createElement('div');
  host.className = 'body3d';
  host.style.cssText = 'position:relative;width:100%;height:440px;';
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab;';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Tana xaritasi, 3D: aylantirish uchun suring, joyni tanlash uchun bosing');
  const credit = document.createElement('a');
  credit.href = '/models/body.LICENSE.txt';
  credit.target = '_blank';
  credit.textContent = CREDIT;
  credit.style.cssText = 'position:absolute;right:4px;bottom:0;max-width:80%;text-align:right;font:500 9.5px system-ui;color:#8b93a7;text-decoration:none;';
  host.append(canvas, credit);

  // Zoom and move buttons, for people who cannot pinch or are using a mouse.
  const tools = document.createElement('div');
  tools.style.cssText = 'position:absolute;left:4px;bottom:16px;display:flex;flex-direction:column;gap:6px;z-index:2;';
  const tool = (label, title, run) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.title = title; b.setAttribute('aria-label', title);
    b.style.cssText = 'width:36px;height:36px;border-radius:12px;border:1px solid #d9dfec;background:#fff;color:#0f1b3d;font:700 18px system-ui;padding:0;box-shadow:0 2px 8px rgba(15,27,61,.12);';
    b.addEventListener('click', (e) => { e.stopPropagation(); run(b); draw(); });
    tools.append(b);
    return b;
  };
  const pauseButton = tool('❚❚', 'Harakatni to‘xtatish', (btn) => {
    paused = !paused;
    btn.textContent = paused ? '▶' : '❚❚';
    btn.title = paused ? 'Harakatni davom ettirish' : 'Harakatni to‘xtatish';
    btn.setAttribute('aria-label', btn.title);
    run();
  });
  pauseButton.style.fontSize = '12px';
  pauseButton.hidden = true;
  host.append(tools);

  let yaw = 0, side = 0, moving = false, zoom = 1, lift = 0, view = null, onPick = null, queued = false;
  const draw = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      const s = renderer.getSize(new THREE.Vector2());
      if (s.x !== w || s.y !== h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      pivot.rotation.y = yaw;
      // Zoom is optical: the camera stays outside the body, so nothing gets cut away up close.
      const dist = (H * 1.08) / (2 * Math.tan((camera.fov * Math.PI) / 360));
      if (camera.zoom !== zoom) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
      camera.position.set(side, lift, dist);
      camera.lookAt(side, lift, 0);
      renderer.render(scene, camera);
    });
  };

  const hint = document.createElement('button');
  hint.type = 'button';
  hint.className = 'body3d-hint';
  hint.hidden = true;
  host.append(hint);
  const disarm = () => { armed = ''; hint.hidden = true; };
  const open = () => { const code = armed; disarm(); paintAll(); draw(); if (code && onPick) onPick(code); };
  hint.addEventListener('click', (e) => { e.stopPropagation(); open(); });
  const choose = (code) => {
    if (code === armed) { open(); return; }
    armed = code;
    const name = document.createElement('b'), more = document.createElement('span');
    name.textContent = SEGMENT_NAMES[code] || code;
    more.textContent = 'Belgilari uchun yana bosing ›';
    hint.replaceChildren(name, more);
    hint.hidden = false;
    paintAll();
    draw();
  };

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    if (organs.visible) {
      const found = ray.intersectObjects(organs.children, false)[0];
      if (found) choose(found.object.userData.code);
      return;
    }
    const hit = ray.intersectObjects(meshes, false)[0];
    if (!hit) return;
    const region = hit.object.geometry.attributes.aRegion.getX(hit.face.a);
    const key = KEYS[region % N];
    // The side the person is looking at decides front or back; seen edge-on, the tapped point does.
    const facing = Math.cos(yaw);
    const back = Math.abs(facing) > 0.35 ? facing < 0 : region >= N;
    choose(back ? backCode(key) : key);
  };

  // Drag turns the body (or moves it, with the hand button on); two fingers zoom and move; so does the wheel.
  const fingers = new Map();
  let moved = 0, spread = 0, centre = null;
  const gap = () => { const [p, q] = [...fingers.values()]; return Math.hypot(p.x - q.x, p.y - q.y); };
  const middlePoint = () => { const [p, q] = [...fingers.values()]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; };
  const clamp = (v, room) => Math.max(-room, Math.min(room, v));
  const setZoom = (z) => { zoom = Math.max(1, Math.min(8, z)); const k = 1 - 1 / zoom; lift = clamp(lift, (H / 2) * k); side = clamp(side, H * 0.3 * k); };
  const pan = (dx, dy) => { const step = (H * 1.08) / (host.clientHeight * zoom); side -= dx * step; lift += dy * step; setZoom(zoom); };
  tool('+', 'Yaqinlashtirish', () => setZoom(zoom * 1.4));
  tool('−', 'Uzoqlashtirish', () => setZoom(zoom / 1.4));
  tool('✥', 'Siljitish', (btn) => {
    moving = !moving;
    btn.style.background = moving ? '#2f5bea' : '#fff'; btn.style.color = moving ? '#fff' : '#0f1b3d';
    btn.setAttribute('aria-pressed', String(moving));
  });
  tool('↺', 'Asl holat', () => { disarm(); paintAll(); yaw = view === 'back' ? Math.PI : 0; zoom = 1; side = 0; lift = 0; });
  canvas.addEventListener('pointerdown', (e) => {
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    if (fingers.size === 1) moved = 0; else { spread = gap(); centre = middlePoint(); moved = 99; }
  });
  canvas.addEventListener('pointermove', (e) => {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    const dx = e.clientX - f.x, dy = e.clientY - f.y;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved += Math.abs(dx) + Math.abs(dy);
    if (fingers.size === 2) {
      const g = gap(), c = middlePoint();
      if (spread) setZoom(zoom * (g / spread));
      if (centre) pan(c.x - centre.x, c.y - centre.y);
      spread = g; centre = c;
    } else if (moving) pan(dx, dy);
    else { yaw += dx * 0.012; if (zoom > 1) pan(0, dy); }
    draw();
  });
  canvas.addEventListener('pointerup', (e) => { const tap = fingers.size === 1 && moved < 8; fingers.delete(e.pointerId); if (tap) pick(e); });
  canvas.addEventListener('pointercancel', (e) => fingers.delete(e.pointerId));
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.15 : 0.87)); draw(); }, { passive: false });
  canvas.addEventListener('click', (e) => e.stopPropagation());
  new ResizeObserver(draw).observe(host);

  const state = { sel: {} };
  return {
    host,
    update(opts) {
      onPick = opts.onPick || null;
      // Old/Orqa buttons turn the body; re-rendering with the same view keeps the user's own angle.
      if (opts.view !== view) {
        disarm();
        view = opts.view; yaw = view === 'back' ? Math.PI : 0;
        const inside = view === 'organs';
        showOrgans(inside);
        pauseButton.hidden = !inside;
        zoom = inside ? 1.9 : 1; lift = inside ? H * 0.19 : 0; side = 0;
        credit.textContent = inside ? CREDIT + ' · BodyParts3D, DBCLS · CC BY 4.0' : CREDIT;
        credit.href = inside ? '/models/organs.LICENSE.txt' : '/models/body.LICENSE.txt';
      }
      if (view === 'organs') loadOrgans().then(() => { paintAll(); draw(); run(); });
      state.sel = opts.sel || {};
      paintAll();
      draw();
    }
  };
}

/** Puts the 3D body into `box`, hiding the flat SVG already there. Does nothing if the phone cannot show 3D. */
export function mount3d(box, opts) {
  if (!box || broken) return;
  box.__opts = opts;
  const attach = () => {
    if (!box.isConnected) return;
    box.querySelectorAll(':scope > svg, :scope > .body-stage, :scope > .body-svg').forEach((n) => { n.style.display = 'none'; });
    if (viewer.host.parentNode !== box) box.prepend(viewer.host);
    viewer.update(box.__opts);
  };
  if (viewer) { attach(); return; }
  box.setAttribute('aria-busy', 'true');
  loading = loading || build().then((v) => { viewer = v; }).catch((e) => { broken = true; console.warn('3D body unavailable', e); });
  loading.then(() => { box.removeAttribute('aria-busy'); if (viewer) attach(); });
}
