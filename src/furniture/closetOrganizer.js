// Folded-clothes organizer at the right end of the bedroom closet: one slot, four Amazon options (ORGANIZERS), click to cycle.
// Each option is filled with stacks of folded clothes so capacity can be compared by eye; userData.capacity is a rough count
// of folded T-shirts (one ~10-11" wide stack per 11" of width, 1.1" per shirt, 85% of the clear height).
// Origin = back corner against the right side wall (FURNITURE.closetOrganizer.pos); options extend toward -X and +Z.
// API (info card): userData.options, userData.index, userData.capacity, onClick = next option. ?organizer=1..4 picks the start.
import * as THREE from 'three';
import { ORGANIZERS, BED_CLOSET, CLOSET, m } from '../dimensions.js';
import { std } from './cabinets/parts.js';
import { box, cyl, group } from '../lib/build.js';

const at = (o, x, y, z) => (o.position.set(m(x), m(y), m(z)), o);
const RANK = 'ABCD';

// Wire mesh as one alpha-mapped material instead of hundreds of wire meshes. box() UVs are in metres, so repeat = tiles per metre.
function wireMat(color, pitch) {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#fff'; g.fillRect(0, 0, 32, 4); g.fillRect(0, 0, 4, 32);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / m(pitch), 1 / m(pitch));
  return std({ color, metalness: 0.5, roughness: 0.45, alphaMap: t, alphaTest: 0.5, side: THREE.DoubleSide });
}
const steel = std({ color: 0x1b1c1e, metalness: 0.5, roughness: 0.45 });
const MAT = { blackWire: wireMat(0x1b1c1e, 1.6), blueWire: wireMat(0x2f5f9a, 1.0), whiteWire: wireMat(0xf1f1ee, 1.2),
  fabric: std({ color: 0xd9cfbf, roughness: 0.95 }), handle: std({ color: 0x8a6a4a, roughness: 0.8 }), caster: std({ color: 0x222222, roughness: 0.7 }) };
const CLOTHES = [0x2c3e66, 0x8a8f96, 0xb03a2e, 0xd8c3a5, 0x4f6b4a, 0x1c1c1c, 0xe0e0e0, 0x7a5236, 0x3c78a8, 0x6b4f7a].map((color) => std({ color, roughness: 0.95 }));

/** Folded clothes filling a compartment (inches, local frame: x centre, y floor of the compartment, z0 back). Returns shirts counted. */
function fill(g, x, y, z0, w, h, d) {
  const stacks = Math.floor((w + 1) / 11), per = Math.floor((h * 0.85) / 1.1);
  if (!stacks || per < 1) return 0;
  const sw = Math.min(11, w / stacks - 0.6), sd = Math.min(12, d - 1);
  for (let s = 0; s < stacks; s++) for (let i = 0; i < per; i++) {
    const k = (s * 7 + i * 3 + Math.round(y)) % CLOTHES.length, jx = ((i * 37) % 5 - 2) * 0.12;
    g.add(at(box(sw, 1.0, sd, CLOTHES[k], 'closetOrganizer:clothes'), x + (s - (stacks - 1) / 2) * (w / stacks) + jx, y + 0.55 + i * 1.1, z0 + d / 2));
  }
  return stacks * per;
}

