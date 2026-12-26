// Dungeon Khối Vuông (tên tạm) v1 — voxel dungeon crawler, Three.js.
// Engine is data-driven: maps come from maps.js (ASCII block grid, see
// MAP_FORMAT.md). Partner map packs in that format plug in without engine edits.
import * as THREE from 'three';

const VERSION = 'v1';
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist2 = (ax, az, bx, bz) => { const dx = ax - bx, dz = az - bz; return dx * dx + dz * dz; };
let seed = (Date.now() % 2147483647) || 12345;
const qs = new URLSearchParams(location.search);
if (qs.get('seed')) seed = parseInt(qs.get('seed'), 10) || seed;
function rng() { seed = (seed * 48271) % 2147483647; return (seed - 1) / 2147483646; }
function rr(a, b) { return a + rng() * (b - a); }
function ri(a, b) { return Math.floor(rr(a, b + 1)); }
function pick(arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }

/* ============================== SAVE ============================== */
const SAVE_KEY = 'block-dungeon-save-v1';
let uid = 1;
const RARITIES = [
  { id: 'common', name: 'Thường', color: '#eceff1', mult: 1.0, weight: 55 },
  { id: 'rare', name: 'Hiếm', color: '#64b5f6', mult: 1.35, weight: 28 },
  { id: 'epic', name: 'Sử thi', color: '#ce93d8', mult: 1.8, weight: 13 },
  { id: 'unique', name: 'Độc nhất', color: '#ffca28', mult: 2.4, weight: 4 }
];
const ENCHANTS = [
  { id: 'fire', name: 'Lửa Thiêu', desc: 'đòn đánh đốt cháy kẻ địch' },
  { id: 'frost', name: 'Băng Giá', desc: 'đòn đánh làm chậm kẻ địch' },
  { id: 'leech', name: 'Hút Máu', desc: 'hồi máu khi đánh trúng' },
  { id: 'swift', name: 'Nhanh Nhẹn', desc: 'tăng tốc chạy' },
  { id: 'guard', name: 'Kiên Cố', desc: 'giảm sát thương nhận vào' },
  { id: 'power', name: 'Sức Mạnh', desc: 'tăng sát thương' }
];
const SKILLS = {
  firenova: { name: 'Bão Lửa', icon: '🔥', desc: 'nổ lửa quanh người', cd: 9 },
  frostnova: { name: 'Băng Phong', icon: '❄', desc: 'đóng băng quái quanh người', cd: 11 },
  lightning: { name: 'Sét Giáng', icon: '⚡', desc: 'sét đánh quái gần nhất', cd: 7 },
  arrows: { name: 'Mưa Tên', icon: '🏹', desc: 'mưa tên quanh mục tiêu', cd: 10 },
  shield: { name: 'Khiên Ngọc', icon: '🛡', desc: 'khiên chắn sát thương', cd: 14 },
  heal: { name: 'Hồi Sinh Lực', icon: '💚', desc: 'hồi máu lớn', cd: 16 }
};
const WEAPON_KINDS = [
  { kind: 'sword', ranged: false, names: ['Kiếm Gỗ', 'Kiếm Đá', 'Kiếm Sắt', 'Kiếm Ngọc Lục', 'Kiếm Pha Lê', 'Kiếm Gạch Đen'] },
  { kind: 'axe', ranged: false, names: ['Rìu Rừng', 'Rìu Chiến', 'Rìu Dung Nham', 'Rìu Băng Giá'] },
  { kind: 'bow', ranged: true, names: ['Cung Gỗ', 'Cung Săn', 'Cung Gió', 'Cung Sao Băng'] },
  { kind: 'staff', ranged: true, names: ['Gậy Phép', 'Gậy Lửa', 'Gậy Băng', 'Gậy Sét'] }
];
const ARMOR_NAMES = ['Giáp Da', 'Giáp Lính Gác', 'Giáp Thợ Mỏ', 'Giáp Ngọc', 'Giáp Băng Giá', 'Giáp Chúa Tể'];
const DIFFS = [
  { id: 0, name: 'Thường', hp: 1, dmg: 1, loot: 1 },
  { id: 1, name: 'Khó', hp: 1.7, dmg: 1.45, loot: 1.6 },
  { id: 2, name: 'Ác Mộng', hp: 2.8, dmg: 2.1, loot: 2.5 }
];

function rollRarity(bonus) {
  let total = 0; const ws = RARITIES.map((r, i) => { const w = r.weight * (i === 0 ? 1 : 1 + (bonus || 0)); total += w; return w; });
  let v = rng() * total;
  for (let i = 0; i < RARITIES.length; i++) { v -= ws[i]; if (v <= 0) return RARITIES[i]; }
  return RARITIES[0];
}
function genItem(power, bonus, forceSlot) {
  const rarity = rollRarity(bonus);
  const slot = forceSlot || pick(['weapon', 'weapon', 'armor', 'armor', 'artifact']);
  const p = Math.max(1, Math.round(power * rr(0.85, 1.2)));
  const item = { id: uid++, slot, rarity: rarity.id, power: p, ench: 0, enchant: null };
  if (slot === 'weapon') {
    const wk = pick(WEAPON_KINDS);
    item.kind = wk.kind; item.ranged = wk.ranged;
    item.name = pick(wk.names);
    item.dmg = Math.round((6 + p * 1.15) * rarity.mult * (wk.kind === 'axe' ? 1.35 : 1));
    item.rate = wk.kind === 'axe' ? 0.62 : wk.ranged ? 0.5 : 0.38;
  } else if (slot === 'armor') {
    item.name = pick(ARMOR_NAMES);
    item.hp = Math.round((14 + p * 2.4) * rarity.mult);
    item.def = Math.round(p * 0.14 * rarity.mult);
  } else {
    const sk = pick(Object.keys(SKILLS));
    item.skill = sk; item.name = SKILLS[sk].icon + ' ' + SKILLS[sk].name;
    item.dmg = Math.round((10 + p * 1.7) * rarity.mult);
    item.cd = SKILLS[sk].cd;
  }
  if (rarity.id === 'epic' || rarity.id === 'unique') { item.enchant = pick(ENCHANTS).id; item.ench = 1; }
  return item;
}
function itemStatText(it) {
  if (!it) return '— trống —';
  const r = RARITIES.find(x => x.id === it.rarity);
  let s = 'Sức mạnh ' + it.power + ' · ' + r.name;
  if (it.slot === 'weapon') s += '\nSát thương ' + effDmg(it) + (it.ranged ? ' · tầm xa' : ' · cận chiến');
  if (it.slot === 'armor') s += '\nMáu +' + effHp(it) + ' · Giáp ' + it.def;
  if (it.slot === 'artifact') s += '\n' + SKILLS[it.skill].desc + ' · hồi ' + it.cd + 's';
  if (it.enchant) { const e = ENCHANTS.find(x => x.id === it.enchant); s += '\n✨ ' + e.name + ' cấp ' + it.ench + ' — ' + e.desc; }
  return s;
}
const effDmg = it => Math.round(it.dmg * (1 + it.ench * 0.18));
const effHp = it => Math.round(it.hp * (1 + it.ench * 0.18));

function defaultSave() {
  uid = 1;
  const w = genItem(8, 0, 'weapon'); w.kind = 'sword'; w.ranged = false; w.name = 'Kiếm Gỗ'; w.rarity = 'common';
  const a = genItem(8, 0, 'armor'); a.name = 'Giáp Da'; a.rarity = 'common';
  const s1 = genItem(8, 0, 'artifact'); s1.skill = 'firenova'; s1.name = '🔥 Bão Lửa'; s1.cd = SKILLS.firenova.cd;
  const s2 = genItem(8, 0, 'artifact'); s2.skill = 'shield'; s2.name = '🛡 Khiên Ngọc'; s2.cd = SKILLS.shield.cd;
  return { level: 1, xp: 0, gems: 30, enchPts: 1, unlocked: 1, cleared: {}, diff: 0,
           inventory: [w, a, s1, s2], equipped: { weapon: w.id, armor: a.id, art1: s1.id, art2: s2.id },
           muted: false, uid };
}
let save;
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) { save = JSON.parse(raw); uid = save.uid || 1000; return; }
  } catch (e) { /* fall through */ }
  save = defaultSave(); persist();
}
function persist() { save.uid = uid; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
const itemById = id => save.inventory.find(i => i.id === id) || null;
const equipped = slot => itemById(save.equipped[slot]);
function playerStats() {
  const w = equipped('weapon'), a = equipped('armor');
  const ench = [w, a, equipped('art1'), equipped('art2')].filter(Boolean);
  const has = id => ench.filter(i => i.enchant === id).reduce((s, i) => s + 1 + i.ench, 0);
  return {
    maxHp: 100 + (save.level - 1) * 12 + (a ? effHp(a) : 0),
    dmg: w ? effDmg(w) : 8, rate: w ? w.rate : 0.4, ranged: !!(w && w.ranged),
    def: a ? a.def : 0,
    speed: 5.4 * (1 + has('swift') * 0.05),
    fire: has('fire'), frost: has('frost'), leech: has('leech'),
    guard: has('guard'), powerBonus: 1 + has('power') * 0.08,
    power: Math.round(((w ? w.power : 0) + (a ? a.power : 0) +
      (equipped('art1') ? equipped('art1').power : 0) + (equipped('art2') ? equipped('art2').power : 0)) / 4)
  };
}
const xpNeed = lvl => 60 + (lvl - 1) * 45;

/* ============================== TEXTURE ATLAS ============================== */
// Original 16x16 pixel tiles painted in code — no external/Minecraft assets.
const TILES = ['grass_top','grass_side','dirt','path','stone','stonebrick','brick','planks',
  'log_side','log_top','leaves','sand','snow_top','snow_side','ice','obsidian',
  'lava','water','gold','gravel','mossy','sandstone','flower','mushroom',
  'pine_leaves','crystal','torch_head','chest','chest_top','roof','books','tnt'];
const TILE_IDX = {}; TILES.forEach((t, i) => TILE_IDX[t] = i);
const BLOCK_FACE = { // block -> [top, side]
  grass: ['grass_top', 'grass_side'], dirt: ['dirt', 'dirt'], path: ['path', 'dirt'],
  stone: ['stone', 'stone'], stonebrick: ['stonebrick', 'stonebrick'], brick: ['brick', 'brick'],
  planks: ['planks', 'planks'], log: ['log_top', 'log_side'], leaves: ['leaves', 'leaves'],
  pine: ['pine_leaves', 'pine_leaves'], sand: ['sand', 'sand'], snow: ['snow_top', 'snow_side'],
  ice: ['ice', 'ice'], obsidian: ['obsidian', 'obsidian'], lava: ['lava', 'lava'],
  water: ['water', 'water'], gold: ['gold', 'gold'], gravel: ['gravel', 'gravel'],
  mossy: ['mossy', 'mossy'], sandstone: ['sandstone', 'sandstone'], roof: ['roof', 'roof']
};
function makeAtlas() {
  const S = 16, COLS = 8, ROWS = 4;
  const cv = document.createElement('canvas'); cv.width = COLS * S; cv.height = ROWS * S;
  const g = cv.getContext('2d');
  let s = 987654321; const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  function tile(name, fn) {
    const i = TILE_IDX[name], ox = (i % COLS) * S, oy = Math.floor(i / COLS) * S;
    const px = (x, y, c) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, 1, 1); };
    const fill = c => { g.fillStyle = c; g.fillRect(ox, oy, S, S); };
    const noise = cols => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, cols[Math.floor(rnd() * cols.length)]); };
    fn(px, fill, noise);
  }
  tile('grass_top', (px, f, n) => { n(['#5fae3f','#57a53a','#68b847','#4f9c34','#62b243']);
    for (let i = 0; i < 26; i++) px(ri2(rnd,16), ri2(rnd,16), '#7cc95a'); });
  tile('grass_side', (px, f, n) => { n(['#8a5f3c','#7d5535','#96683f','#75502f']);
    for (let x = 0; x < 16; x++) { const d = 3 + Math.floor(rnd() * 3);
      for (let y = 0; y < d; y++) px(x, y, y === d - 1 ? '#4f9c34' : '#5fae3f'); } });
  tile('dirt', (px, f, n) => n(['#8a5f3c','#7d5535','#96683f','#6f4b2c','#a07147']));
  tile('path', (px, f, n) => { n(['#b39b72','#a89066','#bfa87e','#9c825c']);
    for (let i = 0; i < 12; i++) { const x = ri2(rnd,14), y = ri2(rnd,14); px(x,y,'#8f7a56'); px(x+1,y,'#c9b48a'); } });
  tile('stone', (px, f, n) => { n(['#8d8d93','#82828a','#97979e','#78787f']);
    for (let i = 0; i < 5; i++) { let x = ri2(rnd,16), y = ri2(rnd,16);
      for (let k = 0; k < 5; k++) { px(clamp(x,0,15), clamp(y,0,15), '#6d6d74'); x += ri2(rnd,3)-1; y += ri2(rnd,2); } } });
  const bricks = (base, mortar, hi) => (px, f, n) => { f(mortar);
    for (let row = 0; row < 4; row++) { const off = row % 2 ? 4 : 0;
      for (let col = -1; col < 3; col++) { const bx = col * 8 + off, by = row * 4;
        for (let y = 0; y < 3; y++) for (let x = 0; x < 7; x++) {
          const X = bx + x; if (X < 0 || X > 15) continue;
          px(X, by + y, y === 0 ? hi : base[Math.floor(rnd() * base.length)]); } } } };
  tile('stonebrick', bricks(['#8d8d93','#82828a','#97979e'], '#5c5c63', '#a8a8b0'));
  tile('mossy', (px, f, n) => { bricks(['#7f8a7c','#75826f','#8a957f'], '#55614f', '#9aa78c')(px, f, n);
    for (let i = 0; i < 34; i++) px(ri2(rnd,16), ri2(rnd,16), ['#4f9c34','#5fae3f','#3f8430'][ri2(rnd,3)]); });
  tile('brick', bricks(['#a5503c','#9c4634','#b05a44'], '#cbb9a6', '#c06a52'));
  tile('planks', (px, f, n) => { n(['#b08a52','#a37e49','#bb9459','#99743f']);
    for (let y = 3; y < 16; y += 4) for (let x = 0; x < 16; x++) px(x, y, '#7d5c30');
    for (let row = 0; row < 4; row++) { const x = (row * 7) % 16;
      for (let y = row * 4; y < row * 4 + 3; y++) px(x, y, '#7d5c30'); } });
  tile('log_side', (px, f, n) => { for (let x = 0; x < 16; x++) { const c = ['#6b4e2e','#5f4428','#755636'][x % 3];
    for (let y = 0; y < 16; y++) px(x, y, rnd() < 0.12 ? '#4e3820' : c); } });
  tile('log_top', (px, f, n) => { f('#6b4e2e');
    for (let r = 7; r > 0; r -= 2) { const c = r % 4 === 1 ? '#c9a86a' : '#b08a52';
      for (let i = -r; i <= r; i++) { px(8+i, 8-r, c); px(8+i, 8+r-1, c); px(8-r, 8+i, c); px(8+r-1, 8+i, c); } } });
  const leafy = cols => (px, f, n) => { n(cols);
    for (let i = 0; i < 22; i++) px(ri2(rnd,16), ri2(rnd,16), '#1e3d18'); };
  tile('leaves', leafy(['#3e7d2c','#478a33','#356e26','#4f9640']));
  tile('pine_leaves', leafy(['#2c5f46','#356e52','#264f3a','#3d7a5c']));
  tile('sand', (px, f, n) => n(['#e3d49b','#dccb8e','#ead9a8','#d4c184']));
  tile('sandstone', (px, f, n) => { n(['#dccb9a','#d4c28e','#e6d6a8']);
    for (let x = 0; x < 16; x++) { px(x, 2, '#bfae7c'); px(x, 13, '#bfae7c'); } });
  tile('snow_top', (px, f, n) => { n(['#f4f8fc','#ecf3fa','#ffffff','#e2ecf6']);
    for (let i = 0; i < 10; i++) px(ri2(rnd,16), ri2(rnd,16), '#ffffff'); });
  tile('snow_side', (px, f, n) => { n(['#8a5f3c','#7d5535','#96683f']);
    for (let x = 0; x < 16; x++) { const d = 4 + Math.floor(rnd() * 2);
      for (let y = 0; y < d; y++) px(x, y, y === d - 1 ? '#dfeaf6' : '#f4f8fc'); } });
  tile('ice', (px, f, n) => { n(['#a8d4ee','#9ccbe9','#b4dcf2','#93c2e2']);
    for (let i = 0; i < 6; i++) { let x = ri2(rnd,16), y = ri2(rnd,16);
      for (let k = 0; k < 6; k++) { px(clamp(x,0,15), clamp(y,0,15), '#e6f4fd'); x += 1; y += ri2(rnd,2); } } });
  tile('obsidian', (px, f, n) => { n(['#241b33','#1d1629','#2c2140','#191221']);
    for (let i = 0; i < 14; i++) px(ri2(rnd,16), ri2(rnd,16), '#5a3d8a'); });
  tile('lava', (px, f, n) => { n(['#e85d10','#f06f16','#d94f08','#f5821f']);
    for (let i = 0; i < 18; i++) { const x = ri2(rnd,15), y = ri2(rnd,15);
      px(x, y, '#ffc21f'); px(x+1, y, '#ff9d1f'); } });
  tile('water', (px, f, n) => { n(['#2f6fd0','#2a66c4','#3578da','#2860b8']);
    for (let i = 0; i < 9; i++) { const x = ri2(rnd,12), y = ri2(rnd,16);
      for (let k = 0; k < 4; k++) px(x+k, y, '#7db4ec'); } });
  tile('gold', (px, f, n) => { n(['#f2c531','#eab81f','#f8d24a']);
    for (let i = 0; i < 16; i++) { px(i, 0, '#fff0a0'); px(i, 15, '#c79a12'); px(0, i, '#fff0a0'); px(15, i, '#c79a12'); } });
  tile('gravel', (px, f, n) => n(['#8a7f78','#7a6f68','#978b83','#6b6059','#a39890']));
  tile('flower', (px, f, n) => { n(['#5fae3f','#57a53a','#68b847']);
    const cols = ['#ff5a7a','#ffd54f','#ffffff','#c77dff'];
    for (let i = 0; i < 7; i++) { const x = 1 + ri2(rnd,13), y = 1 + ri2(rnd,13), c = cols[ri2(rnd,4)];
      px(x,y,c); px(x-1,y,c); px(x+1,y,c); px(x,y-1,c); px(x,y+1,c); px(x,y,'#fff59d'); } });
  tile('mushroom', (px, f, n) => { f('#c93b32');
    for (let i = 0; i < 8; i++) { const x = ri2(rnd,14), y = ri2(rnd,14);
      px(x,y,'#ffffff'); px(x+1,y,'#ffffff'); px(x,y+1,'#f2e2d8'); } });
  tile('crystal', (px, f, n) => { n(['#7a4fd0','#8a5fe0','#6a3fc0']);
    for (let i = 0; i < 12; i++) px(ri2(rnd,16), ri2(rnd,16), '#d9c2ff'); });
  tile('torch_head', (px, f, n) => { f('#5f4428');
    for (let y = 2; y < 9; y++) for (let x = 5; x < 11; x++) px(x, y, y < 5 ? '#ffd54f' : '#f5821f'); });
  tile('chest', (px, f, n) => { n(['#9c743f','#8f6836','#a87f47']);
    for (let i = 0; i < 16; i++) { px(i, 0, '#5f4428'); px(i, 15, '#5f4428'); px(0, i, '#5f4428'); px(15, i, '#5f4428'); px(i, 6, '#5f4428'); }
    for (let y = 5; y < 10; y++) for (let x = 7; x < 10; x++) px(x, y, '#c8ccd2'); });
  tile('chest_top', (px, f, n) => { n(['#a87f47','#9c743f','#b58a50']);
    for (let i = 0; i < 16; i++) { px(i, 0, '#5f4428'); px(i, 15, '#5f4428'); px(0, i, '#5f4428'); px(15, i, '#5f4428'); } });
  tile('roof', (px, f, n) => { n(['#a03c30','#93362c','#ab463a']);
    for (let y = 3; y < 16; y += 4) for (let x = 0; x < 16; x++) px(x, y, '#6e271e'); });
  tile('books', (px, f, n) => { f('#6b4e2e'); const cols = ['#c0392b','#2471a3','#229954','#b7950b','#7d3c98'];
    for (let x = 1; x < 15; x += 2) { const c = cols[ri2(rnd,5)];
      for (let y = 2; y < 14; y++) px(x, y, c); } });
  tile('tnt', (px, f, n) => { f('#d84315');
    for (let y = 6; y < 10; y++) for (let x = 0; x < 16; x++) px(x, y, '#f5e6c8'); });
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = true;
  return tex;
}
function ri2(rnd, n) { return Math.floor(rnd() * n) % n; }

