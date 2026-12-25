// Rotatable 3D muscle-and-skeleton body. One viewer is shared by every body map on screen;
// the flat SVG map stays underneath as the fallback for phones without WebGL.
// Model: Z-Anatomy, prepared by hpfrei (CC BY-SA 4.0) — see /models/body.LICENSE.txt
import { prefs } from './prefs.js';
import { BACK_MAP, SEGMENT_NAMES, SEGMENT_PATHS, painColor } from '/shared/clinical.js';

import { muscleAt } from '/shared/muscles.js';

const KEYS = Object.keys(SEGMENT_PATHS);
const N = KEYS.length;
const CREDIT = '3D model: Z-Anatomy, hpfrei · CC BY-SA 4.0';
// Shown around the organs, but not something to tap: windpipe, the airways inside each lung, and the great vessels.
const SCENERY = { airway: '', vessels: '', airR: 'lungR', airL: 'lungL' };
const WAVE = { smallInt: [0.0024, 0.011, 3], colon: [0.002, 0.02, 1.6], stomach: [0.0022, 0.03, 2.2] }; // height, spacing (model metres), speed
const PUSHED = ['liver', 'gallbladder', 'spleen', 'kidneyR', 'kidneyL', 'pancreas'];
let viewer = null, loading = null;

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

// One download per file, shared by the early fetch and the view that needs it; a failed one may be tried again.
const files = new Map();
const grab = (url, as) => files.get(url) || files.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return r[as](); }).catch((e) => { files.delete(url); throw e; })).get(url);

