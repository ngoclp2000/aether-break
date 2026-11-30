import './styles.css';
import { SPRITES, DATA_URLS } from './sprites.js';
import { HEROES, WEAPONS, SKILLS } from './game-data.js';

import { createArena } from './arena.js';
import { COMBO, FOES, WAVES, inArc, segmentDistance } from './combat.js';

const profileKey = 'aether-break.profile.v1';
let profile = {};
try { profile = JSON.parse(localStorage.getItem(profileKey)) || {}; } catch {}
let gold = Number.isFinite(profile.gold) ? profile.gold : 1450, gem = 45, heroIdx = 0, selectedStage = 1;
const loadout = { w1: 'sword', w2: 'gun', s1: 'spin', s2: 'bolt' };
for (const slot of Object.keys(loadout)) {
  const items = slot.startsWith('w') ? WEAPONS : SKILLS;
  if (items.some(item => item.id === profile.loadout?.[slot])) loadout[slot] = profile.loadout[slot];
}
const EQUIPMENT_NOTES = {
  sword: 'Phản đòn chuẩn bằng đại kiếm gây gấp đôi sát thương.',
  daggers: 'Xung kích xuyên trúng quái giảm hồi chiêu lướt.',
  gun: 'Bắn thẳng theo hướng ngắm. Đạn dừng khi trúng mục tiêu.',
  spear: 'Tầm đánh xa nhất trong các vũ khí cận chiến.',
  spin: 'Quét quanh người và xuyên thế thủ.',
  bolt: 'Đánh vào vị trí đã khóa sau một nhịp báo trước.',
  fire: 'Hỏa cầu nổ khi chạm mục tiêu hoặc bay hết tầm.',
  heal: 'Hoàn thành niệm chiêu để hồi máu.',
};
let stance = profile.stance === 'guard' ? 'guard' : 'rush';
let heroXp = Number.isFinite(profile.heroXp) ? profile.heroXp : 0;
for (const item of [...WEAPONS, ...SKILLS]) {
  const level = profile.levels?.[item.id];
  if (!Number.isInteger(level) || level < 1 || level > 10) continue;
  item.lv = level;
  if (item.dmg) item.dmg += (level - 1) * 5;
}
function saveProfile() {
  try {
    localStorage.setItem(profileKey, JSON.stringify({
      gold, heroXp, stance, loadout, levels: Object.fromEntries([...WEAPONS, ...SKILLS].map(item => [item.id, item.lv])),
    }));
  } catch {}
}
function cycleStance() {
  stance = stance === 'rush' ? 'guard' : 'rush';
  saveProfile();
  renderLobby();
}

let armoryTab = 'w', inspectedId = 'sword', qsSlot = null;

// ==================== 3. SCREEN NAVIGATION ====================
function goScreen(scr) {
  // Update Dev Pill UI
  document.querySelectorAll('.scr-pill').forEach(b => {
    const active = b.dataset.scr === scr;
    b.className = `scr-pill px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer ${active ? 'bg-indigo-500 text-white' : 'bg-white/10 text-slate-300'}`;
  });

  // Hide combat & overlays by default
  document.getElementById('scr-combat').classList.add('hidden');
  document.getElementById('ov-draft').classList.add('hidden');
  document.getElementById('ov-pause').classList.add('hidden');
  document.getElementById('ov-result').classList.add('hidden');
  stopBattle();

  const isCombatGroup = ['combat', 'draft', 'pause', 'result'].includes(scr);
  document.getElementById('global-header').classList.toggle('hidden', isCombatGroup);
  document.getElementById('global-nav').classList.toggle('hidden', isCombatGroup);
  document.getElementById('app-body').classList.toggle('hidden', isCombatGroup);

  if (isCombatGroup) {
    document.getElementById('scr-combat').classList.remove('hidden');
    startBattle(scr === 'draft' ? 1 : selectedStage);
    if (scr === 'draft') { showDraft(); }
    if (scr === 'pause') { openPause(); }
    if (scr === 'result') {
      stopBattle();
      document.getElementById('res-reward').textContent = 'Xem trước kết quả';
      document.getElementById('res-sub').textContent = 'STAGE CLEARED';
      document.getElementById('res-sub').className = 'text-[10px] font-mono uppercase text-emerald-400';
      document.getElementById('res-title').textContent = 'CHIẾN THẮNG!';
      document.getElementById('ov-result').classList.remove('hidden');
    }
  } else {
    ['lobby', 'stages', 'armory', 'shop', 'rank'].forEach(id => {
      document.getElementById(`scr-${id}`).classList.toggle('hidden', id !== scr);
    });
    document.querySelectorAll('.nav-btn').forEach(n => {
      n.classList.toggle('text-indigo-400', n.dataset.nav === scr);
      n.classList.toggle('text-slate-500', n.dataset.nav !== scr);
    });
    if (scr === 'lobby') renderLobby();
    if (scr === 'armory') renderArmory();
    if (scr === 'shop') renderShop();
  }
  hydrateStaticSprites();
}