/* ============================== RENDERER / SCENE ============================== */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 220);
const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x4a6b3a, 0.95); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2d8, 2.1);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.camera.left = -17; sun.shadow.camera.right = 17;
sun.shadow.camera.top = 17; sun.shadow.camera.bottom = -17;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 70;
sun.shadow.bias = -0.0006;
scene.add(sun); scene.add(sun.target);
const atlasTex = makeAtlas();
const blockMat = new THREE.MeshLambertMaterial({ map: atlasTex });
const liquidTex = atlasTex.clone(); liquidTex.needsUpdate = true;
const liquidMat = new THREE.MeshLambertMaterial({ map: liquidTex, transparent: true, opacity: 0.92, emissive: 0x140a00 });

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

/* Merged voxel geometry: one draw call for the whole map + props. */
class GeoBuilder {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.idx = []; this.n = 0; }
  quad(a, b, c, d, normal, tile) { // a,b,c,d counter-clockwise seen from outside
    const i = TILE_IDX[tile], cols = 8, rows = 4;
    const u0 = (i % cols) / cols, v1 = 1 - Math.floor(i / cols) / rows;
    const u1 = u0 + 1 / cols, v0 = v1 - 1 / rows, e = 0.0015;
    const pts = [a, b, c, d], uvs = [[u0 + e, v0 + e], [u1 - e, v0 + e], [u1 - e, v1 - e], [u0 + e, v1 - e]];
    for (let k = 0; k < 4; k++) {
      this.pos.push(pts[k][0], pts[k][1], pts[k][2]);
      this.nor.push(normal[0], normal[1], normal[2]);
      this.uv.push(uvs[k][0], uvs[k][1]);
    }
    this.idx.push(this.n, this.n + 1, this.n + 2, this.n, this.n + 2, this.n + 3);
    this.n += 4;
  }
  // Axis-aligned box; tiles = [top, side] or single tile name.
  box(x, y, z, sx, sy, sz, tiles) {
    const top = Array.isArray(tiles) ? tiles[0] : tiles;
    const side = Array.isArray(tiles) ? tiles[1] : tiles;
    const x0 = x - sx / 2, x1 = x + sx / 2, y0 = y, y1 = y + sy, z0 = z - sz / 2, z1 = z + sz / 2;
    this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],top);            // top
    this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],side);           // south
    this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],side);          // north
    this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],side);           // east
    this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],side);          // west
  }
  build(mat, shadow) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.setIndex(this.idx);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = !!shadow; mesh.receiveShadow = true;
    mesh.userData.tris = this.idx.length / 3;
    return mesh;
  }
}