async function build() {
  const lite = !!prefs.get('lite'); // cheaper shading, fewer pixels, organs keep still until asked
  const THREE = await import('/vendor/three/three.module.min.js');
  const [list, bin] = await Promise.all([fetch('/models/body.json').then((r) => r.json()), fetch('/models/body.bin').then((r) => r.arrayBuffer())]);
  const renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  // clear-coated surfaces cost twice; the light mode uses the plain one and drops the settings it lacks
  const Glossy = lite ? class extends THREE.MeshStandardMaterial { constructor({ clearcoat, clearcoatRoughness, ...rest }) { super(rest); } } : THREE.MeshPhysicalMaterial;
  const H = list.H;
  const pivot = new THREE.Group();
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
  scene.environment = pmrem.fromScene(studio, 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();
  scene.add(pivot, new THREE.HemisphereLight(0xffffff, 0x5a4a48, 0.85));
  for (const [x, c] of [[-2, 0x9ec4ff], [2, 0xffd9c0]]) { const rim = new THREE.DirectionalLight(c, 1.3); rim.position.set(x, 0.8, -2); scene.add(rim); }
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(1.4, 1.6, 2.4);
  sun.intensity = 1.9;
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(28, 1, H / 50, H * 20);

  // Pain colours are painted in the shader: every vertex knows its segment, front or back.
  const tint = Array.from({ length: N * 2 }, () => new THREE.Vector4(0, 0, 0, 0));
  // The body comes prepared (all muscles and bones that can be seen, in one mesh). Every vertex carries: the light that
  // reaches it, whether it is belly or tendon, how far along the muscle it is, and its place across the fibres in mm.
  const shape = (g) => {
    const geo = new THREE.BufferGeometry(), n = g.vertices, pos = Float32Array.from(new Int16Array(bin, g.pos, n * 3), (q) => (q / list.unit) * H), ex = new Uint8Array(bin, g.ex, n * 4);
    const nor = new THREE.InterleavedBuffer(new Int8Array(bin, g.nor, n * 4), 4);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.InterleavedBufferAttribute(nor, 3, 0, true));
    geo.setAttribute('aTone', new THREE.InterleavedBufferAttribute(nor, 1, 3, true));
    geo.setAttribute('aFib', new THREE.BufferAttribute(new Int16Array(bin, g.uv, n * 2), 2));
    geo.setAttribute('aEx', new THREE.BufferAttribute(ex, 4));
    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(bin, g.ind, g.indices), 1));
    // which segment each vertex is in, and on which side (front or back) of the middle of that segment
    const key = new Uint8Array(n), lo = new Array(N).fill(Infinity), hi = new Array(N).fill(-Infinity), region = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const k = (key[i] = KEYS.indexOf(regionAt((H / 2 - pos[i * 3 + 1]) / H, pos[i * 3] / H, (ex[i * 4 + 3] & 2) > 0))), z = pos[i * 3 + 2];
      if (z < lo[k]) lo[k] = z;
      if (z > hi[k]) hi[k] = z;
    }
    for (let i = 0; i < n; i++) region[i] = key[i] + (pos[i * 3 + 2] < (lo[key[i]] + hi[key[i]]) / 2 ? N : 0);
    geo.setAttribute('aRegion', new THREE.BufferAttribute(region, 1));
    return geo;
  };
  const NOISE = `
float hash2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float hash3(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vnoise3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(0, 1); return mix(mix(mix(hash3(i), hash3(i + e.yxx), f.x), mix(hash3(i + e.xyx), hash3(i + e.yyx), f.x), f.y), mix(mix(hash3(i + e.xxy), hash3(i + e.yxy), f.x), mix(hash3(i + e.xyy), hash3(i + e.yyy), f.x), f.y), f.z); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y); }
// lights a surface as if it had this height (in model metres)
vec3 relief(vec3 N, vec3 P, float h) { vec3 sx = dFdx(P), sy = dFdy(P); vec3 r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1); return normalize(abs(det) * N - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)); }
`;
  const flesh = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42, side: THREE.DoubleSide });
  flesh.onBeforeCompile = (sh) => {
    sh.uniforms.uTint = { value: tint };
    sh.vertexShader = 'uniform vec4 uTint[' + N * 2 + '];\nattribute float aRegion;\nattribute float aTone;\nattribute vec2 aFib;\nattribute vec4 aEx;\nvarying vec4 vTint;\nvarying vec2 vFib;\nvarying vec4 vEx;\nvarying float vTone;\nvarying float vEye;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vTint = uTint[int(aRegion + 0.5)];\n  vFib = aFib / 60.0;\n  vEx = vec4(aEx.x / 255.0, aEx.y / 127.5, aEx.z / 255.0, mod(aEx.w, 2.0));\n  vTone = aTone;\n  vEye = step(3.5, aEx.w);');
    sh.fragmentShader = 'varying vec4 vTint;\nvarying vec2 vFib;\nvarying vec4 vEx;\nvarying float vTone;\nvarying float vEye;\n' + NOISE + sh.fragmentShader
      .replace('#include <color_fragment>', lite ? `#include <color_fragment>
  if (vEx.y > 1.5) discard;
  vec3 flat_ = mix(mix(vec3(0.46, 0.07, 0.055), vec3(0.73, 0.65, 0.55), smoothstep(0.34, 0.66, min(vEx.y, 1.0))), vec3(0.74, 0.64, 0.48), vEx.w);
  diffuseColor.rgb = mix(mix(flat_, vec3(0.05, 0.13, 0.22), vEye), vTint.rgb, vTint.a * 0.9);
  diffuseColor.rgb *= mix(vec3(0.16, 0.055, 0.05), vec3(1.0), max(smoothstep(0.0, 0.92, vEx.x), vEye * 0.8));` : `#include <color_fragment>
  if (vEx.y > 1.5) discard; // the sheet over the straight belly muscles is cut away
  vec2 q = vFib + vTone * 91.0 + 0.5 * sin(vEx.z * 21.0 + vFib.yx * 0.12);
  float px = max(length(fwidth(vFib)), 1e-4);
  float wide = vnoise(q * vec2(0.22, 0.16)), mid = vnoise(q * vec2(0.62, 0.45)), fine = vnoise(q * vec2(1.9, 1.3));
  float fMid = 1.0 - smoothstep(0.8, 2.6, px * 0.62), fFine = 1.0 - smoothstep(0.35, 0.9, px * 1.9);
  mid = mix(0.5, mid, fMid); fine = mix(0.5, fine, fFine);
  float strand = 0.5 + ((wide - 0.5) * 0.42 + (mid - 0.5) * 0.52 + (fine - 0.5) * 0.3) * mix(1.5, 1.0, fFine);
  float ten = smoothstep(0.34, 0.66, min(vEx.y, 1.0) + (strand - 0.5) * 0.8 * step(0.02, vEx.y));
  vec3 belly = mix(vec3(0.30, 0.030, 0.026), vec3(0.62, 0.115, 0.085), smoothstep(0.24, 0.74, strand)) * (0.76 + 0.24 * vTone);
  belly = mix(belly, vec3(0.74, 0.36, 0.29), smoothstep(0.66, 0.86, mid) * 0.22 * fMid);
  vec3 sinew = mix(vec3(0.60, 0.50, 0.40), vec3(0.86, 0.79, 0.69), smoothstep(0.2, 0.75, strand));
  vec3 bony = vec3(0.74, 0.64, 0.48) * (0.93 + 0.1 * wide);
  vec3 iris = mix(vec3(0.05, 0.13, 0.22), vec3(0.16, 0.30, 0.42), vnoise(vec2(vFib.x * 1.5, 1.0)));
  vec3 eye = mix(mix(vec3(0.004), iris, smoothstep(1.9, 2.2, vFib.x)), vec3(0.80, 0.76, 0.72), smoothstep(5.3, 5.9, vFib.x));
  diffuseColor.rgb = mix(mix(mix(belly, sinew, ten), bony, vEx.w), eye, vEye);
  diffuseColor.rgb = mix(diffuseColor.rgb, vTint.rgb, vTint.a * 0.9);
  float open = max(smoothstep(0.0, 0.92, vEx.x), vEye * 0.8);
  diffuseColor.rgb *= mix(vec3(0.16, 0.055, 0.05), vec3(1.0), open);`);
    if (!lite) sh.fragmentShader = sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(mix(0.40, 0.34, ten), 0.55, vEx.w) + (0.5 - fine) * 0.14 + (1.0 - open) * 0.3;\n  roughnessFactor = mix(roughnessFactor, 0.06, vEye);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = relief(normal, -vViewPosition, (mid * 0.00055 * fMid + fine * 0.00022 * fFine) * (1.0 - vEx.w));')
      .replace('#include <opaque_fragment>', '  outgoingLight = mix(outgoingLight, diffuseColor.rgb * 0.5, (1.0 - open) * 0.55);\n  outgoingLight += vec3(0.30, 0.055, 0.04) * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0) * open * (1.0 - vEx.w) * (1.0 - vTint.a);\n#include <opaque_fragment>');
  };
  const figure = new THREE.Mesh(shape(list.groups.skin), flesh);
  // Depth goes first, so that the costly shading runs only for what is really seen and not for the muscles underneath.
  const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  depthOnly.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute vec4 aEx;\nvarying float vCut;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vCut = aEx.y / 127.5;');
    sh.fragmentShader = 'varying float vCut;\n' + sh.fragmentShader.replace('#include <color_fragment>', '  if (vCut > 1.5) discard;');
  };
  const under = new THREE.Mesh(figure.geometry, depthOnly);
  under.renderOrder = -1;
  figure.add(under);
  // Around the organs the skeleton stands alone, as a faint outline.
  const ghost = new THREE.MeshStandardMaterial({ color: '#e8dcc4', roughness: 0.6, transparent: true, opacity: 0.17, depthWrite: false });
  const skeleton = new THREE.Mesh(shape(list.groups.skeleton), ghost);
  skeleton.visible = false;
  pivot.add(figure, skeleton);

  // Travelling waves along the gut and stomach wall (peristalsis).
  const clock = { value: 0 }, lone = { value: 0 }; // lone: 1 while one organ is shown by itself, out of its neighbours' shade
  const ripple = (material, height, spacing, speed) => {
    material.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = clock;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n  transformed += normalize(normal) * ' + height.toFixed(5) + ' * sin((position.x + position.y) / ' + spacing.toFixed(5) + ' - uTime * ' + speed.toFixed(2) + ');');
    };
    material.customProgramCacheKey = () => 'wave' + height + spacing + speed;
  };
  // Organ tissue: soft blotches, branching vessels, fine grain in relief and a moist edge light.
  // vessels: colour, strength, spacing (mm). grain: size (mm) and depth (mm) of the surface texture.
  const TISSUE = {
    heart: { fat: '0.72, 0.50, 0.30', grain: [2.6, 0.10] },
    lungR: { mottle: 0.5, grain: [5, 0.12] }, lungL: { mottle: 0.5, grain: [5, 0.12] },
    brain: { vessel: ['0.52, 0.08, 0.09', 0.34, 22], grain: [3, 0.06] }, stomach: { vessel: ['0.62, 0.12, 0.09', 0.2, 34], grain: [4, 0.10] },
    liver: { grain: [2.4, 0.09] }, spleen: { grain: [2.4, 0.08] }, pancreas: { grain: [4, 0.45] },
    kidneyR: { grain: [2.4, 0.06] }, kidneyL: { grain: [2.4, 0.06] },
    bladder: { vessel: ['0.62, 0.18, 0.12', 0.28, 22], grain: [4, 0.08] }, eyes: { vessel: ['0.75, 0.16, 0.12', 0.22, 7], grain: [2, 0] },
    smallInt: { vessel: ['0.66, 0.16, 0.12', 0.2, 16], grain: [3, 0.08] }, colon: { vessel: ['0.55, 0.14, 0.10', 0.2, 22], grain: [4, 0.10] },
  };
  const tissue = (material, code) => {
    material.userData.mark = { value: new THREE.Vector4(0, 0, 0, 0) }; // pain colour laid over the organ
    const before = material.onBeforeCompile, key = material.customProgramCacheKey(), look = TISSUE[code] || { grain: [3, 0.08] };
    const f = (v) => v.toFixed(5), mm = 1750 / H, line = (size, width) => {
      const at = 'mmP / ' + f(size) + ' + (bl - 0.5) * 1.6';
      return '1.0 - smoothstep(' + f(width * 0.35) + ', ' + f(width) + ' + fwidth(mmP.x + mmP.y) / ' + f(size) + ', abs(vnoise3(' + at + ') - 0.5))';
    };
    material.onBeforeCompile = (sh, r) => {
      if (!lite) before.call(material, sh, r); // the travelling waves of the gut
      if (lite) {
        sh.uniforms.uLone = lone;
        sh.uniforms.uMark = material.userData.mark;
        sh.vertexShader = 'attribute vec2 aAo;\nattribute vec4 aHue;\nvarying vec2 vAo;\nvarying vec4 vHue;\n' + sh.vertexShader.replace('#include <project_vertex>', '  vAo = aAo;\n  vHue = vec4(aHue.rgb * aHue.rgb, aHue.a);\n#include <project_vertex>');
        sh.fragmentShader = 'uniform float uLone;\nuniform vec4 uMark;\nvarying vec2 vAo;\nvarying vec4 vHue;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  float open = smoothstep(0.0, 0.7, mix(vAo.x, vAo.y, uLone));\n  diffuseColor.rgb *= vHue.rgb * mix(vec3(0.24, 0.10, 0.09), vec3(1.0), open);\n  diffuseColor.rgb = mix(diffuseColor.rgb, uMark.rgb * (0.4 + 0.6 * open), uMark.a);');
        return;
      }
      sh.uniforms.uLone = lone;
      sh.uniforms.uMark = material.userData.mark;
      sh.vertexShader = 'attribute vec2 aAo;\nattribute vec4 aHue;\nvarying vec2 vAo;\nvarying vec4 vHue;\nvarying vec3 vTis;\n' + sh.vertexShader.replace('#include <project_vertex>', '  vAo = aAo;\n  vHue = vec4(aHue.rgb * aHue.rgb, aHue.a);\n  vTis = position;\n#include <project_vertex>');
      let paint = '#include <color_fragment>\n  vec3 mmP = vTis * ' + f(mm) + ' + 200.0;\n  float bl = vnoise3(mmP / 15.0), gr = vnoise3(mmP / ' + f(look.grain[0]) + ');\n  gr = mix(gr, 0.5, smoothstep(0.35, 0.9, length(fwidth(mmP)) / ' + f(look.grain[0]) + '));\n  diffuseColor.rgb *= vHue.rgb * (0.82 + 0.28 * bl + 0.12 * gr);';
      if (look.mottle) paint += '\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.50, 0.24, 0.26), smoothstep(0.42, 0.75, vnoise3(mmP / 7.0) * 0.6 + bl * 0.4) * ' + f(look.mottle) + ');';
      if (look.fat) paint += '\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(' + look.fat + '), smoothstep(0.52, 1.0, vnoise3(mmP / 24.0 + 7.0) + (vnoise3(mmP / 6.0) - 0.5) * 0.35) * 0.22 * vHue.a);';
      if (look.vessel) { const [colour, much, size] = look.vessel; paint += '\n  float ves = max(' + line(size, 0.045) + ', 0.35 * (' + line(size * 0.42, 0.05) + '));\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(' + colour + '), ves * vHue.a * ' + f(much) + ');'; }
      paint += '\n  float open = smoothstep(0.0, 0.7, mix(vAo.x, vAo.y, uLone));\n  diffuseColor.rgb *= mix(vec3(0.24, 0.10, 0.09), vec3(1.0), open);\n  diffuseColor.rgb = mix(diffuseColor.rgb, uMark.rgb * (0.4 + 0.6 * open), uMark.a);';
      sh.fragmentShader = 'uniform float uLone;\nuniform vec4 uMark;\nvarying vec2 vAo;\nvarying vec4 vHue;\nvarying vec3 vTis;\n' + NOISE + sh.fragmentShader
        .replace('#include <color_fragment>', paint)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor += (0.5 - gr) * 0.2 + (1.0 - open) * 0.25;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  normal = relief(normal, -vViewPosition, gr * ' + f(look.grain[1] / mm) + (look.vessel ? ' + ves * ' + f(0.12 / mm) : '') + ');')
        .replace('#include <opaque_fragment>', '  outgoingLight += diffuseColor.rgb * vec3(1.0, 0.55, 0.5) * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5) * 0.55 * open;\n#include <opaque_fragment>');
    };
    material.customProgramCacheKey = () => 'tissue' + key + code;
  };
  let paused = lite; // the movement is the point of this view; on a slow phone it waits for the play button
  const bump = (x, at, width) => Math.exp(-(((x - at) / width) ** 2));
  const animate = (t) => {
    clock.value = t;
    const beat = (t * 1.2) % 1; // 72 beats a minute: the atria, then the stronger ventricle stroke
    const pulse = 0.035 * bump(beat, 0.12, 0.06) + 0.07 * bump(beat, 0.34, 0.08);
    const breath = (1 - Math.cos((t * 2 * Math.PI) / 4)) / 2; // 15 breaths a minute
    for (const mesh of organs.children) {
      const { code, home } = mesh.userData;
      if (code === 'heart') mesh.scale.setScalar(1 - pulse);
      else if (code.startsWith('lung') || code === 'airR' || code === 'airL') mesh.scale.set(1 + 0.06 * breath, 1 + 0.05 * breath, 1 + 0.08 * breath);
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

  // Both rows of teeth sit around the tongue; a tap on them opens the jaws to mark a single tooth.
  const addTeeth = () => Promise.all([grab('/models/teeth.json', 'json'), grab('/models/teeth.bin', 'arrayBuffer')]).then(([list, bin]) => {
    const k = H * 0.0213, enamel = new Glossy({ color: '#efe9dc', roughness: 0.24, clearcoat: 0.8 }), gum = new Glossy({ color: '#c4656a', roughness: 0.36, clearcoat: 0.6, side: THREE.DoubleSide });
    for (const m of [enamel, gum]) m.userData.mark = { value: new THREE.Vector4() };
    for (const p of list.parts) {
      const tooth = /^(upper|lower)-(right|left)-/.test(p.name);
      if (!tooth && !p.name.endsWith('-gum')) continue;
      const g = new THREE.BufferGeometry(), n = p.vertices;
      g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(bin, p.pos, n * 3), (v) => v * list.scale * k), 3));
      g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(bin, p.nor, n * 4), 4), 3, 0, true));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, p.ind, p.indices), 1));
      const mesh = new THREE.Mesh(g, tooth ? enamel : gum);
      mesh.position.set(0, H * 0.392 + 0.54 * k, H * 0.05 - 1.161 * k);
      mesh.userData.code = 'mouth';
      mesh.userData.home = mesh.position.clone();
      organs.add(mesh);
    }
  });

  // Internal organs are a second, smaller file, fetched the first time they are asked for.
  const organs = new THREE.Group();
  organs.visible = false;
  pivot.add(organs);
  let organsLoading = null;
  const loadOrgans = () => (organsLoading = organsLoading || Promise.all([
    grab('/models/organs.json', 'json'), grab('/models/organs.bin', 'arrayBuffer')]).then(([list, bin]) => {
    const palette = list.palette.map((q) => { const [hex, plain] = q.split('|'), k = new THREE.Color(hex); return [k.r, k.g, k.b].map((v) => Math.round(Math.sqrt(v) * 255)).concat(plain === '1' ? 0 : 255); });
    for (const p of list.parts) {
      const n = p.vertices, g = new THREE.BufferGeometry(), raw = new Uint8Array(bin, p.ex, n * 4), shade = new Uint8Array(n * 2), hue = new Uint8Array(n * 4);
      for (let i = 0; i < n; i++) { shade[i * 2] = raw[i * 4]; shade[i * 2 + 1] = raw[i * 4 + 1]; hue.set(palette[raw[i * 4 + 2]], i * 4); }
      g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(bin, p.pos, n * 3), (q) => (q / list.unit) * H), 3));
      g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(bin, p.nor, n * 4), 4), 3, 0, true));
      g.setAttribute('aAo', new THREE.BufferAttribute(shade, 2, true));
      g.setAttribute('aHue', new THREE.BufferAttribute(hue, 4, true));
      g.setIndex(new THREE.BufferAttribute(p.wide ? new Uint32Array(bin, p.ind, p.indices) : new Uint16Array(bin, p.ind, p.indices), 1));
      const lung = p.code.startsWith('lung');
      // Centre each organ on itself, so that beating and breathing grow and shrink it in place (airways move with their lung).
      const mate = SCENERY[p.code] && organs.children.find((m) => m.userData.code === SCENERY[p.code]);
      g.computeBoundingBox();
      const home = mate ? mate.userData.home.clone() : g.boundingBox.getCenter(new THREE.Vector3());
      g.translate(-home.x, -home.y, -home.z);
      const material = new Glossy({ color: '#ffffff', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, side: lung ? THREE.FrontSide : THREE.DoubleSide, transparent: lung, opacity: lung ? 0.5 : 1, depthWrite: !lung });
      if (WAVE[p.code]) ripple(material, ...WAVE[p.code]);
      tissue(material, p.code);
      const mesh = new THREE.Mesh(g, material);
      mesh.position.copy(home);
      mesh.userData.code = p.code;
      mesh.userData.home = home;
      organs.add(mesh);
    }
    // the organs are shown at once; the teeth join when their own file has arrived
    addTeeth().then(() => { paintAll(); draw(); }).catch((e) => console.warn('3D teeth unavailable', e));
  }).catch((e) => { organsLoading = null; console.warn('3D organs unavailable', e); }));
  // Fetch the organ files quietly once the body is up, so that opening them does not have to wait.
  if (!lite && !(navigator.connection && navigator.connection.saveData)) {
    setTimeout(() => ['organs', 'teeth'].forEach((n) => { grab('/models/' + n + '.json', 'json').catch(() => {}); grab('/models/' + n + '.bin', 'arrayBuffer').catch(() => {}); }), 1500);
  }
  const showOrgans = (on) => {
    organs.visible = on;
    figure.visible = !on;
    skeleton.visible = on;
  };
  // The exact tapped points: a white-rimmed dot sitting on the muscle.
  const marks = new THREE.Group();
  pivot.add(marks);
  const dot = new THREE.SphereGeometry(H * 0.0062, 20, 14), ring = new THREE.RingGeometry(H * 0.009, H * 0.0125, 32);
  const paintMarks = (sel) => {
    for (const m of marks.children) m.material.dispose();
    marks.clear();
    if (organs.visible) return;
    for (const [code, s] of Object.entries(sel)) {
      const spot = code === armed ? armedSpot || s.spot : s.spot;
      if (!spot) continue;
      const [h, x, z, back] = spot, at3 = new THREE.Vector3(x * H, H / 2 - h * H, z * H);
      const core = new THREE.Mesh(dot, new THREE.MeshBasicMaterial({ color: colourOf(code, s), toneMapped: false }));
      core.position.copy(at3);
      const rim = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, toneMapped: false }));
      rim.position.copy(at3).setZ(at3.z + (back ? -1 : 1) * H * 0.004);
      marks.add(core, rim);
    }
  };
  // First tap only marks a place (blue) and names it; the second tap on it opens its details.
  let armed = '', armedSpot = null;
  const ARMED = '#2f5bea';
  const colourOf = (code, s) => (code === armed ? ARMED : painColor(s.pain));
  const paintAll = () => {
    const sel = armed ? { ...state.sel, [armed]: state.sel[armed] || {} } : state.sel;
    paintOrgans(sel);
    paintMarks(sel);
    tint.forEach((t) => t.set(0, 0, 0, 0));
    for (const [code, s] of Object.entries(sel)) {
      const colour = new THREE.Color(colourOf(code, s));
      const much = (code === armed ? armedSpot || s.spot : s.spot) ? 0.34 : 0.85;
      KEYS.forEach((key, i) => {
        if (key === code) tint[i].set(colour.r, colour.g, colour.b, much);
        if (backCode(key) === code) tint[i + N].set(colour.r, colour.g, colour.b, much);
      });
    }
  };
  const paintOrgans = (sel) => organs.children.forEach((mesh) => {
    const { code } = mesh.userData, s = code === focus || code in SCENERY ? null : sel[code]; // the organ on show keeps its own colour
    const k = new THREE.Color(s ? colourOf(code, s) : '#000000');
    mesh.material.userData.mark.value.set(k.r, k.g, k.b, s ? 0.72 : 0);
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
  credit.style.cssText = 'position:absolute;right:14px;bottom:6px;max-width:75%;text-align:right;font:500 9.5px system-ui;color:#8b93a7;text-decoration:none;';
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
  const pauseButton = tool(lite ? '▶' : '❚❚', lite ? 'Harakatni davom ettirish' : 'Harakatni to‘xtatish', (btn) => {
    paused = !paused;
    btn.textContent = paused ? '▶' : '❚❚';
    btn.title = paused ? 'Harakatni davom ettirish' : 'Harakatni to‘xtatish';
    btn.setAttribute('aria-label', btn.title);
    run();
  });
  pauseButton.style.fontSize = '12px';
  pauseButton.hidden = true;
  host.append(tools);

  const at = new THREE.Vector3();
  const sumOf = (list) => {
  const sum = KEYS.map(() => [0, 0, 0, 0]);
  for (const mesh of list) {
    const pos = mesh.geometry.attributes.position, region = mesh.geometry.attributes.aRegion;
    if (!region) continue;
    for (let i = 0; i < pos.count; i += 3) {
      at.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      const s = sum[region.getX(i) % N];
      s[0] += at.x; s[1] += at.y; s[2] += at.z; s[3]++;
    }
  }
  return sum;
  };
  const figureSum = sumOf([figure]), boneSum = sumOf([skeleton]);
  const NEAR = { heart: 'chestL', brain: 'head', eyes: 'head', mouth: 'head', thyroid: 'throat', lungR: 'chestR', lungL: 'chestL', liver: 'epi', stomach: 'epi', spleen: 'abdL', pancreas: 'epi', earR: 'head', earL: 'head' };
  const project = (code) => {
    const key = KEYS.indexOf(code) >= 0 ? KEYS.indexOf(code) : KEYS.findIndex((k) => backCode(k) === code);
    const sum = organs.visible ? boneSum : figureSum;
    const i = key >= 0 && sum[key][3] ? key : KEYS.indexOf(NEAR[code] || 'pelvis');
    const [x, y, z, n] = sum[i];
    if (!n) return null;
    const p = new THREE.Vector3(x / n, y / n, z / n).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).project(camera);
    return { x: ((p.x + 1) / 2) * host.clientWidth, y: ((1 - p.y) / 2) * host.clientHeight };
  };
  let afterDraw = null, focus = '';
  let yaw = 0, side = 0, moving = false, zoom = 1, lift = 0, view = null, onPick = null, queued = false;
  const organsMove = () => organs.visible && !paused;
  let drawnAt = 0, streak = 0, pace = 20, motionPixels = 1e6, settling = false, rest = 0;
  const draw = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      // While it moves, resolution gives way to smoothness (more so on a slow phone); once still, it is drawn sharp.
      const now = performance.now(), gap = now - drawnAt;
      drawnAt = now;
      const inMotion = (gap < 250 || organsMove()) && !settling;
      settling = false;
      streak = inMotion ? streak + 1 : 0;
      pace = streak < 2 || gap > 400 ? 20 : pace * 0.8 + gap * 0.2; // a long gap is the browser resting the page, not a slow phone
      if (streak > 8 && pace > 40 && motionPixels > 3.5e5) { motionPixels *= 0.75; streak = 2; }
      clearTimeout(rest);
      if (inMotion && !organsMove()) rest = setTimeout(() => { settling = true; draw(); }, 260);
      const ratio = lite ? Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt((inMotion ? 3.5e5 : 8e5) / (w * h)))
        : Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 3, Math.sqrt((inMotion ? motionPixels : 1.7e6) / (w * h)));
      const s = renderer.getSize(new THREE.Vector2());
      if (Math.abs(renderer.getPixelRatio() - ratio) > 0.01) renderer.setPixelRatio(ratio);
      if (s.x !== w || s.y !== h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      pivot.rotation.y = yaw;
      // Zoom is optical: the camera stays outside the body, so nothing gets cut away up close.
      const dist = (H * 1.08) / (2 * Math.tan((camera.fov * Math.PI) / 360));
      if (camera.zoom !== zoom) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
      // One organ on its own: it is brought to the middle and enlarged.
      const one = focus && organs.children.find((m) => m.userData.code === focus);
      lone.value = one ? 1 : 0;
      // A lung on its own is more solid, but its airways still show through.
      for (const m of organs.children) if (m.userData.code.startsWith('lung') && m.material.depthWrite !== (m === one)) Object.assign(m.material, { opacity: m === one ? 0.66 : 0.5, depthWrite: m === one });
      organs.children.forEach((m) => { m.visible = !one || m === one || SCENERY[m.userData.code] === focus; });
      let cx = side, cy = lift;
      if (one) {
        const c = one.position.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
        one.geometry.computeBoundingSphere();
        cx = c.x; cy = c.y;
        const want = (H * 0.27) / Math.max(one.geometry.boundingSphere.radius, H * 0.01);
        camera.zoom = Math.min(9, want) * (zoom / 1.9); camera.updateProjectionMatrix();
      }
      pivot.children.forEach((c) => { if (c !== organs) c.visible = !one && (c === figure || c === marks ? !organs.visible : organs.visible); });
      camera.position.set(cx, cy, dist);
      camera.lookAt(cx, cy, 0);
      renderer.render(scene, camera);
      if (afterDraw) afterDraw(project);
    });
  };

  const hint = document.createElement('button');
  hint.type = 'button';
  hint.className = 'body3d-hint';
  hint.hidden = true;
  host.append(hint);
  const disarm = () => { armed = ''; armedSpot = null; focus = ''; hint.hidden = true; };
  const open = () => { const code = armed, spot = armedSpot; disarm(); paintAll(); draw(); if (code && onPick) onPick(code, spot); };
  hint.addEventListener('click', (e) => { e.stopPropagation(); open(); });
  const choose = (code, spot = null) => {
    if (code === 'mouth' && organs.visible) { disarm(); paintAll(); draw(); if (onPick) onPick(code); return; } // straight to the teeth
    // a second tap on the same spot opens it; a tap elsewhere only moves the point
    if (code === armed && (!spot || !armedSpot || Math.hypot(spot[0] - armedSpot[0], spot[1] - armedSpot[1]) < 0.025)) { open(); return; }
    armed = code;
    armedSpot = spot;
    focus = organs.visible ? code : '';
    const name = document.createElement('b'), more = document.createElement('span');
    name.textContent = muscleAt(code, spot) || SEGMENT_NAMES[code] || code;
    more.textContent = (spot ? SEGMENT_NAMES[code] + ' · ' : '') + 'Belgilari uchun yana bosing ›';
    hint.replaceChildren(name, more);
    hint.hidden = false;
    hint.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); // never left under the bottom menu
    paintAll();
    draw();
  };

  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    if (organs.visible) {
      const found = ray.intersectObjects(organs.children.filter((m) => !(m.userData.code in SCENERY)), false)[0];
      if (found) choose(found.object.userData.code);
      return;
    }
    const hit = ray.intersectObject(figure, false)[0];
    if (!hit) return;
    const region = hit.object.geometry.attributes.aRegion.getX(hit.face.a);
    const key = KEYS[region % N];
    // The side the person is looking at decides front or back; seen edge-on, the tapped point does.
    const facing = Math.cos(yaw);
    const back = Math.abs(facing) > 0.35 ? facing < 0 : region >= N;
    const p = pivot.worldToLocal(hit.point.clone()), n3 = (v) => Math.round(v * 1000) / 1000;
    choose(back ? backCode(key) : key, [n3((H / 2 - p.y) / H), n3(p.x / H), n3(p.z / H), back ? 1 : 0]);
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
  tool('↺', 'Asl holat', () => { disarm(); paintAll(); yaw = view === 'back' ? Math.PI : 0; zoom = view === 'organs' ? 1.9 : 1; side = 0; lift = view === 'organs' ? H * 0.19 : 0; });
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
  let spinning = 0;
  // Small preview on the home screen: the body keeps turning while it stays on the page.
  const spin = () => { if (spinning) return; let last = 0; const step = (now) => { if (!host.isConnected || !host.parentNode.matches('.mini3d')) { spinning = 0; return; } if (!document.hidden) { yaw = Math.sin(now / 1400) * 0.55; draw(); } last = now; spinning = requestAnimationFrame(step); }; spinning = requestAnimationFrame(step); };
  return {
    host,
    update(opts) {
      onPick = opts.onPick || null;
      afterDraw = opts.onDraw || null;
      // Old/Orqa buttons turn the body; re-rendering with the same view keeps the user's own angle.
      if (opts.view !== view) {
        disarm();
        view = opts.view; yaw = view === 'back' ? Math.PI : 0;
        const inside = view === 'organs';
        showOrgans(inside);
        pauseButton.hidden = !inside;
        zoom = inside ? 1.9 : 1; lift = inside ? H * 0.19 : 0; side = 0;
        credit.textContent = inside ? CREDIT + ' · BodyParts3D, DBCLS · HuBMAP · CC BY 4.0' : CREDIT;
        credit.href = inside ? '/models/organs.LICENSE.txt' : '/models/body.LICENSE.txt';
      }
      if (view === 'organs') loadOrgans().then(() => { paintAll(); draw(); run(); });
      state.sel = opts.sel || {};
      paintAll();
      draw();
      if (opts.spin && !lite) spin(); // on a slow phone the preview keeps still
    }
  };
}

