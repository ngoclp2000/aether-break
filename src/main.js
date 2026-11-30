import './styles.css';
import { SPRITES, DATA_URLS } from './sprites.js';
import { HEROES, WEAPONS, SKILLS } from './game-data.js';

let gold = 1450, gem = 45, heroIdx = 0, selectedStage = 1;
const loadout = { w1: 'sword', w2: 'gun', s1: 'spin', s2: 'bolt' };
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
    if (scr === 'draft') { st.paused = true; document.getElementById('ov-draft').classList.remove('hidden'); }
    if (scr === 'pause') { st.paused = true; document.getElementById('ov-pause').classList.remove('hidden'); }
    if (scr === 'result') {
      stopBattle();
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
function pickQuick(id) { loadout[qsSlot] = id; closeQuickSheet(); renderLobby(); }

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
  document.getElementById('insp-stat').textContent = armoryTab==='w' ? `DMG ${cur.dmg} • Range ${cur.range}` : `Cooldown ${cur.cd}s`;
}
function inspectItem(id) { inspectedId = id; renderArmory(); }
function equipInspected(slot) {
  const key = (armoryTab === 'w' ? 'w' : 's') + slot;
  loadout[key] = inspectedId;
  toast(`Đã lắp vào Ô ${slot}!`);
}
function upgradeInspected() {
  if (gold < 200) return toast('Không đủ Vàng!');
  gold -= 200;
  const list = armoryTab === 'w' ? WEAPONS : SKILLS;
  const item = list.find(x => x.id === inspectedId);
  item.lv++;
  if (item.dmg) item.dmg += 5;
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
  if (type === 'gold' && gold >= 300) { gold -= 300; hydrateStaticSprites(); toast('Nhận: Song Đao Bóng Đêm!'); }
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
let st = null, raf = null, atkHold = false;
const keys = {}, joy = { active: false, vx: 0, vy: 0, sx: 0, sy: 0 };

function startBattle(startStage = 1) {
  stopBattle();
  const h = HEROES[heroIdx];
  st = {
    run: true, paused: false, stage: startStage, shake: 0, combo: 0, comboT: 0,
    p: { x: 200, y: 540, hp: h.hp, maxHp: h.hp, spd: h.spd, atkMult: h.atk, hero: h, slot: 1, atkCd: 0, dashCd: 0, dashT: 0, dvx: 0, dvy: 0, s1Cd: 0, s2Cd: 0, ult: 0, inv: 0, fx: 1, fy: -1 },
    enemies: [], proj: [], slashes: [], texts: []
  };
  spawnWave(startStage);
  loop();
}
function stopBattle() { if (st) st.run = false; if (raf) cancelAnimationFrame(raf); }

function spawnWave(n) {
  st.stage = n; st.enemies = [];
  document.getElementById('c-boss-hud').classList.toggle('hidden', n !== 3);
  if (n < 3) {
    for (let i = 0; i < 3 + n * 2; i++) {
      const skel = n === 2 || i % 2 === 1;
      st.enemies.push({ x: 55+Math.random()*290, y: 110+Math.random()*180, size: 32, spr: skel?'m_skel':'m_slime', hp: skel?85:55, maxHp: skel?85:55, spd: skel?1.6:1.9, dmg: 12, flash: 0, cd: 0, boss: false });
    }
  } else {
    st.enemies.push({ x: 200, y: 170, size: 72, spr: 'm_boss', hp: 550, maxHp: 550, spd: 1.65, dmg: 24, flash: 0, cd: 30, boss: true });
  }
}

function curW() { return WEAPONS.find(w => w.id === (st.p.slot === 1 ? loadout.w1 : loadout.w2)); }
function swapWeapon() { if (st) st.p.slot = st.p.slot === 1 ? 2 : 1; }
function openPause() { if (st) { st.paused = true; document.getElementById('ov-pause').classList.remove('hidden'); } }
function resumeGame() { if (st) { st.paused = false; document.getElementById('ov-pause').classList.add('hidden'); } }
function pickBuff(type) {
  if (!st) return;
  if (type === 'atk') st.p.atkMult += 0.3;
  if (type === 'spd') st.p.spd += 1.0;
  if (type === 'heal') st.p.hp = Math.min(st.p.maxHp, st.p.hp + 60);
  document.getElementById('ov-draft').classList.add('hidden');
  st.paused = false;
  spawnWave(st.stage + 1);
}

function nearestAng() {
  const p = st.p; if (!st.enemies.length) return Math.atan2(p.fy, p.fx);
  let b = st.enemies[0], min = 9e9;
  st.enemies.forEach(e => { const d = Math.hypot(e.x-p.x, e.y-p.y); if (d < min) { min = d; b = e; } });
  return Math.atan2(b.y - p.y, b.x - p.x);
}

function triggerAtk() {
  if (!st || !st.run || st.paused || st.p.atkCd > 0) return;
  const p = st.p, w = curW(); p.atkCd = w.cd;
  const ang = nearestAng();
  if (w.type === 'ranged') {
    st.proj.push({ x: p.x, y: p.y, vx: Math.cos(ang)*11, vy: Math.sin(ang)*11, dmg: w.dmg*p.atkMult, color: w.color, life: 45 });
  } else {
    st.slashes.push({ x: p.x, y: p.y, ang, range: w.range, color: w.color, life: 10, max: 10 });
    st.enemies.forEach(e => { if (Math.hypot(e.x-p.x, e.y-p.y) <= w.range + e.size/2) hitE(e, w.dmg*p.atkMult, Math.cos(ang)*8, Math.sin(ang)*8); });
  }
}

function triggerSkill(slot) {
  if (!st || !st.run || st.paused) return;
  const p = st.p, id = slot === 1 ? loadout.s1 : loadout.s2, sk = SKILLS.find(s => s.id === id);
  if ((slot===1 && p.s1Cd>0) || (slot===2 && p.s2Cd>0)) return;
  if (slot===1) p.s1Cd = sk.cd*60; else p.s2Cd = sk.cd*60;
  if (id === 'heal') { p.hp = Math.min(p.maxHp, p.hp + 40); st.slashes.push({ x: p.x, y: p.y, range: 90, color: sk.color, life: 14, max: 14, full: true }); }
  else {
    const cx = id==='bolt' && st.enemies[0] ? st.enemies[0].x : p.x, cy = id==='bolt' && st.enemies[0] ? st.enemies[0].y : p.y;
    st.slashes.push({ x: cx, y: cy, range: 120, color: sk.color, life: 16, max: 16, full: true });
    st.enemies.forEach(e => { if (Math.hypot(e.x-cx, e.y-cy) < 130) hitE(e, 80*p.atkMult, 0, 0); });
  }
}
function triggerDash() {
  if (!st || !st.run || st.paused || st.p.dashCd > 0) return;
  const p = st.p; p.dashCd = 45; p.dashT = 8; p.inv = 14;
  let dx = joy.vx || ((keys['KeyD']?1:0)-(keys['KeyA']?1:0)), dy = joy.vy || ((keys['KeyS']?1:0)-(keys['KeyW']?1:0));
  if (!dx && !dy) { dx = p.fx; dy = p.fy; }
  const l = Math.hypot(dx, dy) || 1; p.dvx = (dx/l)*13; p.dvy = (dy/l)*13;
}
function triggerUlt() {
  if (!st || !st.run || st.paused || st.p.ult < 100) return;
  st.p.ult = 0; st.shake = 14;
  st.slashes.push({ x: st.p.x, y: st.p.y, range: 260, color: '#e43b44', life: 22, max: 22, full: true });
  st.enemies.forEach(e => hitE(e, 160*st.p.atkMult, 0, 0));
}
function hitE(e, raw, kx, ky) {
  const crit = Math.random() < 0.2, dmg = Math.round(raw * (crit ? 1.8 : 1));
  e.hp -= dmg; e.flash = 5;
  e.x = Math.max(25, Math.min(375, e.x+kx)); e.y = Math.max(85, Math.min(620, e.y+ky));
  st.combo++; st.comboT = 130; st.shake = Math.max(st.shake, crit?6:3);
  st.p.ult = Math.min(100, st.p.ult + 12);
  st.texts.push({ x: e.x, y: e.y-18, txt: crit?`${dmg}!`:`${dmg}`, c: crit?'#fee761':'#fff', life: 24 });
}

function loop() {
  if (!st || !st.run) return;
  if (!st.paused) {
    const p = st.p;
    if (p.atkCd>0) p.atkCd--; if (p.dashCd>0) p.dashCd--; if (p.s1Cd>0) p.s1Cd--; if (p.s2Cd>0) p.s2Cd--; if (p.inv>0) p.inv--;
    if (st.shake>0) st.shake *= 0.85; if (st.comboT>0) st.comboT--; else st.combo = 0;
    if (atkHold || keys['KeyJ']) triggerAtk();

    if (p.dashT>0) { p.x += p.dvx; p.y += p.dvy; p.dashT--; }
    else {
      let dx = joy.active ? joy.vx : ((keys['KeyD']?1:0)-(keys['KeyA']?1:0));
      let dy = joy.active ? joy.vy : ((keys['KeyS']?1:0)-(keys['KeyW']?1:0));
      const l = Math.hypot(dx, dy);
      if (l > 0.1) { p.x += (dx/Math.max(1,l))*p.spd; p.y += (dy/Math.max(1,l))*p.spd; p.fx = dx/l; p.fy = dy/l; }
    }
    p.x = Math.max(20, Math.min(380, p.x)); p.y = Math.max(80, Math.min(620, p.y));

    for (let i=st.proj.length-1; i>=0; i--) {
      const pr = st.proj[i]; pr.x += pr.vx; pr.y += pr.vy; pr.life--;
      let hit = false;
      for (const e of st.enemies) { if (Math.hypot(e.x-pr.x, e.y-pr.y) < e.size/2 + 6) { hitE(e, pr.dmg, pr.vx*0.3, pr.vy*0.3); hit = true; break; } }
      if (hit || pr.life <= 0) st.proj.splice(i, 1);
    }

    for (let i=st.enemies.length-1; i>=0; i--) {
      const e = st.enemies[i]; if (e.hp <= 0) { st.enemies.splice(i, 1); continue; }
      if (e.flash>0) e.flash--; if (e.cd>0) e.cd--;
      const a = Math.atan2(p.y-e.y, p.x-e.x), d = Math.hypot(p.x-e.x, p.y-e.y);
      if (d > 24) { e.x += Math.cos(a)*e.spd; e.y += Math.sin(a)*e.spd; }
      if (d < e.size/2+14 && e.cd<=0 && p.inv<=0) {
        p.hp -= e.dmg; p.inv = 32; e.cd = 50; st.shake = 8;
        if (p.hp <= 0) {
          p.hp = 0; st.run = false;
          document.getElementById('res-sub').textContent = 'DEFEATED';
          document.getElementById('res-sub').className = 'text-[10px] font-mono uppercase text-rose-400';
          document.getElementById('res-title').textContent = 'THẤT BẠI!';
          document.getElementById('ov-result').classList.remove('hidden');
        }
      }
    }

    if (st.enemies.length === 0 && st.run) {
      if (st.stage < 3) { st.paused = true; document.getElementById('ov-draft').classList.remove('hidden'); }
      else {
        st.run = false;
        document.getElementById('res-sub').textContent = 'STAGE CLEARED';
        document.getElementById('res-sub').className = 'text-[10px] font-mono uppercase text-emerald-400';
        document.getElementById('res-title').textContent = 'CHIẾN THẮNG!';
        document.getElementById('ov-result').classList.remove('hidden');
      }
    }
    st.slashes = st.slashes.filter(s => --s.life > 0);
    st.texts = st.texts.filter(t => { t.y -= 0.7; return --t.life > 0; });
  }
  drawCombat(); updateCombatHUD();
  raf = requestAnimationFrame(loop);
}

function drawCombat() {
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (st.shake > 0.4) ctx.translate((Math.random()-0.5)*st.shake, (Math.random()-0.5)*st.shake);
  ctx.fillStyle = '#0D101B'; ctx.fillRect(0, 0, 400, 760);
  ctx.strokeStyle = 'rgba(255,255,255,0.04)'; ctx.lineWidth = 2;
  for (let x=0; x<400; x+=40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,760); ctx.stroke(); }
  for (let y=0; y<760; y+=40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(400,y); ctx.stroke(); }

  st.slashes.forEach(s => {
    ctx.save(); ctx.globalAlpha = s.life/s.max; ctx.strokeStyle = s.color; ctx.lineWidth = s.full ? 5 : 10;
    ctx.beginPath();
    if (s.full) ctx.arc(s.x, s.y, s.range*(1-s.life/s.max*0.3), 0, Math.PI*2);
    else ctx.arc(s.x, s.y, s.range, s.ang-1.1, s.ang+1.1);
    ctx.stroke(); ctx.restore();
  });

  // Render Pixel Monsters
  st.enemies.forEach(e => {
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(e.x-e.size/2, e.y+e.size/2-4, e.size, 6);
    if (e.flash > 0) { ctx.fillStyle = '#FFF'; ctx.fillRect(e.x-e.size/2, e.y-e.size/2, e.size, e.size); }
    else ctx.drawImage(SPRITES[e.spr], e.x-e.size/2, e.y-e.size/2, e.size, e.size);
    if (!e.boss) {
      ctx.fillStyle = '#181425'; ctx.fillRect(e.x-14, e.y-e.size/2-7, 28, 4);
      ctx.fillStyle = '#e43b44'; ctx.fillRect(e.x-14, e.y-e.size/2-7, 28*(e.hp/e.maxHp), 4);
    }
  });

  // Render Pixel Hero + Held Weapon
  const p = st.p;
  if (p.inv % 4 < 2) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(p.x-14, p.y+12, 28, 6);
    ctx.drawImage(SPRITES[p.hero.spr], p.x-18, p.y-18, 36, 36);
    ctx.drawImage(SPRITES[curW().spr], p.x+4, p.y-12, 22, 22);
  }

  st.proj.forEach(pr => { ctx.fillStyle = pr.color; ctx.fillRect(pr.x-4, pr.y-4, 8, 8); });
  ctx.font = 'bold 13px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
  st.texts.forEach(t => { ctx.fillStyle = t.c; ctx.fillText(t.txt, t.x, t.y); });
  ctx.restore();
}

function updateCombatHUD() {
  const p = st.p, w = curW();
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
ab.addEventListener('pointerdown', () => { atkHold = true; triggerAtk(); });
ab.addEventListener('pointerup', () => atkHold = false);
ab.addEventListener('pointerleave', () => atkHold = false);
ab.addEventListener('pointercancel', () => atkHold = false);

window.addEventListener('keydown', e => {
  keys[e.code] = true;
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