// ---------------------------------------------------------------- builders: local origin = back-centre at floor, front +Z
const BUILD = {
  wireShelf(O, g) { // 4 posts, wire decks, casters
    let n = 0; const P = 1, top = O.h, bottom = O.caster + 2, pitch = (top - 0.5 - bottom) / (O.tiers - 1);
    for (const sx of [-1, 1]) for (const z of [P / 2, O.d - P / 2]) {
      g.add(at(cyl(P / 2, O.h - O.caster, steel, 'closetOrganizer:post'), sx * (O.w / 2 - P / 2), O.caster + (O.h - O.caster) / 2, z));
      g.add(at(cyl(1.2, 1.2, MAT.caster, 'closetOrganizer:caster'), sx * (O.w / 2 - P / 2), 1.2, Math.min(Math.max(z, 1.2), O.d - 1.2)).rotateZ(Math.PI / 2));
    }
    for (let i = 0; i < O.tiers; i++) {
      const y = bottom + i * pitch;
      g.add(at(box(O.w - 0.2, 0.3, O.d - 0.2, MAT.blackWire, 'closetOrganizer:deck'), 0, y, O.d / 2));
      const clear = i < O.tiers - 1 ? pitch - 0.5 : BED_CLOSET.rodElev - CLOSET.rod.dia / 2 - y - 1; // top deck: up to the rod
      n += fill(g, 0, y + 0.15, 0, O.w - 2 * P, clear, O.d);
    }
    return n;
  },
  cubes(O, g) { // grid of wire panels, open front
    let n = 0; const cw = O.w / O.cols, ch = O.h / O.rows;
    for (let r = 0; r <= O.rows; r++) g.add(at(box(O.w, 0.3, O.d, MAT.blueWire, 'closetOrganizer:panel'), 0, Math.min(r * ch + 0.15, O.h - 0.15), O.d / 2));
    for (let r = 0; r < O.rows; r++) {
      for (let c = 0; c <= O.cols; c++) g.add(at(box(0.3, ch, O.d, MAT.blueWire, 'closetOrganizer:panel'), -O.w / 2 + c * cw, r * ch + ch / 2, O.d / 2));
      g.add(at(box(O.w, ch, 0.3, MAT.blueWire, 'closetOrganizer:back'), 0, r * ch + ch / 2, 0.15));
      for (let c = 0; c < O.cols; c++) n += fill(g, -O.w / 2 + (c + 0.5) * cw, r * ch + 0.3, 0.3, cw - 0.6, ch - 0.6, O.d - 0.3);
    }
    return n;
  },
  fabricBins(O, g) { return bins(O, g, MAT.fabric, 0.25, true); },
  baskets(O, g) { return bins(O, g, MAT.whiteWire, 0.2, false); },
};
/** Stacked open-front bins: bottom, back, sides, a low front lip (the "wide mouth") and a top rim. */
function bins(O, g, mat, t, handles) {
  let n = 0; const cols = O.cols ?? 1, { w, h } = O.bin;
  for (let c = 0; c < cols; c++) for (let r = 0; r < O.rows; r++) {
    const x = -O.w / 2 + (c + 0.5) * w, y = r * h, name = 'closetOrganizer:bin';
    g.add(at(box(w - 0.1, t, O.d, mat, name), x, y + t / 2, O.d / 2));
    g.add(at(box(w - 0.1, h, t, mat, name), x, y + h / 2, t / 2));
    for (const s of [-1, 1]) g.add(at(box(t, h, O.d, mat, name), x + s * (w / 2 - 0.05 - t / 2), y + h / 2, O.d / 2));
    g.add(at(box(w - 0.1, 3, t, mat, name), x, y + 1.5, O.d - t / 2));
    if (handles) g.add(at(box(4, 0.8, 0.4, MAT.handle, 'closetOrganizer:handle'), x, y + 1.5, O.d + 0.2)); // on the front lip
    n += fill(g, x, y + t, t, w - 2 * t - 0.2, h - t, O.d - t);
  }
  return n;
}

export function build() {
  const root = group('closetOrganizer');
  const cache = new Map();
  const get = (i) => {
    if (!cache.has(i)) {
      const O = ORGANIZERS[i], g = group(`closetOrganizer:${i}`);
      g.userData.capacity = BUILD[O.kind](O, g);
      g.position.x = m(-O.w / 2); // hug the right side wall
      cache.set(i, g);
    }
    return cache.get(i);
  };
  root.userData.options = ORGANIZERS.map((info, i) => ({ letter: RANK[i], info }));
  root.userData.set = (i) => {
    root.clear();
    const g = get(i);
    root.add(g);
    root.userData.index = i;
    root.userData.capacity = g.userData.capacity;
    const nx = ORGANIZERS[(i + 1) % ORGANIZERS.length];
    root.userData.actionLabel = `Next organizer: ${RANK[(i + 1) % ORGANIZERS.length]} · ${nx.short}`;
  };
  root.userData.onClick = () => root.userData.set((root.userData.index + 1) % ORGANIZERS.length);
  const start = Number(new URLSearchParams(location.search).get('organizer')) - 1;
  root.userData.set(Number.isInteger(start) && start >= 0 && start < ORGANIZERS.length ? start : 0);
  return root;
}