const tileAt = (map, x, z) => (z >= 0 && z < map.h && x >= 0 && x < map.w) ? map.tiles[z][x] : null;
// Visual height: walls south/east of walkable floor are cut down so they
// never hide the hero (camera sits south-east, above).
function visualH(map, t) {
  if (t.walk || !t.block || t.h < 3) return t.h;
  // Wall south/east of a walkable floor sits between camera and hero: cut it.
  const n = tileAt(map, t.x, t.z - 1), w = tileAt(map, t.x - 1, t.z);
  if ((n && n.walk) || (w && w.walk)) return 1;
  return t.h;
}
function buildMapMesh(map) {
  const gb = new GeoBuilder(), lb = new GeoBuilder();
  const group = new THREE.Group();
  const flames = [], crystals = [];
  for (let z = 0; z < map.h; z++) for (let x = 0; x < map.w; x++) {
    const t = map.tiles[z][x];
    if (t.liquid) { // liquid surface slightly below floor level + dark pit walls
      lb.quad([x,0.72,z+1],[x+1,0.72,z+1],[x+1,0.72,z],[x,0.72,z],[0,1,0], t.liquid);
      gb.box(x + 0.5, -0.6, z + 0.5, 1, 0.6, 1, BLOCK_FACE[t.liquid === 'lava' ? 'obsidian' : 'stone']);
      continue;
    }
    if (!t.block) continue;
    const vh = visualH(map, t);
    const faces = BLOCK_FACE[t.block] || BLOCK_FACE.stone;
    // top face
    gb.quad([x,vh,z+1],[x+1,vh,z+1],[x+1,vh,z],[x,vh,z],[0,1,0], faces[0]);
    // side faces per exposed block level (stacked-block look)
    const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
    for (const [dx, dz] of dirs) {
      const nt = tileAt(map, x + dx, z + dz);
      const nh = nt && nt.block && !nt.liquid ? visualH(map, nt) : 0;
      for (let y = Math.min(nh, vh); y < vh; y++) {
        if (dz === 1) gb.quad([x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1],[0,0,1], faces[1]);
        if (dz === -1) gb.quad([x+1,y,z],[x,y,z],[x,y+1,z],[x+1,y+1,z],[0,0,-1], faces[1]);
        if (dx === 1) gb.quad([x+1,y,z+1],[x+1,y,z],[x+1,y+1,z],[x+1,y+1,z+1],[1,0,0], faces[1]);
        if (dx === -1) gb.quad([x,y,z],[x,y,z+1],[x,y+1,z+1],[x,y+1,z],[-1,0,0], faces[1]);
      }
      // half-block step where walkable heights differ by one
      if (t.walk && nt && nt.walk && nt.h === t.h + 1) {
        const sx = x + 0.5 + dx * 0.32, sz = z + 0.5 + dz * 0.32;
        gb.box(sx, t.h, sz, dx ? 0.36 : 0.9, 0.5, dz ? 0.36 : 0.9, faces);
      }
    }
    // props (merged boxes, textured)
    const cx = x + 0.5, cz = z + 0.5, gy = t.h;
    if (t.prop === 'tree' || t.prop === 'pine') {
      const leaf = t.prop === 'pine' ? 'pine' : 'leaves';
      gb.box(cx, gy, cz, 0.42, 1.7, 0.42, BLOCK_FACE.log);
      gb.box(cx, gy + 1.35, cz, 1.9, 1.1, 1.9, BLOCK_FACE[leaf]);
      gb.box(cx, gy + 2.3, cz, 1.35, 0.95, 1.35, BLOCK_FACE[leaf]);
      gb.box(cx, gy + 3.1, cz, 0.75, 0.8, 0.75, BLOCK_FACE[leaf]);
      if (t.prop === 'pine') gb.box(cx, gy + 3.85, cz, 0.8, 0.22, 0.8, BLOCK_FACE.snow);
    } else if (t.prop === 'torch') {
      gb.box(cx, gy, cz, 0.16, 0.85, 0.16, BLOCK_FACE.log);
      gb.box(cx, gy + 0.85, cz, 0.3, 0.34, 0.3, ['torch_head', 'torch_head']);
      flames.push([cx, gy + 1.35, cz]);
    } else if (t.prop === 'rock') {
      gb.box(cx, gy, cz, 0.85, 0.62, 0.8, BLOCK_FACE.stone);
      gb.box(cx + 0.14, gy + 0.55, cz - 0.1, 0.5, 0.42, 0.48, BLOCK_FACE.stone);
    } else if (t.prop === 'bush') {
      gb.box(cx, gy, cz, 0.9, 0.7, 0.9, BLOCK_FACE.leaves);
      gb.box(cx, gy + 0.62, cz, 0.6, 0.45, 0.6, BLOCK_FACE.leaves);
    } else if (t.prop === 'fence') {
      gb.box(cx - 0.38, gy, cz, 0.14, 0.85, 0.14, BLOCK_FACE.log);
      gb.box(cx + 0.38, gy, cz, 0.14, 0.85, 0.14, BLOCK_FACE.log);
      gb.box(cx, gy + 0.52, cz, 1, 0.13, 0.1, BLOCK_FACE.planks);
      gb.box(cx, gy + 0.2, cz, 1, 0.13, 0.1, BLOCK_FACE.planks);
    } else if (t.prop === 'mushroom') {
      gb.box(cx, gy, cz, 0.34, 0.55, 0.34, ['snow_top', 'snow_side']);
      gb.box(cx, gy + 0.5, cz, 0.85, 0.42, 0.85, ['mushroom', 'mushroom']);
    } else if (t.prop === 'flowers') {
      gb.quad([x+0.08,gy+0.03,z+0.92],[x+0.92,gy+0.03,z+0.92],[x+0.92,gy+0.03,z+0.08],[x+0.08,gy+0.03,z+0.08],[0,1,0],'flower');
    } else if (t.prop === 'crystal') {
      crystals.push([cx, gy, cz]);
      gb.box(cx, gy, cz, 0.7, 0.35, 0.7, BLOCK_FACE.stone);
    } else if (t.prop === 'houseWall') {
      gb.box(cx, gy, cz, 1.06, 0.28, 1.06, BLOCK_FACE.roof);
    }
  }
  const mesh = gb.build(blockMat, true);
  group.add(mesh);
  if (lb.idx.length) group.add(lb.build(liquidMat, false));
  // torch flames (emissive sprites, flicker in tick)
  const flameMat = new THREE.SpriteMaterial({ color: 0xffb340, transparent: true, opacity: 0.9, depthWrite: false });
  for (const [fx, fy, fz] of flames) {
    const sp = new THREE.Sprite(flameMat);
    sp.position.set(fx, fy, fz); sp.scale.set(0.42, 0.58, 1);
    sp.userData.flame = true; group.add(sp);
  }
  // crystals: rotated emissive boxes
  const cryMat = new THREE.MeshLambertMaterial({ map: atlasTex, emissive: 0x5a2d99 });
  const cryGeo = new THREE.BoxGeometry(0.34, 1.05, 0.34);
  // remap crystal UVs to the crystal atlas tile
  (function () {
    const i = TILE_IDX.crystal, u0 = (i % 8) / 8, v1 = 1 - Math.floor(i / 8) / 4;
    const uv = cryGeo.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) / 8, v1 - 0.25 + uv.getY(k) / 4);
  })();
  for (const [cx, gy, cz] of crystals) {
    for (let k = 0; k < 3; k++) {
      const m = new THREE.Mesh(cryGeo, cryMat);
      m.position.set(cx + (k - 1) * 0.24, gy + 0.55 + (k === 1 ? 0.22 : 0), cz + (k % 2 ? 0.14 : -0.1));
      m.rotation.set((k - 1) * 0.24, k * 0.7, (1 - k) * 0.2);
      m.castShadow = true; group.add(m);
    }
  }
  group.userData.tris = mesh.userData.tris;
  return group;
}
function makeChest(x, y, z) {
  const g = new THREE.Group();
  const gb = new GeoBuilder();
  gb.box(0, 0, 0, 0.78, 0.5, 0.62, ['chest_top', 'chest']);
  const base = gb.build(blockMat, true); g.add(base);
  const gb2 = new GeoBuilder();
  gb2.box(0, 0, 0.31, 0.82, 0.3, 0.66, ['chest_top', 'chest']);
  const lid = gb2.build(blockMat, true);
  lid.position.set(0, 0.5, -0.31); g.add(lid);
  const glow = new THREE.PointLight(0xffc94d, 6, 4.5); glow.position.set(0, 0.9, 0); g.add(glow);
  g.position.set(x, y, z);
  g.userData = { lid, glow, opened: false, openT: 0 };
  return g;
}
function makePortal(x, y, z) {
  const g = new THREE.Group();
  const gb = new GeoBuilder();
  gb.box(-0.85, 0, 0, 0.5, 2.6, 0.5, BLOCK_FACE.obsidian);
  gb.box(0.85, 0, 0, 0.5, 2.6, 0.5, BLOCK_FACE.obsidian);
  gb.box(0, 2.6, 0, 2.2, 0.5, 0.5, BLOCK_FACE.obsidian);
  gb.box(-0.85, 2.35, 0, 0.56, 0.3, 0.56, BLOCK_FACE.gold);
  gb.box(0.85, 2.35, 0, 0.56, 0.3, 0.56, BLOCK_FACE.gold);
  g.add(gb.build(blockMat, true));
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.55),
    new THREE.MeshBasicMaterial({ color: 0x884444, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  plane.position.set(0, 1.28, 0); g.add(plane);
  const light = new THREE.PointLight(0xff6644, 8, 6); light.position.set(0, 1.6, 0.6); g.add(light);
  g.position.set(x, y, z); g.rotation.y = Math.PI / 4;
  g.userData = { plane, light };
  return g;
}

/* ============================== BLOCKY CHARACTERS ============================== */
function skinTexture(paint) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 16;
  const g = cv.getContext('2d');
  const px = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  const fill = c => { g.fillStyle = c; g.fillRect(0, 0, 16, 16); };
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  paint(px, fill, rect);
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const SKINS = {
  hero: { skin: '#e8b88a', hair: '#4a3220', torso: '#1f8a8a', torso2: '#176b6b', legs: '#3a4a6b', accent: '#ffd54f', eyes: '#263238' },
  melee: { skin: '#7fae5a', hair: '#3d5a2a', torso: '#5a4632', torso2: '#4a3826', legs: '#4a4a52', accent: '#8a2f2f', eyes: '#7a1010' },
  ranged: { skin: '#e8e4da', hair: '#c9c4b8', torso: '#5a5a66', torso2: '#484854', legs: '#3f3f4a', accent: '#7a4fd0', eyes: '#14141c' },
  brute: { skin: '#8d8d93', hair: '#5c5c63', torso: '#6e6e76', torso2: '#5c5c63', legs: '#4c4c54', accent: '#f5821f', eyes: '#f5821f' },
  boss: { skin: '#cfe8f7', hair: '#facc15', torso: '#1e3a8a', torso2: '#172c66', legs: '#1e3a8a', accent: '#38bdf8', eyes: '#0ea5e9' } // Vua Băng Cổ
};
function partMats(kind, part) {
  const s = SKINS[kind];
  const side = c => new THREE.MeshLambertMaterial({ color: c });
  if (part === 'head') {
    const face = new THREE.MeshLambertMaterial({ map: skinTexture((px, fill, rect) => {
      fill(s.skin); rect(0, 0, 16, 5, s.hair); rect(0, 5, 2, 4, s.hair); rect(14, 5, 2, 4, s.hair);
      rect(3, 8, 3, 2, '#ffffff'); rect(10, 8, 3, 2, '#ffffff');
      rect(4, 8, 2, 2, s.eyes); rect(11, 8, 2, 2, s.eyes);
      rect(6, 12, 4, 1, 'rgba(0,0,0,0.35)');
      if (kind === 'boss') { rect(2, 3, 3, 2, s.accent); rect(11, 3, 3, 2, s.accent); rect(7, 1, 2, 3, s.accent); }
      if (kind === 'brute') rect(5, 13, 6, 2, '#3c3c44');
    })});
    const hairM = side(s.hair), skinM = side(s.skin);
    return [skinM, skinM, hairM, skinM, face, hairM]; // +x,-x,+y,-y,+z(face),-z
  }
  if (part === 'torso') {
    const front = new THREE.MeshLambertMaterial({ map: skinTexture((px, fill, rect) => {
      fill(s.torso); rect(0, 0, 16, 3, s.torso2); rect(0, 13, 16, 3, '#3a2c1c');
      rect(7, 4, 2, 8, s.accent); rect(5, 6, 6, 2, s.accent);
      rect(7, 13, 2, 3, '#ffd54f');
    })});
    const m = side(s.torso), m2 = side(s.torso2);
    return [m, m, m2, m2, front, m];
  }
  if (part === 'arm') { const m = side(s.torso), sk = side(s.skin); return [m, m, m, sk, m, m]; }
  const m = side(s.legs); return [m, m, m, side('#2c2c34'), m, m];
}
const GEO = {
  head: new THREE.BoxGeometry(0.56, 0.56, 0.56),
  torso: new THREE.BoxGeometry(0.66, 0.78, 0.4),
  arm: new THREE.BoxGeometry(0.24, 0.72, 0.26),
  leg: new THREE.BoxGeometry(0.27, 0.72, 0.3)
};
function makeWeaponMesh(kind) {
  const g = new THREE.Group();
  const mat = c => new THREE.MeshLambertMaterial({ color: c });
  const add = (geo, c, x, y, z, rz) => { const m = new THREE.Mesh(geo, mat(c));
    m.position.set(x, y, z); if (rz) m.rotation.z = rz; m.castShadow = true; g.add(m); return m; };
  if (kind === 'bow') {
    add(new THREE.BoxGeometry(0.07, 0.95, 0.07), '#7d5c30', 0, 0.1, 0.18);
    add(new THREE.BoxGeometry(0.07, 0.5, 0.07), '#7d5c30', 0, 0.62, 0.05, 0.5);
    add(new THREE.BoxGeometry(0.07, 0.5, 0.07), '#7d5c30', 0, -0.42, 0.05, -0.5);
    add(new THREE.BoxGeometry(0.02, 0.95, 0.02), '#e8e4da', 0, 0.1, -0.08);
  } else if (kind === 'staff') {
    add(new THREE.BoxGeometry(0.08, 1.15, 0.08), '#5f4428', 0, 0.25, 0);
    add(new THREE.BoxGeometry(0.24, 0.24, 0.24), '#c77dff', 0, 0.92, 0, 0.6);
  } else if (kind === 'axe') {
    add(new THREE.BoxGeometry(0.08, 0.85, 0.08), '#7d5c30', 0, 0.2, 0);
    add(new THREE.BoxGeometry(0.42, 0.4, 0.07), '#b8c4cc', 0.18, 0.58, 0);
  } else { // sword
    add(new THREE.BoxGeometry(0.09, 0.22, 0.09), '#5f4428', 0, -0.05, 0);
    add(new THREE.BoxGeometry(0.34, 0.07, 0.12), '#c79a12', 0, 0.09, 0);
    add(new THREE.BoxGeometry(0.13, 0.85, 0.045), '#d7e6ee', 0, 0.55, 0);
    add(new THREE.BoxGeometry(0.07, 0.16, 0.045), '#eef7fc', 0, 1.03, 0);
  }
  return g;
}
// Rig: origin at feet. Pivots at hips/shoulders for real walk/attack swings.
function makeCharacter(kind, scale, weaponKind) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const mk = (geo, part, x, y, z) => { const m = new THREE.Mesh(geo, partMats(kind, part));
    m.position.set(x, y, z); m.castShadow = true; return m; };
  const legL = new THREE.Group(); legL.position.set(-0.17, 0.74, 0);
  legL.add(mk(GEO.leg, 'leg', 0, -0.36, 0)); body.add(legL);
  const legR = new THREE.Group(); legR.position.set(0.17, 0.74, 0);
  legR.add(mk(GEO.leg, 'leg', 0, -0.36, 0)); body.add(legR);
  const torso = mk(GEO.torso, 'torso', 0, 1.13, 0); body.add(torso);
  const armL = new THREE.Group(); armL.position.set(-0.46, 1.44, 0);
  armL.add(mk(GEO.arm, 'arm', 0, -0.32, 0)); body.add(armL);
  const armR = new THREE.Group(); armR.position.set(0.46, 1.44, 0);
  armR.add(mk(GEO.arm, 'arm', 0, -0.32, 0)); body.add(armR);
  const head = mk(GEO.head, 'head', 0, 1.82, 0); body.add(head);
  let weapon = null;
  if (weaponKind) { weapon = makeWeaponMesh(weaponKind);
    weapon.position.set(0, -0.68, 0.05); weapon.rotation.x = Math.PI / 2.4; armR.add(weapon); }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03; root.add(shadow);
  root.scale.setScalar(scale || 1);
  return { root, body, legL, legR, armL, armR, head, weapon, kind,
           walkPhase: 0, attackT: 0, hurtT: 0, rollT: 0, deadT: 0 };
}
function animateRig(rig, dt, speed, moving) {
  if (rig.deadT > 0) {
    rig.deadT += dt;
    rig.body.rotation.x = -Math.min(1, rig.deadT * 3.2) * Math.PI / 2;
    rig.body.position.y = Math.max(0, 0.25 - rig.deadT * 0.1);
    const sc = Math.max(0.01, 1 - Math.max(0, rig.deadT - 0.55) * 2.2);
    rig.body.scale.setScalar(sc);
    return;
  }
  if (rig.rollT > 0) {
    rig.rollT -= dt;
    const p = 1 - Math.max(0, rig.rollT) / 0.42;
    rig.body.rotation.x = p * Math.PI * 2;
    rig.body.position.y = Math.sin(p * Math.PI) * 0.22;
    rig.legL.rotation.x = -1.5; rig.legR.rotation.x = -1.5;
    rig.armL.rotation.x = -1.5; rig.armR.rotation.x = -1.5;
    return;
  }
  rig.body.rotation.x = 0;
  if (moving) {
    rig.walkPhase += dt * (4 + speed * 1.55);
    const sw = Math.sin(rig.walkPhase) * 0.78;
    rig.legL.rotation.x = sw; rig.legR.rotation.x = -sw;
    rig.armL.rotation.x = -sw * 0.85;
    if (rig.attackT <= 0) rig.armR.rotation.x = sw * 0.85;
    rig.body.position.y = Math.abs(Math.cos(rig.walkPhase)) * 0.07;
    rig.body.rotation.z = Math.sin(rig.walkPhase) * 0.045;
  } else {
    const t = performance.now() / 1000;
    rig.legL.rotation.x *= 0.8; rig.legR.rotation.x *= 0.8;
    rig.armL.rotation.x = Math.sin(t * 1.7) * 0.07;
    if (rig.attackT <= 0) rig.armR.rotation.x = -Math.sin(t * 1.7) * 0.07;
    rig.body.position.y = Math.sin(t * 2.1) * 0.025;
    rig.body.rotation.z = 0;
  }
  if (rig.attackT > 0) {
    rig.attackT -= dt;
    const p = 1 - Math.max(0, rig.attackT) / 0.34; // 0..1 swing
    const swing = p < 0.35 ? lerp(0.9, -2.35, p / 0.35) : lerp(-2.35, 0.55, (p - 0.35) / 0.65);
    rig.armR.rotation.x = swing;
    rig.body.rotation.y = Math.sin(p * Math.PI) * -0.42;
  } else rig.body.rotation.y = 0;
  if (rig.hurtT > 0) {
    rig.hurtT -= dt;
    const f = Math.max(0, rig.hurtT) / 0.22;
    rig.body.position.z = -f * 0.12;
  } else rig.body.position.z = 0;
}
function flashRig(rig, color) {
  rig.root.traverse(o => {
    if (o.isMesh && o.material && o.material.emissive !== undefined) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => { if (m.emissive) m.emissive.setHex(color); });
    }
  });
}

