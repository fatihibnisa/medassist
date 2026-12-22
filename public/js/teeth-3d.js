// An anatomical model of both jaws (BodyParts3D, see /models/teeth.LICENSE.txt): turn it, open it, tap a tooth to mark it.
import { TOOTH_NAMES } from '../shared/teeth.js';

let viewer = null, loading = null;

async function build() {
  const [THREE, list, bin] = await Promise.all([import('/vendor/three/three.module.min.js'), fetch('/models/teeth.json').then((r) => r.json()), fetch('/models/teeth.bin').then((r) => r.arrayBuffer())]);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 3));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  // Soft boxes around the mouth: what makes wet enamel and gums look wet.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#5d6578');
  for (const [x, y, z, w, h, power] of [[-3, 4, 5, 3.4, 1.6, 7], [5, 1, 3, 1.2, 4, 2.4], [0, -5, 3, 5, 1, 1.2], [0, 3, -6, 6, 2, 1.6]]) {
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    lamp.position.set(x, y, z); lamp.lookAt(0, 0, 0); studio.add(lamp);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio, 0.03).texture;
  scene.environmentIntensity = 0.6;
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x7a5358, 0.7));
  for (const [x, y, z, p, c] of [[-60, 70, 90, 1.5, 0xfffaf2], [70, -20, 50, 0.6, 0xcfe0ff], [0, -60, -50, 0.6, 0xffd0c0]]) { const l = new THREE.DirectionalLight(c, p); l.position.set(x, y, z); scene.add(l); }
  const camera = new THREE.PerspectiveCamera(24, 1, 10, 2000);
  const model = new THREE.Group(), jaws = [new THREE.Group(), new THREE.Group()];
  scene.add(model);
  model.add(...jaws);
  const teeth = [], gums = [], bones = [];
  const GLSL = `
float hash3(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vnoise3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0, 1); return mix(mix(mix(hash3(i), hash3(i + e.yxx), f.x), mix(hash3(i + e.xyx), hash3(i + e.yyx), f.x), f.y), mix(mix(hash3(i + e.xxy), hash3(i + e.yxy), f.x), mix(hash3(i + e.xyy), hash3(i + e.yyy), f.x), f.y), f.z); }
vec3 relief(vec3 N, vec3 P, float h) { vec3 sx = dFdx(P), sy = dFdy(P); vec3 r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1); return normalize(abs(det) * N - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)); }
`;
  // aShade: light reaching the surface among its neighbours, and on its own (used when the gums are taken off).
  const surface = (material, uniforms, colour, bump, gloss = '') => {
    material.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uRoots: showRoots }, uniforms);
      sh.vertexShader = 'attribute vec4 aShade;\nvarying vec2 vShade;\nvarying vec3 vAt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vAt = position;\n  vShade = aShade.xy;');
      sh.fragmentShader = 'uniform float uRoots;\nvarying vec2 vShade;\nvarying vec3 vAt;\n' + GLSL + sh.fragmentShader
        .replace('void main() {', Object.keys(uniforms).map((k) => 'uniform ' + (k === 'uMark' ? 'vec4 ' : 'float ') + k + ';\n').join('') + 'void main() {')
        .replace('#include <color_fragment>', '#include <color_fragment>\n  float open = mix(vShade.x, vShade.y, uRoots);\n' + colour)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + gloss)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = relief(normal, -vViewPosition, ' + bump + ');');
    };
  };
  const showRoots = { value: 0 };
  const gum = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.22, side: THREE.DoubleSide });
  surface(gum, {}, `  float blot = vnoise3(vAt / 3.2), pore = vnoise3(vAt / 0.55), vein = 1.0 - smoothstep(0.0, 0.10, abs(vnoise3(vAt / vec3(2.6, 4.2, 2.6) + 9.0) - 0.5));
  diffuseColor.rgb = mix(vec3(0.60, 0.17, 0.18), vec3(0.76, 0.32, 0.31), blot * 0.7 + pore * 0.3);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.52, 0.07, 0.10), vein * 0.22);
  diffuseColor.rgb *= mix(vec3(0.30, 0.10, 0.11), vec3(1.0), smoothstep(0.02, 0.62, open));`, '(pore * 0.10 + blot * 0.12)');
  const bone = new THREE.MeshStandardMaterial({ color: '#e3d5b8', roughness: 0.6, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
  const QUAD = { 'upper-right': 1, 'upper-left': 2, 'lower-left': 3, 'lower-right': 4 };
  const ORDER = ['central-incisor', 'lateral-incisor', 'canine', 'first-premolar', 'second-premolar', 'first-molar', 'second-molar', 'third-molar'];
  const SIZE = 32, CENTRE = new THREE.Vector3(0, -0.45, 0.25).multiplyScalar(SIZE); // middle of the bite
  for (const part of list.parts) {
    const { name } = part, count = part.vertices, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(bin, part.pos, count * 3), (v) => v * list.scale), 3));
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(bin, part.nor, count * 4), 4), 3, 0, true));
    g.setAttribute('aShade', new THREE.BufferAttribute(new Uint8Array(bin, part.ex, count * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, part.ind, part.indices), 1));
    g.scale(SIZE, SIZE, SIZE).translate(-CENTRE.x, -CENTRE.y, -CENTRE.z);
    const found = /^(upper|lower)-(right|left)-(.+)$/.exec(name), n = found ? ORDER.indexOf(found[3]) + 1 : 0;
    const j = /^(lower|mandible)/.test(name) ? 1 : 0;
    let mesh;
    if (n) {
      mesh = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.1 }));
      mesh.userData.code = 't' + QUAD[found[1] + '-' + found[2]] + n;
      teeth.push(mesh);
      // With the gums on, the root is not drawn: it would poke through their thin surface.
      g.computeBoundingBox();
      const { min, max } = g.boundingBox, keep = 0.6 * (max.y - min.y);
      const cut = { value: j ? max.y - keep : min.y + keep }, dir = { value: j ? -1 : 1 };
      // enamel: ivory at the neck, clearer and cooler towards the biting edge; the root is dull dentine
      const long = max.y - min.y, mark = (mesh.userData.mark = { value: new THREE.Vector4(0, 0, 0, 0) }), front = n < 4;
      surface(mesh.material, { uCut: cut, uDir: dir, uEdge: { value: j ? max.y : min.y }, uLong: { value: long }, uMark: mark }, `  if (uRoots < 0.5 && (vAt.y - uCut) * uDir > 0.0) discard;
  float up = (vAt.y - uEdge) * uDir / uLong, root = smoothstep(0.40, 0.47, up + (vnoise3(vAt / 1.6) - 0.5) * 0.03);
  float line = vnoise3(vAt * vec3(1.5, 0.22, 1.5)), fleck = vnoise3(vAt / 1.4);
  vec3 enamel = mix(vec3(0.80, 0.78, 0.73), vec3(0.74, 0.64, 0.47), smoothstep(0.12, 0.42, up)) * (0.95 + 0.07 * line);
  enamel = mix(enamel, vec3(0.62, 0.68, 0.74), (1.0 - smoothstep(0.0, 0.085, up)) * ${front ? '0.55' : '0.12'});
  diffuseColor.rgb = mix(enamel, vec3(0.66, 0.50, 0.30) * (0.85 + 0.25 * fleck), root);
  diffuseColor.rgb = mix(diffuseColor.rgb, uMark.rgb, uMark.a);
  diffuseColor.rgb *= mix(vec3(0.34, 0.20, 0.13), vec3(1.0), smoothstep(0.02, 0.60, open));`, '(line * 0.035 + fleck * 0.05 * root)', '  roughnessFactor = mix(roughnessFactor, 0.6, root);');
    } else if (/gum/.test(name)) { mesh = new THREE.Mesh(g, gum); gums.push(mesh); } else { mesh = new THREE.Mesh(g, bone); mesh.renderOrder = 2; bones.push(mesh); }
    jaws[j].add(mesh);
  }
  // the jaw joint, behind and above the back teeth
  const HINGE = new THREE.Vector3(0, 0.55, -1.05).multiplyScalar(SIZE).sub(CENTRE);

  let turnX = 0.04, turnY = -0.16, zoom = 1, open = 0.22, roots = false, state = {}, colourFor = null, onPick = null, armed = '';
  const host = document.createElement('div');
  host.style.cssText = 'position:relative;width:100%;height:440px;border-radius:24px;overflow:hidden;background:radial-gradient(110% 80% at 50% 45%,#44516e,#1a2133 60%,#0d1120);';
  const canvas = renderer.domElement;
  canvas.style.cssText = 'width:100%;height:100%;touch-action:none;display:block;';
  const pill = 'border:0;border-radius:99px;background:#fff;color:#0b1530;font:800 13px system-ui;box-shadow:0 10px 20px -10px rgba(0,0,0,.6);';
  const hint = document.createElement('button');
  hint.type = 'button';
  hint.style.cssText = pill + 'position:absolute;left:12px;right:12px;bottom:12px;padding:10px;display:none;line-height:1.5;';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.style.cssText = pill + 'position:absolute;right:12px;top:12px;padding:9px 14px;';
  const xray = document.createElement('button');
  xray.type = 'button';
  xray.style.cssText = pill + 'position:absolute;left:12px;top:12px;padding:9px 14px;';
  const credit = document.createElement('a');
  credit.href = '/models/teeth.LICENSE.txt'; credit.target = '_blank';
  credit.textContent = 'BodyParts3D, DBCLS · CC BY-SA 2.1 JP';
  credit.style.cssText = 'position:absolute;right:10px;bottom:6px;color:#9fb0d0;font:600 10px system-ui;text-decoration:none;';
  host.append(canvas, credit, hint, toggle, xray);

  const pose = () => {
    const a = open;
    // turn the lower jaw about the joint
    jaws[1].rotation.x = a;
    jaws[1].position.set(0, HINGE.y - (HINGE.y * Math.cos(a) - HINGE.z * Math.sin(a)), HINGE.z - (HINGE.y * Math.sin(a) + HINGE.z * Math.cos(a)));
    toggle.textContent = open > 0.08 ? 'Jag‘ni yopish' : 'Jag‘ni ochish';
    xray.textContent = roots ? 'Milkni ko‘rsatish' : 'Ildiz va suyak';
    for (const b of bones) b.visible = roots;
    showRoots.value = roots ? 1 : 0;
    gum.transparent = roots; gum.opacity = roots ? 0.14 : 1; gum.depthWrite = !roots; gum.needsUpdate = true;
  };
  const draw = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    camera.position.set(0, 0, (Math.max((roots ? 52 : 34) / half, (roots ? 44 : 31) / (half * camera.aspect)) + 36) / zoom);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    pose();
    model.rotation.set(turnX, turnY, 0);
    model.position.set(0, open * 7, 0);
    for (const m of teeth) {
      const code = m.userData.code, s = state[code], colour = code === armed ? '#2f7bff' : s ? colourFor(s.pain) : '';
      const k = new THREE.Color(colour || '#000000');
      m.userData.mark.value.set(k.r, k.g, k.b, colour ? 0.8 : 0);
    }
    renderer.render(scene, camera);
  };
  const choose = () => { const code = armed; armed = ''; hint.style.display = 'none'; draw(); if (code && onPick) onPick(code); };
  hint.addEventListener('click', (e) => { e.stopPropagation(); choose(); });
  xray.addEventListener('click', (e) => { e.stopPropagation(); roots = !roots; draw(); });
  toggle.addEventListener('click', (e) => { e.stopPropagation(); open = open > 0.08 ? 0 : 0.3; draw(); });

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic event */ } });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
    turnY = Math.max(-1.5, Math.min(1.5, turnY + dx * 0.008));
    turnX = Math.max(-0.9, Math.min(0.9, turnX + dy * 0.008));
    draw();
  });
  canvas.addEventListener('pointerup', (e) => {
    const tap = drag && drag.moved < 8;
    drag = null;
    if (!tap) return;
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const found = ray.intersectObjects(teeth, false)[0];
    if (!found) return;
    const code = found.object.userData.code;
    if (code === armed) { choose(); return; }
    armed = code;
    hint.textContent = TOOTH_NAMES[code] + ' — belgilash uchun yana bosing ›';
    hint.style.display = 'block';
    draw();
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('click', (e) => e.stopPropagation());
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom = Math.max(1, Math.min(2.4, zoom * (e.deltaY < 0 ? 1.12 : 0.89))); draw(); }, { passive: false });
  new ResizeObserver(draw).observe(host);
  return {
    host,
    update(opts) { state = opts.sel || {}; colourFor = opts.colour; onPick = opts.onPick; draw(); }
  };
}

export const toothName = (code) => TOOTH_NAMES[code];
/** Puts the jaws into `box`. The numbered buttons under it work even where 3D is not available. */
export function mountTeeth(box, opts) {
  if (!box) return;
  box.__opts = opts;
  const attach = () => { if (!box.isConnected) return; if (viewer.host.parentNode !== box) box.prepend(viewer.host); viewer.update(box.__opts); };
  if (viewer) { attach(); return; }
  loading = loading || build().then((v) => { viewer = v; }).catch((e) => { loading = null; console.warn('3D teeth unavailable', e); });
  loading.then(() => { if (viewer) attach(); });
}