/** Puts the 3D body into `box`, hiding the flat SVG already there. Does nothing if the phone cannot show 3D. */
export function mount3d(box, opts) {
  if (!box) return;
  // Only the 3D body is ever shown: the flat drawing under it stays hidden.
  const hideFlat = () => box.querySelectorAll(':scope > svg, :scope > .body-stage, :scope > .body-svg').forEach((n) => { n.style.display = 'none'; });
  hideFlat();
  box.__opts = opts;
  const attach = () => {
    if (!box.isConnected) return;
    hideFlat();
    box.querySelector(':scope > .body3d-wait')?.remove();
    if (viewer.host.parentNode !== box) box.prepend(viewer.host);
    viewer.update(box.__opts);
  };
  if (viewer) { attach(); return; }
  let wait = box.querySelector(':scope > .body3d-wait');
  if (!wait) {
    wait = document.createElement('div');
    wait.className = 'body3d-wait';
    wait.style.cssText = 'display:flex;flex:1 1 100%;width:100%;min-height:' + (opts.spin ? 120 : 360) + 'px;align-items:center;justify-content:center;text-align:center;padding:16px;border-radius:22px;background:#1b2440;color:#dbe3f5;font:700 14px system-ui';
    box.append(wait);
  }
  // A failed load is tried again by itself; the next visit to the screen starts afresh.
  const load = (tries) => {
    wait.textContent = '3D yuklanmoqda…';
    box.setAttribute('aria-busy', 'true');
    loading = loading || build().then((v) => { viewer = v; }).catch((e) => { loading = null; console.warn('3D body unavailable', e); });
    loading.then(() => {
      if (viewer) { box.removeAttribute('aria-busy'); attach(); return; }
      if (tries > 1 && box.isConnected) { setTimeout(() => load(tries - 1), 2000); return; }
      box.removeAttribute('aria-busy');
      wait.textContent = '3D ko‘rinish ochilmadi. Sahifani qayta oching.';
    });
  };
  load(3);
}