function hydrateStaticSprites() {
  document.querySelectorAll('img[data-sprite]').forEach(img => {
    img.src = DATA_URLS[img.dataset.sprite];
  });
  document.getElementById('hdr-avatar').src = DATA_URLS[HEROES[heroIdx].spr];
  document.getElementById('ui-gold').textContent = gold;
  document.getElementById('ui-gem').textContent = gem;
}

// ==================== 4. LOBBY, STAGES, ARMORY, SHOP ====================
function renderLobby() {
  document.getElementById('kael-stance').hidden = HEROES[heroIdx].id !== 'kael';
  document.getElementById('kael-stance').textContent = stance === 'rush' ? 'Kael · Xung kích ⇄' : 'Kael · Phản công ⇄';
  document.getElementById('hero-progression').textContent = `Cấp hành trình ${1 + Math.floor(heroXp / 100)}`;
  const h = HEROES[heroIdx];
  document.getElementById('lb-role').textContent = h.role;
  document.getElementById('lb-name').textContent = h.name;
  document.getElementById('lb-hero-img').src = DATA_URLS[h.spr];
  document.getElementById('lobby-glow').style.background = h.glow;
  document.getElementById('lb-hp').textContent = h.hp;
  document.getElementById('lb-atk').textContent = `+${Math.round((h.atk-1)*100)}%`;
  document.getElementById('lb-spd').textContent = h.spd;
  document.getElementById('lb-stage-num').textContent = `${selectedStage}-3`;

  const w1 = WEAPONS.find(x => x.id === loadout.w1);
  const w2 = WEAPONS.find(x => x.id === loadout.w2);
  const s1 = SKILLS.find(x => x.id === loadout.s1);
  const s2 = SKILLS.find(x => x.id === loadout.s2);
  document.getElementById('lb-w1-img').src = DATA_URLS[w1.spr]; document.getElementById('lb-w1-val').textContent = w1.dmg;
  document.getElementById('lb-w2-img').src = DATA_URLS[w2.spr]; document.getElementById('lb-w2-val').textContent = w2.dmg;
  document.getElementById('lb-s1-img').src = DATA_URLS[s1.spr]; document.getElementById('lb-s1-val').textContent = s1.cd+'s';
  document.getElementById('lb-s2-img').src = DATA_URLS[s2.spr]; document.getElementById('lb-s2-val').textContent = s2.cd+'s';
}

function cycleHero(d) { heroIdx = (heroIdx + d + HEROES.length) % HEROES.length; renderLobby(); hydrateStaticSprites(); }
function selectStage(n) { selectedStage = n; goScreen('lobby'); toast(`Đã chọn Stage ${n}`); }

function openQuickEquip(slot) {
  qsSlot = slot;
  const isW = slot.startsWith('w');
  const list = isW ? WEAPONS : SKILLS;
  document.getElementById('qs-grid').innerHTML = list.map(x => `
    <button onclick="pickQuick('${x.id}')" class="p-3 rounded-2xl bg-[#0B0E17] border-2 ${loadout[slot]===x.id ? 'border-indigo-400' : 'border-white/10'} flex items-center gap-3 text-left cursor-pointer">
      <img src="${DATA_URLS[x.spr]}" class="pixel w-9 h-9 rounded-lg" />
      <div><div class="text-xs font-bold">${x.name}</div><div class="text-[10px] font-mono text-slate-400">${isW ? 'DMG '+x.dmg : 'CD '+x.cd+'s'}</div></div>
    </button>`).join('');
  document.getElementById('quick-sheet').classList.remove('hidden');
}
function closeQuickSheet() { document.getElementById('quick-sheet').classList.add('hidden'); }
function pickQuick(id) { loadout[qsSlot] = id; saveProfile(); closeQuickSheet(); renderLobby(); }

function setArmoryTab(t) {
  armoryTab = t;
  inspectedId = t === 'w' ? WEAPONS[0].id : SKILLS[0].id;
  document.getElementById('tab-arm-w').className = `px-3 py-1 rounded-lg cursor-pointer ${t==='w' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`;
  document.getElementById('tab-arm-s').className = `px-3 py-1 rounded-lg cursor-pointer ${t==='s' ? 'bg-indigo-500 text-white' : 'text-slate-400'}`;
  renderArmory();
}