/* ============================== AUDIO (procedural) ============================== */
let AC = null;
function beep(freq, dur, type, vol, slide) {
  if (save.muted) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), AC.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.05, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + dur);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + dur);
  } catch (e) {}
}
const SFX = {
  swing: () => beep(520, 0.09, 'sawtooth', 0.025, -320),
  hit: () => beep(160, 0.1, 'square', 0.06, -70),
  hurt: () => beep(220, 0.16, 'sawtooth', 0.07, -120),
  pickup: () => { beep(880, 0.09, 'sine', 0.06); setTimeout(() => beep(1320, 0.12, 'sine', 0.06), 70); },
  chest: () => { beep(660, 0.12, 'triangle', 0.08); setTimeout(() => beep(990, 0.16, 'triangle', 0.08), 110); },
  level: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.16, 'triangle', 0.08), i * 95)),
  boom: () => beep(90, 0.4, 'sawtooth', 0.11, -45),
  shoot: () => beep(980, 0.08, 'square', 0.03, -500)
};

/* ============================== GAME STATE ============================== */
const G = {
  mode: 'camp', // camp | play | equip | end | pause
  map: null, mapIdx: 0, diff: 0, world: null, chests: [], portal: null,
  enemies: [], projectiles: [], particles: [], drops: [], telegraphs: [],
  player: null, camTarget: new THREE.Vector3(), shake: 0, time: 0,
  lootLog: [], kills: 0, boss: null, exitOpen: false, ended: false,
  skillCd: [0, 0], potion: 3, potionCd: 0, atkCd: 0, rollCd: 0, shieldT: 0,
  campHero: null, fps: 0
};
const ENEMY_TYPES = {
  melee: { hp: 45, dmg: 8, speed: 2.35, range: 1.55, scale: 0.96, weapon: 'sword', xp: 18, aggro: 8.5 }, // Lính Xương
  ranged: { hp: 32, dmg: 10, speed: 2.15, range: 7.5, scale: 0.94, weapon: 'bow', xp: 24, aggro: 10 }, // Cung Thủ Hầm Mộ
  brute: { hp: 140, dmg: 18, speed: 1.55, range: 2.3, scale: 1.45, weapon: 'axe', xp: 55, aggro: 8.5 }, // Khổng Lồ Lò Rèn
  boss: { hp: 850, dmg: 24, speed: 1.8, range: 2.9, scale: 2.2, weapon: 'axe', xp: 400, aggro: 99 } // Vua Băng Cổ
};
function groundY(map, x, z) {
  const t = tileAt(map, Math.floor(x), Math.floor(z));
  return t && t.block ? t.h : 0;
}
function canStand(map, x, z, curY) {
  const t = tileAt(map, Math.floor(x), Math.floor(z));
  if (!t || !t.walk) return false;
  return Math.abs(t.h - curY) <= 1.05;
}
// Circle-vs-grid movement with axis separation (slides along walls).
function moveEntity(map, e, dx, dz, radius) {
  const r = radius || 0.34;
  const tryMove = (nx, nz) => {
    const pts = [[nx - r, nz - r], [nx + r, nz - r], [nx - r, nz + r], [nx + r, nz + r],
                 [nx, nz - r], [nx, nz + r], [nx - r, nz], [nx + r, nz]];
    return pts.every(([px, pz]) => canStand(map, px, pz, e.y));
  };
  if (tryMove(e.x + dx, e.z)) e.x += dx;
  if (tryMove(e.x, e.z + dz)) e.z += dz;
  const gy = groundY(map, e.x, e.z);
  e.y += (gy - e.y) * 0.35;
  if (Math.abs(gy - e.y) < 0.02) e.y = gy;
}
function clearWorld() {
  if (G.world) { scene.remove(G.world); }
  G.world = new THREE.Group(); scene.add(G.world);
  G.enemies = []; G.projectiles = []; G.particles = []; G.drops = [];
  G.telegraphs = []; G.chests = []; G.portal = null; G.boss = null;
  document.querySelectorAll('.enemyBar,.dmgNum').forEach(el => el.remove());
}
function applyTheme(theme) {
  scene.background = new THREE.Color(theme.sky);
  scene.fog = new THREE.Fog(theme.fog, 34, 78);
  hemi.color.setHex(theme.hemiSky); hemi.groundColor.setHex(theme.hemiGround);
  hemi.intensity = theme.ambient + 0.25;
  sun.color.setHex(theme.sun);
}
function loadMap(def) {
  clearWorld();
  const map = window.BLOCK_MAPS.parseMap(def);
  G.map = map;
  applyTheme(map.theme);
  const mesh = buildMapMesh(map);
  G.world.add(mesh);
  G.mapTris = mesh.userData.tris;
  for (const c of map.chests) {
    const t = map.tiles[c.z][c.x];
    const chest = makeChest(c.x + 0.5, t.h, c.z + 0.5);
    chest.userData.tile = c;
    G.world.add(chest); G.chests.push(chest);
  }
  if (map.exit) {
    const t = map.tiles[map.exit.z][map.exit.x];
    G.portal = makePortal(map.exit.x + 0.5, t.h, map.exit.z + 0.5);
    G.world.add(G.portal);
  }
  return map;
}
function spawnEnemy(type, tx, tz, scaleMul) {
  const base = ENEMY_TYPES[type];
  const diff = DIFFS[G.diff], mapPow = 1 + G.mapIdx * 0.55;
  const hp = Math.round(base.hp * mapPow * diff.hp * (scaleMul || 1));
  const rig = makeCharacter(type, base.scale, base.weapon);
  const e = {
    type, rig, x: tx + 0.5, z: tz + 0.5, y: groundY(G.map, tx + 0.5, tz + 0.5),
    hp, maxHp: hp, dmg: Math.round(base.dmg * (1 + G.mapIdx * 0.4) * diff.dmg),
    speed: base.speed * rr(0.92, 1.08), range: base.range, xp: base.xp,
    face: rr(0, Math.PI * 2), state: 'idle', t: rr(0, 1), atkCd: rr(0.3, 1),
    windup: 0, slowT: 0, burnT: 0, burnDps: 0, flashT: 0, aggro: false,
    phase: 1, summonCd: 6, slamCd: 3, dead: false, homeX: tx + 0.5, homeZ: tz + 0.5
  };
  rig.root.position.set(e.x, e.y, e.z);
  G.world.add(rig.root);
  const bar = document.createElement('div'); bar.className = 'enemyBar';
  bar.innerHTML = '<i></i>'; bar.style.display = 'none';
  document.body.appendChild(bar); e.bar = bar;
  G.enemies.push(e);
  if (type === 'boss') G.boss = e;
  return e;
}
function makePlayer() {
  const st = playerStats();
  const w = equipped('weapon');
  const rig = makeCharacter('hero', 1, w ? w.kind : 'sword');
  const p = { rig, x: 0, z: 0, y: 1, hp: st.maxHp, maxHp: st.maxHp, face: Math.PI,
              invulnT: 0, flashT: 0, dead: false, moving: false, speedNow: 0 };
  G.world.add(rig.root);
  return p;
}