function renderArmory() {
  const list = armoryTab === 'w' ? WEAPONS : SKILLS;
  document.getElementById('armory-grid').innerHTML = list.map(x => `
    <button onclick="inspectItem('${x.id}')" class="aspect-square rounded-2xl bg-[#131826] border-2 ${inspectedId===x.id ? 'border-white' : x.rarity} flex flex-col items-center justify-center relative cursor-pointer">
      <img src="${DATA_URLS[x.spr]}" class="pixel w-10 h-10 rounded-lg" />
      <span class="text-[9px] font-mono font-bold text-slate-300 mt-0.5">LV.${x.lv}</span>
    </button>`).join('');
  const cur = list.find(x => x.id === inspectedId) || list[0];
  document.getElementById('insp-img').src = DATA_URLS[cur.spr];
  document.getElementById('insp-name').textContent = cur.name;
  document.getElementById('insp-lv').textContent = `LV.${cur.lv}`;
  const stats = armoryTab === 'w' ? `Sát thương ${cur.dmg} · Tầm ${cur.range}` : `Hồi chiêu ${cur.cd}s`;
  document.getElementById('insp-stat').textContent = `${stats}. ${EQUIPMENT_NOTES[cur.id]}`;
}
function inspectItem(id) { inspectedId = id; renderArmory(); }
function equipInspected(slot) {
  const key = (armoryTab === 'w' ? 'w' : 's') + slot;
  loadout[key] = inspectedId;
  saveProfile();
  toast(`Đã lắp vào Ô ${slot}!`);
}
function upgradeInspected() {
  if (gold < 200) return toast('Không đủ Vàng!');
  const list = armoryTab === 'w' ? WEAPONS : SKILLS;
  const item = list.find(x => x.id === inspectedId);
  if (item.lv >= 10) return toast('Đã đạt cấp tối đa!');
  gold -= 200;
  item.lv++;
  if (item.dmg) item.dmg += 5;
  saveProfile();
  hydrateStaticSprites();
  renderArmory();
  toast(`${item.name} lên LV.${item.lv}!`);
}

function renderShop() {
  const deals = [
    { spr: 'w_spear', name: 'Mảnh Thương Huyết Long', price: '250 🪙' },
    { spr: 's_fire', name: 'Sách Kỹ Năng Hỏa Cầu', price: '180 🪙' },
    { spr: 's_heal', name: 'Ngọc Hồi Phục Aether', price: '10 💎' }
  ];
  document.getElementById('shop-deals').innerHTML = deals.map(d => `
    <div onclick="toast('Đã mua ${d.name}!')" class="p-3 rounded-2xl bg-[#131826] border border-white/[0.08] flex items-center justify-between cursor-pointer active:scale-[0.98]">
      <div class="flex items-center gap-3"><img src="${DATA_URLS[d.spr]}" class="pixel w-10 h-10 rounded-xl bg-black/30 p-1"/><span class="text-xs font-bold">${d.name}</span></div>
      <span class="px-3 py-1.5 rounded-xl bg-white/10 font-mono text-[11px] font-bold text-amber-300">${d.price}</span>
    </div>`).join('');
}
function openChest(type) {
  if (type === 'gold' && gold >= 300) { gold -= 300; saveProfile(); hydrateStaticSprites(); toast('Nhận: Song Đao Bóng Đêm!'); }
  else if (type === 'gem' && gem >= 15) { gem -= 15; hydrateStaticSprites(); toast('Nhận: Đại Kiếm Mythic!'); }
  else toast('Không đủ tài nguyên!');
}
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(window._t); window._t = setTimeout(() => t.classList.add('hidden'), 1800);
}

// ==================== 5. COMBAT ENGINE WITH REAL PIXEL SPRITES ====================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
const arena = createArena();
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let st = null, raf = null, atkHold = false;
const keys = {}, joy = { active: false, vx: 0, vy: 0, sx: 0, sy: 0 };

function startBattle(startStage = 1) {
  stopBattle();
  const h = HEROES[heroIdx];
  const maxHp = h.hp + Math.min(50, 5 * Math.floor(heroXp / 100));
  st = {
    run: true, paused: false, stage: startStage, shake: 0, combo: 0, comboT: 0,
    p: { x: 200, y: 540, hp: maxHp, maxHp, spd: h.spd, atkMult: h.atk, hero: h, slot: 1, dashCd: 0, dashT: 0, dvx: 0, dvy: 0, s1Cd: 0, s2Cd: 0, ult: 0, inv: 0, fx: 1, fy: -1 },
    enemies: [], proj: [], slashes: [], texts: [],
    xp: 0, level: 1, goal: 32, kills: 0, draft: false, frozen: 0, clearTimer: 0,
    stance: h.id === 'kael' ? stance : null,
    buffs: { atk: 0, spd: 0 }, pauseMenu: false,

  };
  spawnWave(startStage);
  drawCombat();
  updateCombatHUD();
  raf = requestAnimationFrame(loop);
}
const tickMs = 1000 / 60;
let lastFrame = null, accumulated = 0;

function stopBattle() {
  if (st) st.run = false;
  cancelAnimationFrame(raf);
  lastFrame = null;
  accumulated = 0;
  atkHold = false;
}

function spawnWave(n) {
  st.stage = n;
  st.clearTimer = 0;
  st.proj = [];
  st.enemies = WAVES[n - 1].map((kind, i) => ({
    ...FOES[kind], kind, boss: kind === 'boss', maxHp: FOES[kind].hp,
    x: kind === 'boss' ? 200 : 65 + (i % 3) * 135,
    y: 170 + Math.floor(i / 3) * 115,
    cd: 20 + i * 12, flash: 0, facing: Math.PI / 2, attack: null,
  }));
  document.getElementById('c-boss-hud').classList.toggle('hidden', n !== 3);
}