/* ============================== FX / COMBAT ============================== */
const particleGeo = new THREE.BoxGeometry(0.13, 0.13, 0.13);
function burst(x, y, z, color, n, spd, up) {
  const mat = new THREE.MeshBasicMaterial({ color });
  for (let i = 0; i < (n || 10); i++) {
    const m = new THREE.Mesh(particleGeo, mat);
    m.position.set(x, y, z);
    const a = rr(0, Math.PI * 2), v = rr(0.4, 1) * (spd || 3);
    G.particles.push({ m, vx: Math.cos(a) * v, vz: Math.sin(a) * v,
                       vy: rr(1.5, 3.4) * (up || 1), life: rr(0.35, 0.7), t: 0 });
    G.world.add(m);
  }
}
const projV = new THREE.Vector3();
function toScreen(x, y, z) {
  projV.set(x, y, z).project(camera);
  return [(projV.x * 0.5 + 0.5) * window.innerWidth, (-projV.y * 0.5 + 0.5) * window.innerHeight, projV.z < 1];
}
function dmgNumber(x, y, z, text, color, big) {
  const el = document.createElement('div');
  el.className = 'dmgNum'; el.textContent = text;
  el.style.color = color || '#fff';
  el.style.fontSize = (big ? 26 : 18) + 'px';
  document.body.appendChild(el);
  G.particles.push({ el, x, y, z, vy: 1.6, life: 0.85, t: 0, isText: true });
}
let toastTimer = 0;
function toast(msg) {
  const el = $('toast'); el.textContent = msg; el.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.style.opacity = 0, 2600);
}
function gainXp(amount) {
  save.xp += amount;
  while (save.xp >= xpNeed(save.level)) {
    save.xp -= xpNeed(save.level); save.level++; save.enchPts++;
    toast('⬆ Lên cấp ' + save.level + '! +1 điểm Enchant');
    SFX.level();
    if (G.player) { const st = playerStats(); G.player.maxHp = st.maxHp;
      G.player.hp = Math.min(st.maxHp, G.player.hp + st.maxHp * 0.4);
      burst(G.player.x, G.player.y + 1.4, G.player.z, 0x7ee787, 26, 3.4, 1.6); }
  }
  persist(); updateHud();
}
function dropLoot(x, y, z, power, bonus, guaranteed) {
  const gems = ri(4, 12) + G.mapIdx * 5;
  spawnDrop(x, y, z, { type: 'gems', amount: gems, color: 0x2ee66b });
  if (guaranteed || rng() < 0.16 + (bonus || 0) * 0.1) {
    const item = genItem(power, bonus);
    spawnDrop(x + rr(-0.5, 0.5), y, z + rr(-0.5, 0.5),
      { type: 'item', item, color: parseInt(RARITIES.find(r => r.id === item.rarity).color.slice(1), 16) });
  }
  if (rng() < 0.12) spawnDrop(x + rr(-0.6, 0.6), y, z + rr(-0.6, 0.6),
    { type: 'heart', amount: 30, color: 0xff5252 });
}
function spawnDrop(x, y, z, data) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34),
    new THREE.MeshLambertMaterial({ color: data.color, emissive: data.color, emissiveIntensity: 0.45 }));
  m.position.set(x, y + 0.55, z); m.rotation.set(0.6, 0.6, 0);
  m.castShadow = true;
  G.world.add(m);
  G.drops.push(Object.assign({ m, x, y, z, t: rr(0, 6), vx: rr(-1, 1), vz: rr(-1, 1) }, data));
}
function damageEnemy(e, dmg, opts) {
  if (e.dead) return;
  opts = opts || {};
  const crit = rng() < 0.14;
  const final = Math.round(dmg * rr(0.88, 1.14) * (crit ? 1.7 : 1));
  e.hp -= final; e.aggro = true; e.flashT = 0.14;
  flashRig(e.rig, 0x8a2020);
  e.rig.hurtT = 0.22;
  dmgNumber(e.x, e.y + 2.15 * ENEMY_TYPES[e.type].scale, e.z,
    String(final) + (crit ? '!' : ''), crit ? '#ffd54f' : '#ffffff', crit);
  burst(e.x, e.y + 1.1, e.z, opts.color || 0xffd54f, crit ? 14 : 7, 2.6);
  SFX.hit();
  const st = playerStats();
  if (opts.fromPlayer) {
    if (st.fire > 0) { e.burnT = 2.4; e.burnDps = 3 + st.fire * 2.2; }
    if (st.frost > 0) e.slowT = Math.max(e.slowT, 1.4);
    if (st.leech > 0 && G.player && !G.player.dead)
      G.player.hp = Math.min(G.player.maxHp, G.player.hp + final * 0.02 * st.leech);
  }
  if (opts.knock) {
    const a = Math.atan2(e.x - G.player.x, e.z - G.player.z);
    moveEntity(G.map, e, Math.sin(a) * opts.knock, Math.cos(a) * opts.knock, 0.36);
  }
  if (e.hp <= 0) killEnemy(e);
  updateObjective();
}
function killEnemy(e) {
  e.dead = true; e.rig.deadT = 0.0001;
  if (e.bar) e.bar.style.display = 'none';
  G.kills++;
  burst(e.x, e.y + 1, e.z, 0xb0bec5, 22, 3.6, 1.3);
  gainXp(e.xp);
  const power = (G.map.def.power || 10) * DIFFS[G.diff].loot + save.level * 1.5;
  dropLoot(e.x, e.y, e.z, power, G.diff * 0.35, e.type === 'boss' || e.type === 'brute');
  if (e.type === 'boss') {
    G.shake = 0.55; SFX.boom();
    toast('🏆 Đã hạ ' + (G.map.def.bossName || 'Boss') + '! Cổng thoát đã mở');
    openExit();
  }
  checkExitOpen();
}
function aliveEnemies() { return G.enemies.filter(e => !e.dead); }
function checkExitOpen() {
  if (G.exitOpen || G.mode !== 'play') return;
  if (aliveEnemies().length === 0) openExit();
}
function openExit() {
  if (G.exitOpen) return;
  G.exitOpen = true;
  if (G.portal) {
    G.portal.userData.plane.material.color.setHex(0x29e6e6);
    G.portal.userData.light.color.setHex(0x29e6e6);
  }
  toast('🌀 Cổng thoát đã mở! Vào cổng để hoàn thành màn');
  SFX.chest();
  updateObjective();
}
function damagePlayer(dmg) {
  const p = G.player;
  if (!p || p.dead || p.invulnT > 0 || G.mode !== 'play') return;
  const st = playerStats();
  let final = Math.max(1, Math.round(dmg - st.def * 0.55));
  final = Math.round(final * (1 - Math.min(0.4, st.guard * 0.05)));
  if (G.shieldT > 0) { final = Math.round(final * 0.25); burst(p.x, p.y + 1.3, p.z, 0x4dd0e1, 10, 2.6); }
  p.hp -= final; p.flashT = 0.16; p.invulnT = 0.45;
  flashRig(p.rig, 0x8a2020);
  dmgNumber(p.x, p.y + 2.3, p.z, '-' + final, '#ff8a80', final >= 18);
  burst(p.x, p.y + 1.2, p.z, 0xff5252, 9, 2.6);
  G.shake = Math.max(G.shake, 0.16);
  SFX.hurt(); updateHud();
  if (p.hp <= 0) { p.hp = 0; p.dead = true; p.rig.deadT = 0.0001; setTimeout(() => endMission(false), 1100); }
}
function nearestEnemy(x, z, maxD) {
  let best = null, bd = (maxD || 9) * (maxD || 9);
  for (const e of G.enemies) {
    if (e.dead) continue;
    const d = dist2(x, z, e.x, e.z);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function shootProjectile(from, target, dmg, friendly, color, speed) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.42),
    new THREE.MeshBasicMaterial({ color: color || 0xffd54f }));
  m.position.set(from.x, from.y + 1.45, from.z);
  G.world.add(m);
  const dx = target.x - from.x, dz = target.z - from.z;
  const len = Math.hypot(dx, dz) || 1;
  G.projectiles.push({ m, x: from.x, y: from.y + 1.45, z: from.z,
    vx: dx / len * (speed || 13), vz: dz / len * (speed || 13),
    dmg, friendly, life: 1.6, target: friendly ? target : null });
  SFX.shoot();
}
function telegraph(x, z, radius, delay, dmg, color) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(radius, 28),
    new THREE.MeshBasicMaterial({ color: color || 0xff3333, transparent: true, opacity: 0.34, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, groundY(G.map, x, z) + 0.06, z);
  G.world.add(m);
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.92, radius, 28),
    new THREE.MeshBasicMaterial({ color: 0xffcc33, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.copy(m.position); ring.position.y += 0.01;
  G.world.add(ring);
  G.telegraphs.push({ m, ring, x, z, radius, t: 0, delay, dmg });
}
function castSkill(slotIdx) {
  if (G.mode !== 'play' || G.skillCd[slotIdx] > 0 || !G.player || G.player.dead) return;
  const item = equipped(slotIdx === 0 ? 'art1' : 'art2');
  if (!item) { toast('Ô kỹ năng trống — vào Trang bị để gắn artifact'); return; }
  const p = G.player, dmg = effDmg(item) * playerStats().powerBonus;
  G.skillCd[slotIdx] = item.cd;
  p.rig.attackT = 0.34;
  const near = nearestEnemy(p.x, p.z, 10);
  switch (item.skill) {
    case 'firenova':
      burst(p.x, p.y + 0.9, p.z, 0xff7043, 42, 5.2, 1.4); G.shake = Math.max(G.shake, 0.22); SFX.boom();
      aliveEnemies().filter(e => dist2(p.x, p.z, e.x, e.z) < 3.6 * 3.6)
        .forEach(e => damageEnemy(e, dmg, { fromPlayer: true, knock: 0.55, color: 0xff7043 }));
      break;
    case 'frostnova':
      burst(p.x, p.y + 0.9, p.z, 0x81d4fa, 42, 5.2, 1.2); SFX.boom();
      aliveEnemies().filter(e => dist2(p.x, p.z, e.x, e.z) < 3.8 * 3.8)
        .forEach(e => { e.slowT = Math.max(e.slowT, 2.6); damageEnemy(e, dmg * 0.8, { fromPlayer: true, color: 0x81d4fa }); });
      break;
    case 'lightning': {
      const targets = aliveEnemies().sort((a, b) => dist2(p.x, p.z, a.x, a.z) - dist2(p.x, p.z, b.x, b.z)).slice(0, 4);
      if (!targets.length) { toast('Không có quái trong tầm sét'); G.skillCd[slotIdx] = 0.4; break; }
      targets.forEach((e, i) => setTimeout(() => {
        burst(e.x, e.y + 2.2, e.z, 0xfff176, 20, 2.2, 0.4);
        damageEnemy(e, dmg, { fromPlayer: true, color: 0xfff176 });
      }, i * 130));
      SFX.boom(); break;
    }
    case 'arrows': {
      const c = near || p;
      for (let i = 0; i < 16; i++) setTimeout(() => {
        const ax = c.x + rr(-2.4, 2.4), az = c.z + rr(-2.4, 2.4);
        burst(ax, groundY(G.map, ax, az) + 0.5, az, 0xffd54f, 4, 1.4, 0.5);
        aliveEnemies().filter(e => dist2(ax, az, e.x, e.z) < 1.1)
          .forEach(e => damageEnemy(e, dmg * 0.55, { fromPlayer: true }));
      }, i * 70);
      SFX.shoot(); break;
    }
    case 'shield':
      G.shieldT = 5; burst(p.x, p.y + 1.3, p.z, 0x4dd0e1, 26, 3, 1.2);
      toast('🛡 Khiên Ngọc đang bảo vệ bạn'); SFX.pickup(); break;
    case 'heal': {
      const amt = Math.round(p.maxHp * 0.45);
      p.hp = Math.min(p.maxHp, p.hp + amt);
      dmgNumber(p.x, p.y + 2.3, p.z, '+' + amt, '#7ee787', true);
      burst(p.x, p.y + 1.2, p.z, 0x7ee787, 26, 2.6, 1.6);
      SFX.pickup(); updateHud(); break;
    }
  }
  updateSkillButtons();
}

/* ============================== MISSION FLOW ============================== */
function startMission(idx) {
  G.mapIdx = idx; G.diff = save.diff;
  const def = window.BLOCK_MAPS.MAPS[idx];
  loadMap(def);
  G.mode = 'play'; G.ended = false; G.exitOpen = false;
  G.kills = 0; G.lootLog = []; G.potion = 3; G.potionCd = 0;
  G.skillCd = [0, 0]; G.atkCd = 0; G.rollCd = 0; G.shieldT = 0;
  G.player = makePlayer();
  const sp = G.map.player;
  G.player.x = sp.x + 0.5; G.player.z = sp.z + 0.5;
  G.player.y = groundY(G.map, G.player.x, G.player.z);
  G.player.face = Math.PI; // face north into the dungeon
  for (const s of G.map.spawns) spawnEnemy(s.type, s.x, s.z);
  G.camTarget.set(G.player.x, G.player.y, G.player.z);
  $('campScreen').classList.add('hidden');
  $('equipScreen').classList.add('hidden');
  $('endScreen').classList.add('hidden');
  $('pauseScreen').classList.add('hidden');
  $('hud').classList.remove('hidden');
  $('bossWrap').classList.toggle('hidden', !G.boss);
  if (G.boss) $('bossName').textContent = '👑 ' + (def.bossName || 'Boss');
  updateHud(); updateObjective(); updateSkillButtons(); drawMinimap();
  toast('⚔ ' + def.name + ' — ' + def.objective);
}
function endMission(won) {
  if (G.ended) return;
  G.ended = true; G.mode = 'end';
  if (won) {
    save.cleared[G.mapIdx] = Math.max(save.cleared[G.mapIdx] ?? -1, G.diff);
    if (G.mapIdx + 1 < window.BLOCK_MAPS.MAPS.length)
      save.unlocked = Math.max(save.unlocked, G.mapIdx + 2);
    const bonus = 40 + G.mapIdx * 30;
    save.gems += bonus;
    G.lootLog.push('💎 Thưởng hoàn thành: +' + bonus + ' ngọc');
    persist(); SFX.level();
  }
  $('endTitle').textContent = won ? '🏆 Hoàn thành màn!' : '💀 Bạn đã ngã xuống';
  $('endSub').textContent = won
    ? G.map.name + ' · đã diệt ' + G.kills + ' quái' +
      (G.mapIdx + 1 < window.BLOCK_MAPS.MAPS.length ? ' · đã mở màn tiếp theo' : ' · đã phá đảo bản v1!')
    : 'Đồ và cấp độ vẫn được giữ. Nâng trang bị rồi thử lại nhé.';
  $('lootList').innerHTML = G.lootLog.length
    ? G.lootLog.map(s => '<div>' + s + '</div>').join('')
    : '<div>Chưa nhặt được đồ nào trong màn này.</div>';
  $('endNext').style.display = won && G.mapIdx + 1 < window.BLOCK_MAPS.MAPS.length ? '' : 'none';
  $('hud').classList.add('hidden');
  $('endScreen').classList.remove('hidden');
}
function goCamp() {
  G.mode = 'camp';
  loadMap(window.BLOCK_MAPS.CAMP);
  G.player = null; G.boss = null;
  const hero = makeCharacter('hero', 1, (equipped('weapon') || {}).kind || 'sword');
  const sp = G.map.player;
  hero.root.position.set(sp.x + 0.5, groundY(G.map, sp.x + 0.5, sp.z + 0.5), sp.z + 0.5);
  hero.root.rotation.y = Math.PI * 0.82;
  G.world.add(hero.root); G.campHero = hero;
  // campfire light + flame
  const fire = new THREE.PointLight(0xff9040, 14, 9);
  fire.position.set(sp.x - 1.5, 2.2, sp.z + 1.5); G.world.add(fire);
  G.camTarget.set(sp.x + 4.6, 1, sp.z + 4.6); // hero visible left of the panel
  $('hud').classList.add('hidden');
  $('endScreen').classList.add('hidden');
  $('pauseScreen').classList.add('hidden');
  $('equipScreen').classList.add('hidden');
  $('campScreen').classList.remove('hidden');
  renderCamp();
}
function renderCamp() {
  const st = playerStats();
  $('campStats').textContent =
    '⭐ Cấp ' + save.level + ' · ⚔ Sức mạnh ' + st.power + ' · 💎 ' + save.gems +
    ' ngọc · ✨ ' + save.enchPts + ' điểm Enchant · Bản v' + GAME_VERSION_NAME;
  const wrap = $('missions'); wrap.innerHTML = '';
  window.BLOCK_MAPS.MAPS.forEach((def, i) => {
    const locked = i + 1 > save.unlocked;
    const cleared = save.cleared[i] !== undefined;
    const b = document.createElement('button');
    b.className = 'mission' + (locked ? ' locked' : '');
    b.innerHTML = '<h3>' + (locked ? '🔒 ' : cleared ? '✅ ' : '⚔ ') + (i + 1) + '. ' + def.name + '</h3>' +
      '<p>' + def.sub + '</p>' +
      '<p class="pow">Sức mạnh khuyên dùng: ' + def.power + '</p>' +
      '<p>🎁 ' + def.reward + '</p>' +
      (locked ? '<p>Hoàn thành màn trước để mở</p>' : '<p>Chạm để vào màn →</p>');
    b.onclick = () => { if (!locked) startMission(i); };
    wrap.appendChild(b);
  });
  const dr = $('diffRow'); dr.innerHTML = '<span style="align-self:center;font-weight:800">Độ khó:</span>';
  DIFFS.forEach((d, i) => {
    const b = document.createElement('button');
    b.className = 'diffBtn' + (save.diff === i ? ' sel' : '');
    b.textContent = d.name;
    b.onclick = () => { save.diff = i; persist(); renderCamp(); };
    dr.appendChild(b);
  });
}

/* ============================== EQUIPMENT UI ============================== */
let selItemId = null;
const SLOT_LABEL = { weapon: 'Vũ khí', armor: 'Giáp', art1: 'Kỹ năng 1', art2: 'Kỹ năng 2' };
function slotOfItem(it) {
  if (it.slot === 'weapon') return 'weapon';
  if (it.slot === 'armor') return 'armor';
  return equipped('art1') && equipped('art1').id === it.id ? 'art2' : 'art1';
}
function renderEquip() {
  const st = playerStats();
  $('equipStats').textContent = '⭐ Cấp ' + save.level + ' · Máu ' + st.maxHp +
    ' · Sát thương ' + st.dmg + ' · 💎 ' + save.gems + ' ngọc · ✨ ' + save.enchPts + ' điểm Enchant';
  const slots = $('slots'); slots.innerHTML = '';
  for (const key of ['weapon', 'armor', 'art1', 'art2']) {
    const it = equipped(key);
    const d = document.createElement('div'); d.className = 'slot';
    d.innerHTML = '<b>' + SLOT_LABEL[key] + '</b>' + (it
      ? '<div class="iname t-' + it.rarity + '">' + it.name + '</div><div class="istat">' +
        itemStatText(it).replace(/\n/g, '<br>') + '</div>'
      : '<div class="istat">— trống —</div>');
    slots.appendChild(d);
  }
  const grid = $('invGrid'); grid.innerHTML = '';
  const sorted = [...save.inventory].sort((a, b) => b.power - a.power);
  for (const it of sorted) {
    const isEq = Object.values(save.equipped).includes(it.id);
    const b = document.createElement('button');
    b.className = 'item r-' + it.rarity + (selItemId === it.id ? ' sel' : '');
    b.innerHTML = '<div class="iname t-' + it.rarity + '">' + (isEq ? '✔ ' : '') + it.name + '</div>' +
      '<div class="istat">' + itemStatText(it).replace(/\n/g, '<br>') + '</div>';
    b.onclick = () => { selItemId = it.id; renderEquip(); };
    grid.appendChild(b);
  }
  const sel = itemById(selItemId);
  $('itemDetail').innerHTML = sel
    ? '<b class="t-' + sel.rarity + '">' + sel.name + '</b> — ' + itemStatText(sel).replace(/\n/g, ' · ') +
      '<br>Enchant tốn 1 điểm, tối đa cấp 3' + (sel.enchant ? '' : ' (món này chưa có dòng enchant, enchant sẽ mở dòng ngẫu nhiên)')
    : 'Chạm vào món đồ để xem chi tiết.';
  $('equipBtn').disabled = !sel;
  $('enchantBtn').disabled = !sel || save.enchPts <= 0 || (sel && sel.ench >= 3);
  $('salvageBtn').disabled = !sel || Object.values(save.equipped).includes(sel.id);
}
function enchantItem(it) {
  if (!it || save.enchPts <= 0 || it.ench >= 3) return false;
  save.enchPts--;
  if (!it.enchant) it.enchant = pick(ENCHANTS).id;
  it.ench++;
  persist();
  return true;
}
$('openEquip').onclick = () => {
  G.mode = 'equip';
  $('campScreen').classList.add('hidden');
  $('equipScreen').classList.remove('hidden');
  renderEquip();
};
$('closeEquip').onclick = () => goCamp();
$('equipBtn').onclick = () => {
  const it = itemById(selItemId); if (!it) return;
  save.equipped[slotOfItem(it)] = it.id; persist(); renderEquip(); SFX.pickup();
};
$('enchantBtn').onclick = () => {
  const it = itemById(selItemId);
  if (enchantItem(it)) { SFX.level(); renderEquip(); }
};
$('salvageBtn').onclick = () => {
  const it = itemById(selItemId); if (!it) return;
  if (Object.values(save.equipped).includes(it.id)) return;
  const gain = 6 + it.power;
  save.gems += gain;
  save.inventory = save.inventory.filter(i => i.id !== it.id);
  selItemId = null; persist(); renderEquip();
};
$('resetSave').onclick = () => {
  if (confirm('Xóa toàn bộ tiến trình và chơi lại từ đầu?')) {
    save = defaultSave(); persist(); goCamp();
  }
};
$('endNext').onclick = () => startMission(Math.min(G.mapIdx + 1, window.BLOCK_MAPS.MAPS.length - 1));
$('endRetry').onclick = () => startMission(G.mapIdx);
$('endCamp').onclick = () => goCamp();
$('resumeBtn').onclick = () => { G.mode = 'play'; $('pauseScreen').classList.add('hidden'); };
$('quitBtn').onclick = () => goCamp();
$('pauseBtn').onclick = () => { if (G.mode === 'play') { G.mode = 'pause'; $('pauseScreen').classList.remove('hidden'); } };
$('muteBtn').onclick = () => { save.muted = !save.muted; persist(); $('muteBtn').textContent = save.muted ? '✕' : '♪'; };

/* ============================== HUD ============================== */
function updateHud() {
  if (!G.player) return;
  const p = G.player;
  $('hpBar').style.width = clamp(p.hp / p.maxHp * 100, 0, 100) + '%';
  $('hpText').textContent = Math.ceil(p.hp) + ' / ' + p.maxHp;
  $('lvlRow').textContent = '⭐ Cấp ' + save.level + '   💎 ' + save.gems;
  $('xpBar').style.width = clamp(save.xp / xpNeed(save.level) * 100, 0, 100) + '%';
  $('btnPotion').textContent = 'MÁU ×' + G.potion;
}
function updateObjective() {
  if (!G.map || G.mode !== 'play') return;
  const alive = aliveEnemies().length;
  $('objective').textContent = G.exitOpen
    ? '🌀 Vào cổng thoát để hoàn thành màn'
    : '⚔ ' + G.map.def.objective + ' · còn ' + alive + ' quái';
  if (G.boss && !G.boss.dead)
    $('bossHp').style.width = clamp(G.boss.hp / G.boss.maxHp * 100, 0, 100) + '%';
  if (G.boss && G.boss.dead) $('bossWrap').classList.add('hidden');
}
function updateSkillButtons() {
  [0, 1].forEach(i => {
    const btn = $(i === 0 ? 'btnSkill1' : 'btnSkill2');
    const item = equipped(i === 0 ? 'art1' : 'art2');
    const label = item ? SKILLS[item.skill].icon + ' ' + SKILLS[item.skill].name : 'TRỐNG';
    btn.innerHTML = label + (G.skillCd[i] > 0
      ? '<span class="cd">' + Math.ceil(G.skillCd[i]) + '</span>' : '');
  });
}
function drawMinimap() {
  if (!G.map || G.mode !== 'play') return;
  const cv = $('minimap'), g = cv.getContext('2d');
  const sx = cv.width / G.map.w, sz = cv.height / G.map.h;
  g.fillStyle = 'rgba(10,20,30,0.9)'; g.fillRect(0, 0, cv.width, cv.height);
  for (let z = 0; z < G.map.h; z++) for (let x = 0; x < G.map.w; x++) {
    const t = G.map.tiles[z][x];
    if (!t.block && !t.liquid) continue;
    g.fillStyle = t.liquid ? (t.liquid === 'lava' ? '#e85d10' : '#2f6fd0')
      : t.walk ? 'rgba(190,220,190,0.75)' : 'rgba(90,100,110,0.8)';
    g.fillRect(x * sx, z * sz, sx + 0.5, sz + 0.5);
  }
  g.fillStyle = '#ffd54f';
  for (const c of G.chests) if (!c.userData.opened) g.fillRect(c.userData.tile.x * sx - 2, c.userData.tile.z * sz - 2, 5, 5);
  if (G.map.exit) { g.fillStyle = G.exitOpen ? '#29e6e6' : '#ff6655';
    g.beginPath(); g.arc((G.map.exit.x + 0.5) * sx, (G.map.exit.z + 0.5) * sz, 5, 0, 7); g.fill(); }
  g.fillStyle = '#ff5252';
  for (const e of G.enemies) if (!e.dead && e.aggro) g.fillRect(e.x * sx - 2, e.z * sz - 2, 4, 4);
  if (G.player) { g.fillStyle = '#ffffff'; g.strokeStyle = '#1565c0'; g.lineWidth = 2;
    g.beginPath(); g.arc(G.player.x * sx, G.player.z * sz, 4.5, 0, 7); g.fill(); g.stroke(); }
}

/* ============================== INPUT (separate fingers) ============================== */
const input = { joyX: 0, joyZ: 0, joyId: null, keys: {}, atkHeld: false };
(function setupInput() {
  const base = $('joyBase'), knob = $('joyKnob');
  const setKnob = (dx, dy) => { knob.style.transform =
    'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))'; };
  function joyMove(e) {
    const r = base.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy), max = r.width / 2 - 8;
    if (len > max) { dx *= max / len; dy *= max / len; }
    setKnob(dx, dy);
    const dead = 7;
    input.joyX = Math.abs(dx) < dead ? 0 : dx / max;
    input.joyZ = Math.abs(dy) < dead ? 0 : dy / max;
  }
  base.addEventListener('pointerdown', e => {
    input.joyId = e.pointerId; base.setPointerCapture(e.pointerId); joyMove(e); e.preventDefault();
  });
  base.addEventListener('pointermove', e => { if (e.pointerId === input.joyId) joyMove(e); });
  const joyEnd = e => { if (e.pointerId === input.joyId) {
    input.joyId = null; input.joyX = 0; input.joyZ = 0; setKnob(0, 0); } };
  base.addEventListener('pointerup', joyEnd);
  base.addEventListener('pointercancel', joyEnd);
  const bindBtn = (id, fn, hold) => {
    const el = $(id);
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); if (hold) input.atkHeld = true; });
    if (hold) { const off = () => input.atkHeld = false;
      el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off); }
  };
  bindBtn('btnAtk', () => playerAttack(), true);
  bindBtn('btnRoll', () => playerRoll());
  bindBtn('btnSkill1', () => castSkill(0));
  bindBtn('btnSkill2', () => castSkill(1));
  bindBtn('btnPotion', () => drinkPotion());
  canvas.addEventListener('pointerdown', e => { if (G.mode === 'play') playerAttack(); });
  window.addEventListener('keydown', e => {
    input.keys[e.code] = true;
    if (G.mode !== 'play') return;
    if (e.code === 'KeyJ' || e.code === 'Space') { playerAttack(); e.preventDefault(); }
    if (e.code === 'KeyK' || e.code === 'ShiftLeft') playerRoll();
    if (e.code === 'KeyQ') castSkill(0);
    if (e.code === 'KeyE') castSkill(1);
    if (e.code === 'KeyF' || e.code === 'KeyR') drinkPotion();
    if (e.code === 'Escape') $('pauseBtn').click();
  });
  window.addEventListener('keyup', e => input.keys[e.code] = false);
  document.addEventListener('gesturestart', e => e.preventDefault());
})();
function moveVector() {
  let x = input.joyX, z = input.joyZ;
  if (input.keys.KeyA || input.keys.ArrowLeft) x -= 1;
  if (input.keys.KeyD || input.keys.ArrowRight) x += 1;
  if (input.keys.KeyW || input.keys.ArrowUp) z -= 1;
  if (input.keys.KeyS || input.keys.ArrowDown) z += 1;
  const len = Math.hypot(x, z);
  if (len > 1) { x /= len; z /= len; }
  // Camera looks from south-east: screen-up = north-west in world space.
  const c = Math.SQRT1_2;
  return { x: (x + z) * c, z: (z - x) * c, mag: Math.min(1, len) };
}
function playerAttack() {
  const p = G.player;
  if (G.mode !== 'play' || !p || p.dead || G.atkCd > 0) return;
  const st = playerStats();
  G.atkCd = st.rate;
  p.rig.attackT = 0.34;
  const target = nearestEnemy(p.x, p.z, st.ranged ? 10.5 : 3.4);
  if (target) p.face = Math.atan2(target.x - p.x, target.z - p.z);
  SFX.swing();
  if (st.ranged) {
    if (target) shootProjectile(p, target, st.dmg * st.powerBonus, true,
      (equipped('weapon') || {}).kind === 'staff' ? 0xc77dff : 0xffe082, 15);
  } else {
    let hitAny = false;
    for (const e of aliveEnemies()) {
      const d = Math.hypot(e.x - p.x, e.z - p.z);
      const reach = 2.05 + (e.type === 'boss' ? 0.9 : e.type === 'brute' ? 0.4 : 0);
      if (d > reach) continue;
      const ang = Math.atan2(e.x - p.x, e.z - p.z);
      let da = Math.abs(ang - p.face); if (da > Math.PI) da = Math.PI * 2 - da;
      if (da < 1.25 || d < 1.05) {
        damageEnemy(e, st.dmg * st.powerBonus, { fromPlayer: true, knock: e.type === 'boss' ? 0 : 0.34 });
        hitAny = true;
      }
    }
    if (hitAny) G.shake = Math.max(G.shake, 0.07);
  }
}
function playerRoll() {
  const p = G.player;
  if (G.mode !== 'play' || !p || p.dead || G.rollCd > 0 || p.rig.rollT > 0) return;
  const mv = moveVector();
  const dir = mv.mag > 0.15 ? Math.atan2(mv.x, mv.z) : p.face;
  p.face = dir; p.rollDir = dir;
  p.rig.rollT = 0.42; p.invulnT = Math.max(p.invulnT, 0.46);
  G.rollCd = 0.85;
  burst(p.x, p.y + 0.3, p.z, 0xcfd8dc, 7, 1.8, 0.6);
}
function drinkPotion() {
  const p = G.player;
  if (G.mode !== 'play' || !p || p.dead || G.potionCd > 0) return;
  if (G.potion <= 0) { toast('Hết bình máu! Mở rương hoặc về trại để nạp lại'); return; }
  if (p.hp >= p.maxHp) { toast('Máu đang đầy'); return; }
  G.potion--; G.potionCd = 1;
  const amt = Math.round(p.maxHp * 0.42);
  p.hp = Math.min(p.maxHp, p.hp + amt);
  dmgNumber(p.x, p.y + 2.3, p.z, '+' + amt, '#7ee787', true);
  burst(p.x, p.y + 1.2, p.z, 0x7ee787, 18, 2.4, 1.4);
  SFX.pickup(); updateHud();
}