function curW() { return WEAPONS.find(w => w.id === loadout['w' + st.p.slot]); }
function playable() { return st?.run && !st.paused; }
function swapWeapon() {
  if (!playable() || st.p.action) return;
  st.p.slot = 3 - st.p.slot;
  st.p.chain = 0;
}
function openPause() {
  if (!playable()) return;
  st.paused = st.pauseMenu = true;
  document.getElementById('ov-pause').classList.remove('hidden');
}
function resumeGame() {
  if (!st?.pauseMenu) return;
  st.paused = st.pauseMenu = false;
  document.getElementById('ov-pause').classList.add('hidden');
}
function showDraft() {
  st.paused = st.draft = true;
  document.getElementById('ov-draft').classList.remove('hidden');
}
function pickBuff(type) {
  if (!st?.draft) return;
  if (type === 'atk') st.buffs.atk++;
  if (type === 'spd') st.buffs.spd++;
  if (type === 'heal') {
    st.p.maxHp += 15;
    st.p.hp = Math.min(st.p.maxHp, st.p.hp + 60);
  }
  st.paused = st.draft = false;
  document.getElementById('ov-draft').classList.add('hidden');
}

function movement() {
  return joy.active ? { x: joy.vx, y: joy.vy } : {
    x: Number(!!keys.KeyD) - Number(!!keys.KeyA),
    y: Number(!!keys.KeyS) - Number(!!keys.KeyW),
  };
}
function nearestTarget(origin) {
  let target = null, distance = Infinity;
  for (const enemy of st.enemies) {
    const d = Math.hypot(enemy.x - origin.x, enemy.y - origin.y);
    if (enemy.hp > 0 && d < distance) { target = enemy; distance = d; }
  }
  return target;
}
function aim(p, maxDistance) {
  const direction = movement();
  if (Math.hypot(direction.x, direction.y) > 0.2) return Math.atan2(direction.y, direction.x);
  const target = nearestTarget(p);
  if (target && Math.hypot(target.x - p.x, target.y - p.y) <= maxDistance) {
    return Math.atan2(target.y - p.y, target.x - p.x);
  }
  return Math.atan2(p.fy, p.fx);
}
function beginAction(p, action) {
  p.action = { age: 0, targets: new Set(), ...action };
  p.fx = Math.cos(action.angle);
  p.fy = Math.sin(action.angle);
}
function triggerAtk() {
  if (!playable()) return;
  const p = st.p, w = curW();
  if (p.guard > 0 && !p.riposte) return;
  if (p.action) {
    if (p.action.age >= p.action.total - 6) p.buffer = 8;
    return;
  }
  if (p.dashT > 0) return;
  const combo = p.chain || 0;
  const timing = w.type === 'ranged'
    ? { windup: 5, active: 1, recovery: 11, arc: 0, power: 1, knockback: 0 }
    : COMBO[combo];
  const recovery = Math.max(5, timing.recovery + Math.round((w.cd - 22) / 2));
  const riposte = p.riposte > 0 && w.type === 'melee';
  beginAction(p, {
    ...timing, type: w.type, angle: aim(p, w.range + 36), range: w.range,
    total: timing.windup + timing.active + recovery,
    damage: w.dmg * p.atkMult * timing.power * (riposte ? (w.id === 'sword' ? 2 : 1.8) : 1),
    pierce: riposte || combo === 2, color: riposte ? '#7df9ff' : w.color,
  });
  if (riposte) { p.riposte = 0; p.guard = 0; }
  p.chain = w.type === 'melee' ? (combo + 1) % COMBO.length : 0;
  p.chainTime = 55;
}
function triggerSkill(slot) {
  if (!playable()) return;
  const p = st.p, key = slot === 1 ? 's1Cd' : 's2Cd';
  if (p[key] > 0 || p.guard > 0 || p.action || p.dashT > 0) return;
  const sk = SKILLS.find(item => item.id === loadout['s' + slot]);
  const target = nearestTarget(p);
  const angle = aim(p, 260);
  const targeted = sk.id === 'bolt' && target && Math.hypot(target.x - p.x, target.y - p.y) <= 240;
  const windup = { spin: 9, bolt: 16, fire: 12, heal: 20 }[sk.id];
  p[key] = Math.round(sk.cd * 60);
  beginAction(p, {
    type: sk.id, angle, windup, active: 1, total: windup + 13,
    radius: sk.id === 'spin' ? 101 : 64,
    center: targeted ? { x: target.x, y: target.y } : { x: p.x + Math.cos(angle) * 115, y: p.y + Math.sin(angle) * 115 },
    damage: (sk.id === 'spin' ? 68 : 79) * p.atkMult * (1 + (sk.lv - 1) * .12),
    heal: 38 + (sk.lv - 1) * 6, pierce: true, color: sk.color,
  });
}
function triggerDash() {
  if (!playable() || st.p.dashCd > 0) return;
  const p = st.p;
  if (p.action && p.action.age < p.action.windup + p.action.active) return;
  p.action = null;
  p.buffer = 0;
  if (st.stance === 'guard') {
    p.guard = 17;
    p.dashCd = Math.max(35, 65 - st.buffs.spd * 10);
    return;
  }
  const direction = movement();
  const angle = Math.hypot(direction.x, direction.y) > .1
    ? Math.atan2(direction.y, direction.x) : Math.atan2(p.fy, p.fx);
  p.dashCd = Math.max(24, 49 - st.buffs.spd * 8);
  p.dashT = 9;
  p.inv = Math.max(p.inv, 10);
  p.dvx = Math.cos(angle) * 12;
  p.dvy = Math.sin(angle) * 12;
  p.dashHits = new Set();
}
function triggerUlt() {
  if (!playable() || st.p.ult < 100 || st.p.guard > 0 || st.p.action || st.p.dashT > 0) return;
  const p = st.p;
  p.ult = 0;
  beginAction(p, { type: 'ult', angle: aim(p, 180), windup: 20, active: 1, total: 42,
    radius: 174, damage: 155 * p.atkMult, pierce: true, color: '#ff9b65' });
}
function spawnShot(origin, angle, speed, damage, color, life, extra = {}) {
  st.proj.push({ x: origin.x, y: origin.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    damage, color, life, ...extra });
}
function ring(origin, range, color) {
  st.slashes.push({ x: origin.x, y: origin.y, range, color, life: 18, max: 18, full: true });
}
function areaHit(origin, area, radius) {
  ring(origin, radius, area.color);
  for (const enemy of st.enemies) {
    if (Math.hypot(enemy.x - origin.x, enemy.y - origin.y) <= radius + enemy.size / 2) {
      hitEnemy(enemy, area.damage, origin, 10, area.pierce, area.type !== 'ult');
    }
  }
}
function stepAction(p) {
  const a = p.action;
  if (!a) return;
  a.age++;
  if (a.age === a.windup) {
    if (a.type === 'melee') st.slashes.push({ x: p.x, y: p.y, ang: a.angle, arc: a.arc,
      range: a.range, color: a.color, life: 9, max: 9 });
    if (a.type === 'ranged') spawnShot(p, a.angle, 11, a.damage, a.color, Math.ceil(a.range / 11));
    if (a.type === 'bolt') areaHit(a.center, a, a.radius);
    if (['spin', 'ult'].includes(a.type)) areaHit(p, a, a.radius);
    if (a.type === 'fire') spawnShot(p, a.angle, 8, a.damage, a.color, 27, { blast: true, pierce: true });
    if (a.type === 'heal') {
      p.hp = Math.min(p.maxHp, p.hp + a.heal);
      ring(p, 60, a.color);
    }
  }
  if (a.type === 'melee' && a.age >= a.windup && a.age < a.windup + a.active) {
    for (const enemy of st.enemies) {
      if (a.targets.has(enemy) || !inArc(p, enemy, a.angle, a.range, a.arc, enemy.size / 2)) continue;
      a.targets.add(enemy);
      hitEnemy(enemy, a.damage, p, a.knockback, a.pierce);
    }
  }
  if (a.age >= a.total) p.action = null;
}
function hitEnemy(enemy, raw, origin, force, pierce = false, charge = true) {
  if (enemy.hp <= 0) return;
  const shield = enemy.kind === 'guard' && !enemy.attack && enemy.cd <= 12 &&
    inArc(enemy, origin, enemy.facing, Infinity, 1);
  const damage = Math.round(raw * (1 + st.buffs.atk * .17) * (shield && !pierce ? .32 : 1));
  const direction = Math.atan2(enemy.y - origin.y, enemy.x - origin.x);
  enemy.hp -= damage;
  enemy.flash = 5;
  enemy.x = Math.max(25, Math.min(375, enemy.x + Math.cos(direction) * force));
  enemy.y = Math.max(95, Math.min(601, enemy.y + Math.sin(direction) * force));
  st.combo++;
  st.comboT = 100;
  st.shake = Math.max(st.shake, force > 10 ? 5 : 2);
  if (force > 10) st.frozen = 3;
  if (charge) st.p.ult = Math.min(100, st.p.ult + 9);
  st.texts.push({ x: enemy.x, y: enemy.y - 22, txt: shield && !pierce ? `Đỡ ${damage}` : damage,
    c: shield && !pierce ? '#98bdd4' : '#fff1cc', life: 32 });
}
function hurtPlayer(damage) {
  const p = st.p;
  if (p.inv || p.hp <= 0) return;
  if (p.guard > 0) {
    if (p.guard >= 10) {
      p.riposte = 125;
      p.inv = 12;
      p.dashCd = Math.min(p.dashCd, Math.max(15, 35 - st.buffs.spd * 5));
      st.frozen = 4;
      ring(p, 45, '#79ecf9');
      st.texts.push({ x: p.x, y: p.y - 30, txt: 'PHẢN ĐÒN', c: '#79ecf9', life: 40 });
      return;
    }
    damage = Math.ceil(damage * .35);
  }
  if (p.action?.type === 'heal' && p.action.age < p.action.windup) {
    p.action = null;
    p.buffer = 0;
  }
  p.hp = Math.max(0, p.hp - damage);
  p.inv = 25;
  st.shake = 6;
}
function stepEnemy(e, p) {
  e.flash = Math.max(0, e.flash - 1);
  if (e.cd > 0) e.cd--;
  const distance = Math.hypot(p.x - e.x, p.y - e.y);
  if (e.attack) {
    const attack = e.attack;
    if (--attack.time > 0) return;
    e.attack = null;
    e.cd = e.recovery;
    if (e.kind === 'caster') {
      spawnShot(e, attack.angle, 5, e.damage, '#c299ff', 75, { hostile: true });
    } else if (e.boss) {
      if (segmentDistance(p, e, attack.end) <= 29) hurtPlayer(e.damage);
      e.x = attack.end.x;
      e.y = attack.end.y;
    } else if (inArc(e, p, attack.angle, e.reach, .82, 13)) hurtPlayer(e.damage);
    return;
  }
  e.facing = Math.atan2(p.y - e.y, p.x - e.x);
  if (!e.cd && distance <= e.reach) {
    e.attack = { angle: e.facing, time: e.windup,
      end: { x: Math.max(28, Math.min(372, e.x + Math.cos(e.facing) * 180)),
        y: Math.max(96, Math.min(595, e.y + Math.sin(e.facing) * 180)) } };
    return;
  }
  if (e.cd > e.recovery / 2) return;
  const approach = e.kind === 'caster' ? (distance < 118 ? -1 : distance > 205 ? 1 : 0) : Number(distance > 30);
  e.x = Math.max(25, Math.min(375, e.x + Math.cos(e.facing) * e.speed * approach));
  e.y = Math.max(95, Math.min(601, e.y + Math.sin(e.facing) * e.speed * approach));
}
function stepProjectiles(p) {
  st.proj = st.proj.filter(shot => {
    const before = { x: shot.x, y: shot.y };
    shot.x += shot.vx;
    shot.y += shot.vy;
    shot.life--;
    if (shot.hostile) {
      if (segmentDistance(p, before, shot) > 16) return shot.life > 0;
      hurtPlayer(shot.damage);
      return false;
    }
    const target = st.enemies.find(e => e.hp > 0 && segmentDistance(e, before, shot) <= e.size / 2 + 4);
    if (shot.blast && (target || shot.life <= 0)) {
      areaHit(shot, shot, 69);
      return false;
    }
    if (target) hitEnemy(target, shot.damage, before, 5);
    return !target && shot.life > 0;
  });
}
function finishBattle(win) {
  st.run = false;
  const reward = st.kills * 9 + (win ? 120 : 0);
  gold += reward;
  heroXp += st.kills * 8 + (win ? 50 : 0);
  saveProfile();
  const subtitle = document.getElementById('res-sub');
  subtitle.textContent = win ? 'TRẠM PHONG ẤN' : 'RÚT KHỎI TRẠM';
  subtitle.className = win ? 'text-xs text-emerald-400' : 'text-xs text-rose-400';
  document.getElementById('res-title').textContent = win ? 'CHIẾN THẮNG!' : 'THẤT BẠI!';
  document.getElementById('res-reward').textContent =
    win && st.p.hero.id === 'kael' ? `+${reward} vàng · Sau cửa sắt: hai nhịp ngắn, một nhịp dài.` : `+${reward} vàng · ${st.kills} quái hạ gục`;
  document.getElementById('ov-result').classList.remove('hidden');
}
function stepBattle() {
  if (st.frozen > 0) { st.frozen--; return; }
  const p = st.p;
  for (const key of ['dashCd', 's1Cd', 's2Cd', 'inv', 'guard', 'riposte', 'chainTime', 'buffer']) {
    if (p[key] > 0) p[key]--;
  }
  if (!p.chainTime) p.chain = 0;
  st.shake *= .82;
  if (st.comboT > 0) st.comboT--; else st.combo = 0;
  if (!p.action && (atkHold || keys.KeyJ || p.buffer > 0)) {
    triggerAtk();
    if (p.action) p.buffer = 0;
  }
  const before = { x: p.x, y: p.y };
  const direction = movement();
  const length = Math.hypot(direction.x, direction.y);
  const dashing = p.dashT > 0;
  if (dashing) { p.x += p.dvx; p.y += p.dvy; p.dashT--; }
  else if (length > .1) {
    const speed = p.spd * (p.action || p.guard > 0 ? .36 : 1);
    p.x += direction.x * speed / Math.max(1, length);
    p.y += direction.y * speed / Math.max(1, length);
    if (!p.action) { p.fx = direction.x / length; p.fy = direction.y / length; }
  }
  p.x = Math.max(22, Math.min(378, p.x));
  p.y = Math.max(110, Math.min(606, p.y));
  if (dashing && st.stance === 'rush') {
    if (p.dashT % 3 === 0) ring(p, 21, '#62d9eb');
    for (const enemy of st.enemies) {
      if (p.dashHits.has(enemy) || segmentDistance(enemy, before, p) > enemy.size / 2 + 14) continue;
      p.dashHits.add(enemy);
      hitEnemy(enemy, 22 + st.buffs.spd * 8, before, 5, true);
      if (curW().id === 'daggers') p.dashCd = Math.max(15, p.dashCd - 6);
    }
  }
  stepAction(p);
  stepProjectiles(p);
  for (const enemy of st.enemies) {
    if (enemy.hp > 0) stepEnemy(enemy, p);
    else { st.kills++; st.xp += enemy.xp; }
  }
  st.enemies = st.enemies.filter(e => e.hp > 0);
  st.slashes = st.slashes.filter(s => --s.life > 0);
  st.texts = st.texts.filter(t => { t.y -= .65; return --t.life > 0; });
  if (p.hp <= 0) { finishBattle(false); return; }
  if (st.enemies.length === 0 && st.stage === 3) { finishBattle(true); return; }
  if (st.xp >= st.goal) {
    st.xp -= st.goal;
    st.level++;
    st.goal += 15;
    showDraft();
  } else if (!st.enemies.length && ++st.clearTimer >= 48) {
    spawnWave(st.stage + 1);
  }
}
function loop(now) {
  if (!st?.run) return;
  accumulated += Math.min(100, now - (lastFrame ?? now));
  lastFrame = now;
  while (accumulated >= tickMs) {
    accumulated -= tickMs;
    if (playable()) stepBattle();
  }
  drawCombat();
  updateCombatHUD();
  if (st.run) raf = requestAnimationFrame(loop);
}

function drawCombat() {
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (!motion.matches && st.shake > 0.4) ctx.translate((Math.random()-0.5)*st.shake, (Math.random()-0.5)*st.shake);
  ctx.drawImage(arena, 0, 0);
  for (const enemy of st.enemies) {
    if (!enemy.attack) continue;
    const { angle, end, time } = enemy.attack;
    ctx.save();
    ctx.globalAlpha = .23 + .36 * (1 - time / enemy.windup);
    ctx.fillStyle = ctx.strokeStyle = enemy.kind === 'caster' ? '#c299ff' : '#ff725e';
    ctx.beginPath();
    ctx.moveTo(enemy.x, enemy.y);
    if (enemy.boss || enemy.kind === 'caster') {
      ctx.lineWidth = enemy.boss ? 58 : 5;
      ctx.lineTo(enemy.boss ? end.x : enemy.x + Math.cos(angle) * enemy.reach,
        enemy.boss ? end.y : enemy.y + Math.sin(angle) * enemy.reach);
      ctx.stroke();
    } else {
      ctx.arc(enemy.x, enemy.y, enemy.reach, angle - .82, angle + .82);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  st.slashes.forEach(s => {
    ctx.save(); ctx.globalAlpha = s.life/s.max; ctx.strokeStyle = s.color; ctx.lineWidth = s.full ? 5 : 10;
    ctx.beginPath();
    if (s.full) ctx.arc(s.x, s.y, s.range*(1-s.life/s.max*0.3), 0, Math.PI*2);
    else ctx.arc(s.x, s.y, s.range, s.ang-s.arc, s.ang+s.arc);
    ctx.stroke(); ctx.restore();
  });

  // Render Pixel Monsters
  st.enemies.forEach(e => {
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(e.x-e.size/2, e.y+e.size/2-4, e.size, 6);
    ctx.save();
    if (e.flash > 0) ctx.filter = 'brightness(2.2)';
    else if (e.kind === 'caster') ctx.filter = 'hue-rotate(100deg) saturate(1.5)';
    ctx.drawImage(SPRITES[e.spr], Math.round(e.x-e.size/2), Math.round(e.y-e.size/2), e.size, e.size);
    ctx.restore();
    if (e.kind === 'guard' && !e.attack && e.cd <= 12) {
      ctx.strokeStyle = '#86b5cb';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size / 2 + 3, e.facing - 1, e.facing + 1);
      ctx.stroke();
    }
    if (!e.boss) {
      ctx.fillStyle = '#181425'; ctx.fillRect(e.x-14, e.y-e.size/2-7, 28, 4);
      ctx.fillStyle = '#e43b44'; ctx.fillRect(e.x-14, e.y-e.size/2-7, 28*(e.hp/e.maxHp), 4);
    }
  });

  // Render Pixel Hero + Held Weapon
  const p = st.p;
  if (p.action && p.action.age < p.action.windup) {
    const action = p.action;
    const center = action.type === 'bolt' ? action.center : p;
    ctx.strokeStyle = action.color;
    ctx.globalAlpha = .35 + .45 * action.age / action.windup;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (action.radius) ctx.arc(center.x, center.y, action.radius, 0, Math.PI * 2);
    else ctx.arc(p.x, p.y, 26, action.angle - .35, action.angle + .35);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  if (p.guard > 0 || p.riposte > 0) {
    ctx.strokeStyle = '#80eee8';
    ctx.lineWidth = p.guard >= 10 ? 4 : 2;
    ctx.strokeRect(p.x - 20, p.y - 21, 40, 42);
  }
  if (p.inv % 4 < 2 || p.dashT > 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(p.x-14, p.y+12, 28, 6);
    ctx.drawImage(SPRITES[p.hero.spr], p.x-18, p.y-18, 36, 36);
    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y));
    ctx.rotate(p.action?.angle ?? Math.atan2(p.fy, p.fx));
    ctx.drawImage(SPRITES[curW().spr], 9, -11, 22, 22);
    ctx.restore();
  }

  st.proj.forEach(pr => { ctx.fillStyle = pr.color; ctx.fillRect(pr.x-4, pr.y-4, 8, 8); });
  ctx.font = 'bold 13px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
  st.texts.forEach(t => { ctx.fillStyle = t.c; ctx.fillText(t.txt, t.x, t.y); });
  ctx.restore();
}