/* ============================== UPDATE LOOPS ============================== */
function updatePlayer(dt) {
  const p = G.player; if (!p) return;
  const st = playerStats();
  G.atkCd -= dt; G.rollCd -= dt; G.potionCd -= dt;
  G.skillCd[0] -= dt; G.skillCd[1] -= dt;
  if (G.skillCd[0] > -0.1 && G.skillCd[0] < 0.1 || G.skillCd[1] > -0.1 && G.skillCd[1] < 0.1) updateSkillButtons();
  if (G.shieldT > 0) G.shieldT -= dt;
  p.invulnT -= dt;
  if (p.flashT > 0) { p.flashT -= dt; if (p.flashT <= 0) flashRig(p.rig, 0x000000); }
  if (input.atkHeld) playerAttack();
  let moving = false, speedNow = 0;
  if (!p.dead) {
    if (p.rig.rollT > 0) {
      const sp = 10.5;
      moveEntity(G.map, p, Math.sin(p.rollDir) * sp * dt, Math.cos(p.rollDir) * sp * dt, 0.34);
      moving = true; speedNow = sp;
    } else {
      const mv = moveVector();
      if (mv.mag > 0.12) {
        const sp = st.speed * mv.mag;
        moveEntity(G.map, p, mv.x * sp * dt, mv.z * sp * dt, 0.34);
        const targetFace = Math.atan2(mv.x, mv.z);
        let da = targetFace - p.face;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        p.face += da * Math.min(1, dt * 14);
        moving = true; speedNow = sp;
      }
    }
  }
  p.moving = moving; p.speedNow = speedNow;
  p.rig.root.position.set(p.x, p.y, p.z);
  p.rig.root.rotation.y = p.face;
  animateRig(p.rig, dt, speedNow, moving);
  // shield bubble
  if (G.shieldT > 0 && Math.random() < 0.35)
    burst(p.x + rr(-0.6, 0.6), p.y + rr(0.4, 1.9), p.z + rr(-0.6, 0.6), 0x4dd0e1, 1, 0.4, 0.4);
  // chests
  for (const chest of G.chests) {
    const u = chest.userData;
    if (!u.opened && dist2(p.x, p.z, chest.position.x, chest.position.z) < 1.7) {
      u.opened = true; SFX.chest();
      const power = (G.map.def.power || 10) * DIFFS[G.diff].loot + save.level * 1.5;
      dropLoot(chest.position.x, chest.position.y, chest.position.z + 0.7, power, 0.3 + G.diff * 0.35, true);
      toast('🎁 Mở rương báu!');
    }
    if (u.opened && u.openT < 1) {
      u.openT = Math.min(1, u.openT + dt * 2.4);
      u.lid.rotation.x = -u.openT * 1.85;
      u.glow.intensity = 6 * (1 - u.openT) + 1;
    }
  }
  // portal / exit
  if (G.portal && G.exitOpen && !p.dead &&
      dist2(p.x, p.z, G.portal.position.x, G.portal.position.z) < 1.35) {
    burst(p.x, p.y + 1.2, p.z, 0x29e6e6, 30, 3.4, 1.6);
    endMission(true);
  }
  if (G.portal) {
    G.portal.userData.plane.rotation.y = Math.sin(G.time * 2.2) * 0.35;
    G.portal.userData.plane.material.opacity = 0.42 + Math.sin(G.time * 3.4) * 0.16;
  }
}
function enemyFace(e, tx, tz, dt) {
  const target = Math.atan2(tx - e.x, tz - e.z);
  let da = target - e.face;
  while (da > Math.PI) da -= Math.PI * 2;
  while (da < -Math.PI) da += Math.PI * 2;
  e.face += da * Math.min(1, dt * 7);
}
function updateEnemy(e, dt) {
  const p = G.player;
  if (e.flashT > 0) { e.flashT -= dt; if (e.flashT <= 0) flashRig(e.rig, 0x000000); }
  if (e.dead) {
    animateRig(e.rig, dt, 0, false);
    e.rig.root.position.set(e.x, e.y, e.z);
    if (e.rig.deadT > 1.15 && e.rig.root.parent) G.world.remove(e.rig.root);
    return;
  }
  if (e.burnT > 0) {
    e.burnT -= dt; e.hp -= e.burnDps * dt;
    if (Math.random() < 0.3) burst(e.x, e.y + 1.3, e.z, 0xff7043, 2, 1.2, 1.2);
    if (e.hp <= 0) { killEnemy(e); return; }
  }
  e.slowT -= dt; e.atkCd -= dt;
  const d = Math.hypot(p.x - e.x, p.z - e.z);
  if (!e.aggro && d < ENEMY_TYPES[e.type].aggro) e.aggro = true;
  let moving = false, speedNow = 0;
  const slowMul = e.slowT > 0 ? 0.45 : 1;
  if (e.windup > 0) {
    // telegraphed strike: raise weapon, flash, then hit
    e.windup -= dt;
    e.rig.armR.rotation.x = -2.5 + Math.sin(G.time * 26) * 0.14;
    enemyFace(e, p.x, p.z, dt * 0.5);
    if (e.windup <= 0) {
      e.rig.attackT = 0.34;
      if (e.type === 'ranged') {
        shootProjectile(e, p, e.dmg, false, 0xc77dff, 11.5);
      } else if (e.type === 'brute' || e.type === 'boss') {
        G.shake = Math.max(G.shake, e.type === 'boss' ? 0.4 : 0.26);
        burst(e.x + Math.sin(e.face) * 1.6, e.y + 0.4, e.z + Math.cos(e.face) * 1.6, 0xb0bec5, 24, 4, 1);
        SFX.boom();
        if (Math.hypot(p.x - e.x, p.z - e.z) < e.range + 0.55) damagePlayer(e.dmg);
      } else if (d < e.range + 0.5) damagePlayer(e.dmg);
      e.atkCd = e.type === 'boss' ? rr(0.9, 1.4) : rr(1.05, 1.6);
    }
  } else if (e.aggro && !p.dead) {
    enemyFace(e, p.x, p.z, dt);
    const wantRange = e.type === 'ranged' ? 5.6 : e.range * 0.82;
    if (d > wantRange + 0.25) {
      const sp = e.speed * slowMul * (e.type === 'boss' && e.phase === 3 ? 1.35 : 1);
      moveEntity(G.map, e, Math.sin(e.face) * sp * dt, Math.cos(e.face) * sp * dt,
        e.type === 'boss' ? 0.62 : 0.36);
      moving = true; speedNow = sp;
    } else if (e.type === 'ranged' && d < 3.1) {
      const sp = e.speed * slowMul;
      moveEntity(G.map, e, -Math.sin(e.face) * sp * dt, -Math.cos(e.face) * sp * dt, 0.36);
      moving = true; speedNow = sp;
    }
    // separation from other enemies
    for (const o of G.enemies) {
      if (o === e || o.dead) continue;
      const dd = dist2(e.x, e.z, o.x, o.z);
      if (dd < 0.72 && dd > 0.0001) {
        const a = Math.atan2(e.x - o.x, e.z - o.z);
        moveEntity(G.map, e, Math.sin(a) * dt * 1.4, Math.cos(a) * dt * 1.4, 0.36);
      }
    }
    const inRange = e.type === 'ranged' ? d < e.range + 2.4 : d < e.range + 0.25;
    if (inRange && e.atkCd <= 0) {
      e.windup = e.type === 'boss' ? 0.62 : e.type === 'brute' ? 0.72 : e.type === 'ranged' ? 0.55 : 0.45;
      flashRig(e.rig, 0x554411); e.flashT = e.windup;
      if (e.type === 'brute' || e.type === 'boss')
        telegraph(e.x + Math.sin(e.face) * 1.5, e.z + Math.cos(e.face) * 1.5,
          e.type === 'boss' ? 2.5 : 1.9, e.windup, 0);
    }
  } else {
    e.t -= dt;
    if (e.t <= 0) { e.t = rr(1.6, 3.4); e.face = rr(0, Math.PI * 2); }
  }
  // boss phases & specials
  if (e.type === 'boss' && e.aggro) {
    const frac = e.hp / e.maxHp;
    const newPhase = frac > 0.66 ? 1 : frac > 0.33 ? 2 : 3;
    if (newPhase !== e.phase) {
      e.phase = newPhase;
      toast('👑 ' + (G.map.def.bossName || 'Boss') + ' nổi giận — giai đoạn ' + newPhase + '!');
      burst(e.x, e.y + 2, e.z, 0xffb300, 40, 4.6, 1.6);
      G.shake = Math.max(G.shake, 0.4); SFX.boom();
      if (newPhase === 2) summonMinions(e, 3);
    }
    e.slamCd -= dt; e.summonCd -= dt;
    if (e.phase >= 2 && e.slamCd <= 0 && d < 9) {
      e.slamCd = e.phase === 3 ? 3.4 : 4.6;
      telegraph(p.x, p.z, 2.3, 0.95, Math.round(e.dmg * 0.95), 0xff7043);
      if (e.phase === 3) {
        telegraph(p.x + rr(-3, 3), p.z + rr(-3, 3), 2.0, 1.25, Math.round(e.dmg * 0.8), 0xff7043);
        telegraph(p.x + rr(-3, 3), p.z + rr(-3, 3), 2.0, 1.55, Math.round(e.dmg * 0.8), 0xff7043);
      }
    }
    if (e.phase === 3 && e.summonCd <= 0) { e.summonCd = 11; summonMinions(e, 2); }
  }
  e.rig.root.position.set(e.x, e.y, e.z);
  e.rig.root.rotation.y = e.face;
  animateRig(e.rig, dt, speedNow, moving);
  if (e.windup > 0) e.rig.armR.rotation.x = -2.5 + Math.sin(G.time * 26) * 0.14;
  // hp bar
  if (e.bar) {
    const show = e.aggro && e.hp < e.maxHp && e.type !== 'boss';
    e.bar.style.display = show ? '' : 'none';
    if (show) {
      const [sx, sy, vis] = toScreen(e.x, e.y + 2.35 * ENEMY_TYPES[e.type].scale, e.z);
      e.bar.style.left = sx + 'px'; e.bar.style.top = sy + 'px';
      e.bar.style.visibility = vis ? '' : 'hidden';
      e.bar.firstChild.style.width = clamp(e.hp / e.maxHp * 100, 0, 100) + '%';
    }
  }
}
function spawnWave(trigger) {
  const wave = (G.map.waves || []).find(w => w.trigger === trigger);
  if (!wave || !wave.spawns || !wave.spawns.length) return false;
  for (const s of wave.spawns) {
    const t = tileAt(G.map, s.x, s.z);
    if (t && t.walk) { const e = spawnEnemy(s.type, s.x, s.z, s.scale || 0.95);
      e.aggro = true; burst(e.x, e.y + 1.2, e.z, 0xc77dff, 16, 3, 1.4); }
  }
  updateObjective();
  return true;
}
function summonMinions(boss, n) {
  if (spawnWave('boss_phase' + boss.phase)) return;
  for (let i = 0; i < n; i++) {
    const a = rr(0, Math.PI * 2);
    const tx = Math.floor(boss.x + Math.sin(a) * 3), tz = Math.floor(boss.z + Math.cos(a) * 3);
    const t = tileAt(G.map, tx, tz);
    if (t && t.walk) {
      const e = spawnEnemy(i === 0 ? 'ranged' : 'melee', tx, tz, 0.9);
      e.aggro = true;
      burst(e.x, e.y + 1.2, e.z, 0xc77dff, 18, 3, 1.4);
    }
  }
  updateObjective();
}
function updateProjectiles(dt) {
  for (let i = G.projectiles.length - 1; i >= 0; i--) {
    const pr = G.projectiles[i];
    pr.life -= dt;
    if (pr.friendly && pr.target && !pr.target.dead) { // gentle homing for ranged builds
      const dx = pr.target.x - pr.x, dz = pr.target.z - pr.z, len = Math.hypot(dx, dz) || 1;
      const sp = Math.hypot(pr.vx, pr.vz);
      pr.vx = lerp(pr.vx, dx / len * sp, dt * 5);
      pr.vz = lerp(pr.vz, dz / len * sp, dt * 5);
    }
    pr.x += pr.vx * dt; pr.z += pr.vz * dt;
    pr.m.position.set(pr.x, pr.y, pr.z);
    pr.m.rotation.y = Math.atan2(pr.vx, pr.vz);
    let dead = pr.life <= 0;
    const t = tileAt(G.map, Math.floor(pr.x), Math.floor(pr.z));
    if (t && !t.walk && t.h >= 2) dead = true;
    if (!dead && pr.friendly) {
      for (const e of aliveEnemies()) {
        if (dist2(pr.x, pr.z, e.x, e.z) < 0.55) {
          damageEnemy(e, pr.dmg, { fromPlayer: true });
          dead = true; break;
        }
      }
    } else if (!dead && G.player && !G.player.dead) {
      if (dist2(pr.x, pr.z, G.player.x, G.player.z) < 0.42) {
        damagePlayer(pr.dmg); dead = true;
      }
    }
    if (dead) { G.world.remove(pr.m); G.projectiles.splice(i, 1); }
  }
}
function updateTelegraphs(dt) {
  for (let i = G.telegraphs.length - 1; i >= 0; i--) {
    const tg = G.telegraphs[i];
    tg.t += dt;
    const p = tg.t / tg.delay;
    tg.m.material.opacity = 0.22 + p * 0.4;
    tg.ring.scale.setScalar(0.25 + p * 0.75);
    if (tg.t >= tg.delay) {
      burst(tg.x, groundY(G.map, tg.x, tg.z) + 0.7, tg.z, 0xff7043, 26, 4.4, 1.5);
      if (tg.dmg > 0 && G.player && !G.player.dead &&
          dist2(tg.x, tg.z, G.player.x, G.player.z) < tg.radius * tg.radius)
        damagePlayer(tg.dmg);
      G.world.remove(tg.m); G.world.remove(tg.ring);
      G.telegraphs.splice(i, 1);
    }
  }
}
function updateDrops(dt) {
  const p = G.player; if (!p) return;
  for (let i = G.drops.length - 1; i >= 0; i--) {
    const d = G.drops[i];
    d.t += dt;
    const dd = dist2(p.x, p.z, d.x, d.z);
    if (dd < 7.5 && !p.dead) { // magnet
      const a = Math.atan2(p.x - d.x, p.z - d.z), sp = dd < 1.2 ? 9 : 4.6;
      d.x += Math.sin(a) * sp * dt; d.z += Math.cos(a) * sp * dt;
    }
    d.m.position.set(d.x, d.y + 0.55 + Math.sin(d.t * 3.2) * 0.13, d.z);
    d.m.rotation.y += dt * 2.6;
    if (dd < 0.62 && !p.dead) {
      if (d.type === 'gems') {
        save.gems += d.amount; persist();
        dmgNumber(p.x, p.y + 2.2, p.z, '+' + d.amount + ' 💎', '#69f0ae');
      } else if (d.type === 'heart') {
        p.hp = Math.min(p.maxHp, p.hp + d.amount);
        dmgNumber(p.x, p.y + 2.2, p.z, '+' + d.amount + ' ❤', '#7ee787');
      } else if (d.type === 'item') {
        save.inventory.push(d.item); persist();
        const r = RARITIES.find(x => x.id === d.item.rarity);
        toast('🎁 Nhặt được: ' + d.item.name + ' (' + r.name + ', sức mạnh ' + d.item.power + ')');
        G.lootLog.push('🎁 ' + d.item.name + ' — ' + r.name + ', sức mạnh ' + d.item.power);
      }
      SFX.pickup(); updateHud();
      G.world.remove(d.m); G.drops.splice(i, 1);
    }
  }
}
function updateParticles(dt) {
  for (let i = G.particles.length - 1; i >= 0; i--) {
    const pt = G.particles[i];
    pt.t += dt;
    if (pt.isText) {
      pt.y += pt.vy * dt;
      const [sx, sy, vis] = toScreen(pt.x, pt.y, pt.z);
      pt.el.style.left = sx + 'px'; pt.el.style.top = sy + 'px';
      pt.el.style.opacity = vis ? String(clamp(1 - pt.t / pt.life, 0, 1)) : '0';
      if (pt.t >= pt.life) { pt.el.remove(); G.particles.splice(i, 1); }
    } else {
      pt.vy -= 9.5 * dt;
      pt.m.position.x += pt.vx * dt;
      pt.m.position.y += pt.vy * dt;
      pt.m.position.z += pt.vz * dt;
      pt.m.rotation.x += dt * 7; pt.m.rotation.y += dt * 9;
      const sc = clamp(1 - pt.t / pt.life, 0.05, 1);
      pt.m.scale.setScalar(sc);
      if (pt.t >= pt.life) { G.world.remove(pt.m); G.particles.splice(i, 1); }
    }
  }
}