function updateCombatHUD() {
  const p = st.p, w = curW();
  document.getElementById('run-xp').style.width = `${Math.min(1, st.xp / st.goal) * 100}%`;
  document.getElementById('run-level').textContent = `Cấp trận ${st.level}`;
  document.getElementById('dash-label').textContent = st.stance === 'guard' ? 'ĐỠ' : 'LƯỚT';
  document.getElementById('c-name').textContent = p.hero.name;
  document.getElementById('c-hp-txt').textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
  document.getElementById('c-hp-bar').style.width = `${(p.hp/p.maxHp)*100}%`;
  document.getElementById('c-ult-bar').style.width = `${p.ult}%`;
  document.getElementById('c-stage').textContent = `${st.stage}/3`;

  const ub = document.getElementById('c-ult-btn');
  ub.classList.toggle('opacity-45', p.ult < 100);
  ub.classList.toggle('border-amber-400', p.ult >= 100);

  const cmb = document.getElementById('c-combo');
  if (st.combo > 1) { cmb.classList.remove('hidden'); cmb.textContent = `${st.combo}x`; } else cmb.classList.add('hidden');

  const boss = st.enemies.find(e => e.boss);
  if (boss) {
    document.getElementById('c-boss-txt').textContent = Math.max(0, Math.ceil(boss.hp));
    document.getElementById('c-boss-bar').style.width = `${Math.max(0, boss.hp/boss.maxHp)*100}%`;
  }

  document.getElementById('c-w-img').src = DATA_URLS[w.spr];
  document.getElementById('c-atk-img').src = DATA_URLS[w.spr];
  document.getElementById('c-s1-img').src = DATA_URLS[SKILLS.find(s => s.id === loadout.s1).spr];
  document.getElementById('c-s2-img').src = DATA_URLS[SKILLS.find(s => s.id === loadout.s2).spr];

  const cd = (id, f) => { const el = document.getElementById(id); if (f>0){ el.classList.remove('hidden'); el.textContent=(f/60).toFixed(1); } else el.classList.add('hidden'); };
  cd('cd-s1', p.s1Cd); cd('cd-s2', p.s2Cd); cd('cd-dash', p.dashCd);
}