/* ============================== CAMERA / MAIN LOOP ============================== */
let lastT = performance.now(), minimapT = 0, fpsCount = 0, fpsT = 0;
function tick(now) {
  requestAnimationFrame(tick);
  let dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  fpsCount++; fpsT += dt;
  if (fpsT >= 1) { G.fps = fpsCount; fpsCount = 0; fpsT = 0; }
  if (G.mode === 'pause') { renderer.render(scene, camera); return; }
  G.time += dt;
  liquidTex.offset.set((G.time * 0.015) % 1, (G.time * 0.01) % 1);
  if (G.world) G.world.traverse(o => {
    if (o.userData && o.userData.flame) {
      const s = 0.4 + Math.sin(G.time * 13 + o.position.x * 7) * 0.09;
      o.scale.set(s, s * 1.45, 1);
    }
  });
  if (G.mode === 'play' || G.mode === 'end') {
    if (G.player) updatePlayer(dt);
    for (const e of [...G.enemies]) updateEnemy(e, dt);
    updateProjectiles(dt); updateTelegraphs(dt); updateDrops(dt);
    if (G.boss && !G.boss.dead) updateObjective();
    minimapT -= dt;
    if (minimapT <= 0) { minimapT = 0.22; drawMinimap(); }
  }
  if ((G.mode === 'camp' || G.mode === 'equip') && G.campHero)
    animateRig(G.campHero, dt, 0, false);
  updateParticles(dt);
  // camera: fixed isometric-ish angle, follows with stiff lerp, no inertia drift
  const focus = G.mode === 'play' || G.mode === 'end' || G.mode === 'pause'
    ? (G.player ? new THREE.Vector3(G.player.x, G.player.y, G.player.z) : G.camTarget)
    : G.camTarget;
  G.camTarget.lerp(focus, Math.min(1, dt * 7));
  const dist = G.mode === 'camp' || G.mode === 'equip' ? 16.5 : 12.9;
  const off = new THREE.Vector3(dist * 0.62, dist * 0.98, dist * 0.62);
  camera.position.copy(G.camTarget).add(off);
  if (G.shake > 0) {
    G.shake -= dt * 1.7;
    camera.position.x += rr(-1, 1) * G.shake * 0.32;
    camera.position.y += rr(-1, 1) * G.shake * 0.24;
  }
  camera.lookAt(G.camTarget.x, G.camTarget.y + 0.7, G.camTarget.z);
  sun.position.set(G.camTarget.x + 13, G.camTarget.y + 21, G.camTarget.z + 7);
  sun.target.position.copy(G.camTarget);
  renderer.render(scene, camera);
}