// ==================== 6. INPUTS ====================
const jz = document.getElementById('joy-zone'), jk = document.getElementById('joy-knob');
jz.addEventListener('pointerdown', e => {
  jz.setPointerCapture(e.pointerId);
  const r = document.getElementById('joy-base').getBoundingClientRect();
  joy.active = true; joy.sx = r.left + r.width/2; joy.sy = r.top + r.height/2;
  moveJ(e.clientX, e.clientY);
});
jz.addEventListener('pointermove', e => { if (joy.active) moveJ(e.clientX, e.clientY); });
function resetJoystick() {
  joy.active = false;
  joy.vx = 0;
  joy.vy = 0;
  jk.style.transform = 'translate(0,0)';
}
jz.addEventListener('lostpointercapture', resetJoystick);
function moveJ(cx, cy) {
  let dx = cx - joy.sx, dy = cy - joy.sy, d = Math.hypot(dx, dy);
  if (d > 36) { dx = (dx/d)*36; dy = (dy/d)*36; }
  jk.style.transform = `translate(${dx}px,${dy}px)`;
  joy.vx = dx/36; joy.vy = dy/36;
}
const ab = document.getElementById('btn-atk');
ab.addEventListener('pointerdown', event => {
  ab.setPointerCapture(event.pointerId);
  atkHold = true;
  triggerAtk();
});
ab.addEventListener('lostpointercapture', () => atkHold = false);
ab.addEventListener('click', event => { if (!event.detail) triggerAtk(); });
ab.addEventListener('pointerup', () => atkHold = false);
ab.addEventListener('pointerleave', () => atkHold = false);
ab.addEventListener('pointercancel', () => atkHold = false);

window.addEventListener('keydown', e => {
  if (!st?.run) return;
  keys[e.code] = true;
  if (e.code === 'Space') e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Escape') st.pauseMenu ? resumeGame() : openPause();
  if (e.code === 'Space') triggerDash();
  if (e.code === 'KeyE') triggerSkill(1);
  if (e.code === 'KeyR') triggerSkill(2);
  if (e.code === 'KeyQ') swapWeapon();
  if (e.code === 'KeyF') triggerUlt();
});
window.addEventListener('keyup', e => keys[e.code] = false);
window.addEventListener('blur', () => {
  for (const code of Object.keys(keys)) delete keys[code];
  atkHold = false;
  resetJoystick();
});

// Handlers shared by the template and its dynamically rendered controls.
Object.assign(window, {
  closeQuickSheet,
  cycleHero,
  cycleStance,
  equipInspected,
  goScreen,
  inspectItem,
  openChest,
  openPause,
  openQuickEquip,
  pickBuff,
  pickQuick,
  resumeGame,
  selectStage,
  setArmoryTab,
  swapWeapon,
  toast,
  triggerDash,
  triggerSkill,
  triggerUlt,
  upgradeInspected,
});

goScreen('lobby');