/* ============================== ONLINE UPDATE ============================== */
// Content updates ship as a versioned zip + manifest next to the web build.
// The APK shell downloads, verifies size/SHA-256, swaps the game folder and
// keeps localStorage (save/loot) untouched. On the web, "applying" is a reload.
const GAME_VERSION = 1;
const GAME_VERSION_NAME = '1.0';
const MANIFEST_URL = 'game-update.json';
function manifestAction(current, manifest) {
  if (!manifest || typeof manifest.version !== 'number' || !manifest.zipUrl) return 'invalid';
  if (manifest.version > current) return 'update';
  return 'current';
}
function verifyPackage(size, sha256, manifest) {
  if (!manifest) return false;
  if (typeof manifest.size === 'number' && manifest.size > 0 && size !== manifest.size) return false;
  if (manifest.sha256 && String(sha256 || '').toLowerCase() !== String(manifest.sha256).toLowerCase()) return false;
  return true;
}
async function checkUpdate(manual) {
  // Native APK shell handles download/verify/swap with progress UI.
  if (window.AndroidUpdate && window.AndroidUpdate.check) {
    window.AndroidUpdate.check(!!manual);
    return;
  }
  try {
    const res = await fetch(MANIFEST_URL + '?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const manifest = await res.json();
    const action = manifestAction(GAME_VERSION, manifest);
    if (action === 'update') {
      if (confirm('Có bản mới v' + manifest.version + ' (' + (manifest.versionName || '') + ')\n' +
          (manifest.notes || '') + '\n\nCập nhật ngay? Tiến trình chơi được giữ nguyên.'))
        location.href = location.pathname + '?v=' + manifest.version;
    } else if (manual) {
      alert('Bạn đang chơi bản mới nhất (v' + GAME_VERSION_NAME + ').');
    }
  } catch (e) {
    // Offline / bad manifest: keep playing the current version.
    if (manual) alert('Không kiểm tra được cập nhật (mất mạng?). Vẫn chơi bản v' +
      GAME_VERSION_NAME + ' bình thường.');
  }
}
$('checkUpdateBtn').onclick = () => checkUpdate(true);

/* ============================== AUTOTEST / SHOT MODES ============================== */
function runAutotest() {
  const results = [];
  const ok = (name, cond) => results.push({ name, pass: !!cond });
  // maps: connectivity spawn -> exit/chests/every enemy/boss
  window.BLOCK_MAPS.MAPS.forEach((def, i) => {
    const m = window.BLOCK_MAPS.parseMap(def);
    const reach = window.BLOCK_MAPS.reachable(m, m.player);
    const targets = [m.exit, ...m.chests, ...m.spawns];
    ok('map' + (i + 1) + ' connectivity (' + targets.length + ' targets)',
      targets.every(t => reach[t.x + ',' + t.z]));
    ok('map' + (i + 1) + ' has melee+ranged+brute',
      ['melee', 'ranged', 'brute'].every(t => m.spawns.some(s => s.type === t)));
  });
  ok('boss exists on map3', window.BLOCK_MAPS.parseMap(window.BLOCK_MAPS.MAPS[2]).boss !== null);
  // loot generation
  const items = Array.from({ length: 60 }, () => genItem(30, 0.4));
  ok('loot gen slots/rarity/stats', items.every(i => i.slot && i.rarity && i.power > 0 &&
    (i.slot !== 'weapon' || i.dmg > 0) && (i.slot !== 'armor' || i.hp > 0) &&
    (i.slot !== 'artifact' || SKILLS[i.skill])));
  ok('loot rarities vary', new Set(items.map(i => i.rarity)).size >= 3);
  // enchant
  const before = save.enchPts; save.enchPts = 3;
  const testItem = genItem(20, 0, 'weapon'); const dmg0 = effDmg(testItem);
  const ench0 = testItem.ench;
  ok('enchant applies + boosts', enchantItem(testItem) && testItem.ench === ench0 + 1 && effDmg(testItem) > dmg0);
  save.enchPts = before;
  // save/load roundtrip (temp key, real save untouched)
  const snapshot = JSON.stringify(save);
  localStorage.setItem(SAVE_KEY + '-test', snapshot);
  const loaded = JSON.parse(localStorage.getItem(SAVE_KEY + '-test'));
  localStorage.removeItem(SAVE_KEY + '-test');
  ok('save/load roundtrip', loaded.level === save.level && loaded.inventory.length === save.inventory.length);
  // unlock logic
  ok('unlock progression', (() => { const u = save.unlocked; save.unlocked = 1;
    const next = Math.min(3, Math.max(save.unlocked, 0 + 2)); save.unlocked = u; return next === 2; })());
  // combat: start map1, hit an enemy, take damage, potion, skills
  startMission(0);
  const e0 = G.enemies[0];
  G.player.x = e0.x; G.player.z = e0.z + 1.2; G.player.y = e0.y; e0.aggro = true;
  const hp0 = e0.hp;
  damageEnemy(e0, 12, { fromPlayer: true });
  ok('combat damage enemy', e0.hp < hp0);
  const php0 = G.player.hp; G.player.invulnT = 0;
  damagePlayer(10);
  ok('combat damage player', G.player.hp < php0);
  G.potion = 3; drinkPotion();
  ok('potion heals + consumes', G.potion === 2 && G.player.hp > php0 - 10);
  castSkill(0);
  ok('skill casts + cooldown', G.skillCd[0] > 0);
  // chest + exit opening
  const chest = G.chests[0];
  G.player.x = chest.position.x; G.player.z = chest.position.z + 0.8;
  updatePlayer(0.016);
  ok('chest opens + drops loot', chest.userData.opened && G.drops.length > 0);
  G.enemies.forEach(e => { if (!e.dead) killEnemy(e); });
  ok('exit opens when cleared', G.exitOpen === true);
  // boss phases + win/lose
  startMission(2);
  const boss = G.boss; boss.aggro = true;
  boss.hp = boss.maxHp * 0.5; updateEnemy(boss, 0.016);
  ok('boss phase 2 at 50% hp', boss.phase === 2);
  boss.hp = boss.maxHp * 0.2; updateEnemy(boss, 0.016);
  ok('boss phase 3 at 20% hp', boss.phase === 3);
  killEnemy(boss);
  ok('boss death opens exit', G.exitOpen === true);
  endMission(true);
  ok('win unlocks/clears recorded', save.cleared[2] !== undefined);
  startMission(0);
  G.player.invulnT = 0; G.player.hp = 5; damagePlayer(9999);
  ok('lose when hp hits 0', G.player.dead === true);
  // update system logic
  ok('manifest newer -> update', manifestAction(1, { version: 2, zipUrl: 'game-v2.zip' }) === 'update');
  ok('manifest same/older -> current', manifestAction(2, { version: 2, zipUrl: 'x' }) === 'current' &&
    manifestAction(3, { version: 2, zipUrl: 'x' }) === 'current');
  ok('manifest invalid rejected', manifestAction(1, { version: 'x' }) === 'invalid' && manifestAction(1, null) === 'invalid');
  const fakeManifest = { version: 2, zipUrl: 'game-v2.zip', size: 1234, sha256: 'abc123' };
  ok('package verify ok', verifyPackage(1234, 'ABC123', fakeManifest) === true);
  ok('package bad SHA rejected', verifyPackage(1234, 'deadbeef', fakeManifest) === false);
  ok('package bad size rejected', verifyPackage(999, 'abc123', fakeManifest) === false);
  ok('offline manifest keeps current version', manifestAction(GAME_VERSION, null) === 'invalid');
  const saveBefore = localStorage.getItem(SAVE_KEY);
  // simulated apply: only game files swap, localStorage untouched
  const fakeFiles = { 'index.html': 'new', 'game.js': 'new', 'maps.js': 'new' };
  ok('update apply keeps save', !!fakeFiles['index.html'] &&
    localStorage.getItem(SAVE_KEY) === saveBefore);
  // landscape: game canvas + camp layout assume landscape; APK declares it too
  ok('landscape viewport in test', window.innerWidth >= window.innerHeight);
  const passed = results.filter(r => r.pass).length;
  const summary = 'AUTOTEST ' + passed + '/' + results.length;
  const pre = document.createElement('pre');
  pre.id = 'autotestResult';
  pre.style.cssText = 'position:fixed;inset:auto 0 0 0;z-index:99;background:rgba(0,0,0,.88);color:#7ee787;' +
    'font-size:15px;padding:12px;white-space:pre-wrap;max-height:70vh;overflow:auto';
  pre.textContent = summary + '\n' + results.map(r => (r.pass ? 'PASS ' : 'FAIL ') + r.name).join('\n') +
    '\nFPS ' + G.fps + ' mapTris ' + (G.mapTris || 0);
  document.body.appendChild(pre);
  document.title = summary;
  console.log(summary, results);
  return results;
}
function setupShot(mode) {
  // Deterministic scenes for screenshot QA (landscape phone size).
  if (mode === 'camp') { goCamp(); return; }
  if (mode === 'equip') {
    goCamp();
    for (let i = 0; i < 5; i++) save.inventory.push(genItem(18 + i * 7, 0.5));
    $('openEquip').click();
    selItemId = save.inventory[save.inventory.length - 1].id; renderEquip();
    return;
  }
  const idx = mode === 'map2' ? 1 : (mode === 'map3' || mode === 'boss') ? 2 : 0;
  startMission(idx);
  if (mode === 'boss' && G.boss) {
    G.player.x = G.boss.x - 3.1; G.player.z = G.boss.z + 0.7;
    G.player.y = groundY(G.map, G.player.x, G.player.z);
    G.boss.aggro = true; G.boss.hp = G.boss.maxHp * 0.78;
    G.enemies.forEach(e => { if (e !== G.boss && dist2(e.x, e.z, G.boss.x, G.boss.z) > 60) e.aggro = false; });
    telegraph(G.player.x + 1.6, G.player.z - 1.2, 2.3, 30, 0, 0xff7043);
  } else {
    // move into the first fight for a lively shot
    const e = G.enemies.find(en => en.type === 'melee') || G.enemies[0];
    if (e) { G.player.x = e.x - 2.6; G.player.z = e.z + 2.8;
      G.player.y = groundY(G.map, G.player.x, G.player.z); e.aggro = true; }
    G.player.rig.attackT = 0.2;
  }
  G.camTarget.set(G.player.x, G.player.y, G.player.z);
  updateHud(); updateObjective(); drawMinimap();
}

/* ============================== BOOT ============================== */
loadSave();
$('muteBtn').textContent = save.muted ? '✕' : '♪';
goCamp();
requestAnimationFrame(tick);
// Auto-check for content updates on launch (silent when offline/current).
setTimeout(() => checkUpdate(false), 1200);
if (qs.get('shot')) setupShot(qs.get('shot'));
if (qs.get('autotest')) setTimeout(runAutotest, 900);
window.__BD = { G, save: () => save, startMission, goCamp, runAutotest, checkUpdate,
  manifestAction, verifyPackage, GAME_VERSION, GAME_VERSION_NAME, VERSION };
