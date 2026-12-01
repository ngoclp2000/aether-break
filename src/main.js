import './styles.css';
import './menu.css';
import { moveMenuFocus } from './menu-navigation.js';
import { SPRITES, DATA_URLS } from './sprites.js';
import { loadGameArt, loadHeroPoses, HERO_ACTIONS, LOADED_ACTORS, RESIDENT_POSES, SCENERY } from './art-library.js';
import { drawActor, heroPose, STRIDE } from './actor-art.js';
import { addForgeImpact, addSkillSprite, drawForgeImpact, forgeEnemyPose, liveForgeImpact, noteEnemyRelease } from './forge-combat.js';
import { openOverlay, closeOverlay, closeActiveOverlay } from './overlays.js';
import { HEROES, WEAPONS, SKILLS } from './game-data.js';

import {
  VIEW, createArena, createTrialArena, cameraFor, inView,
  moveInWorld, canStand, traceWorld, updateFauna, drawFauna, drawMap, drawLandmark, drawPortal, drawExpedition, drawScenery, drawGroundDetails,
} from './arena.js';
import { drawAttackCue, drawDelayedCue, drawGuardCue, drawWardCue } from './combat-cues.js';
import { COMBO, FOES, inArc, segmentDistance, enemyAttackSpec, bossPhase, attackZones, zoneContains } from './combat.js';

import { ACTS, ROUTES, campaignEnding } from './campaign.js';
import { STAGES, STAGES_PER_ACT, choiceStage, stageScene } from './stages.js';
import { regionFor } from './regions.js';
import { FIRST_SKILL_STAGE, CELLS_STAGE, PRESSURE_STAGE } from './early-expedition.js';
import { defeatFeedback } from './combat-feedback.js';
import { configureAudio, duckMusic, playSound, readAudioSettings, setAudioVisible, setMusic, unlockAudio } from './game-audio.js';
import { TRIALS, readTrialMedals, trialOpen, trialOutcome, trialTime } from './trials.js';
import { deviceLayout, fitViewportView } from './orientation.js';
import { DISCOVERIES, discoveryInteraction, makeDiscovery, readDiscoveries } from './discoveries.js';
import { drawDiscoveryTrail, layoutDiscovery } from './discovery-art.js';
import { DISTRICT_SCENES, readSceneNotes } from './district-scenes.js';
import { drawDistrictEffects } from './district-art.js';
import { makeQuest } from './quests.js';
import { guideLines, fieldHint } from './quest-dialogue.js';
import { EXPEDITIONS, COURIER_RESCUE, COURIER_RETURN, missionOutcome, stageDevices, waterZones } from './expedition.js';
import { PUMP_STATION, PIPE_JUNCTION, DEEP_SLUICE, PUMP_ROUTES, FORGE_PLANS, pumpField } from './pump-route.js';
import { draggedAim, easeAim, targetInCone } from './touch-aim.js';
import { DIRECTIONAL_REACH, drawPlayerDirection } from './player-cues.js';
import {
  STARTER_WEAPONS, BLESSINGS, DRAFT_SUMMARIES, draftChoices, recommendedRank, readJourney,
  rankProgress, addJourneyXp, journeyStats, journeyXpFor, threatStats,
} from './progression.js';
import { formationFor, veteranFor } from './encounters.js';
import { SKILL_CASTS, skillNumbers, castFlash, drawCastFlash, drawCastCharge, drawShotTrail } from './skill-presentation.js';
import { SIGNATURES, burstParticles } from './hero-skills.js';

import { PROLOGUE, HERO_MOTIVES, GUIDE_REPLIES, chapterStory } from './story-script.js';
import { offerTutorial, tutorialLesson, drawTutorialMarker } from './tutorial.js';
import { hasNarration, playNarration, stopNarration } from './narration.js';

const storyHeroes = ['kael', 'vex', 'lyra'];


// A new save slot resets the release for every browser without deleting its old local data.
const profileKey = 'aether-break.profile.v3';
let profile = {};
try { profile = JSON.parse(localStorage.getItem(profileKey)) || {}; } catch {}
const trialMedals = readTrialMedals(profile.trialMedals);
const discoveries = readDiscoveries(profile.discoveries);
const sceneNotes = readSceneNotes(profile.sceneNotes);
const rescues = new Set((Array.isArray(profile.rescues) ? profile.rescues : [])
  .filter(stage => Number.isInteger(stage) && stage >= 1 && stage <= STAGES.length));
const forgePlans = new Set(Object.keys(FORGE_PLANS).filter(id => profile.forge?.[id] === true || profile.forge?.[id] === false));
const activeForge = new Set([...forgePlans].filter(id => profile.forge[id]));
let touchAssist = profile.touchAssist !== false;
const audioSettings = readAudioSettings(profile);
let autoNarration = typeof profile.autoNarration === 'boolean' ? profile.autoNarration : Boolean(audioSettings.music || audioSettings.effects);
let tutorialStatus = ['complete', 'skipped'].includes(profile.tutorialStatus) ? profile.tutorialStatus : null;
let tutorialRequested = false;
const signatures = new Set((Array.isArray(profile.signatures) ? profile.signatures : [])
  .filter(id => HEROES.some(hero => hero.id === id)));
let gold = Number.isFinite(profile.gold) ? profile.gold : 0;
let materials = Number.isFinite(profile.materials) ? profile.materials : 0;
let heroIdx = Math.max(0, HEROES.findIndex(hero => hero.id === profile.hero));
const records = Object.fromEntries(HEROES.map(({ id }) => {
  const saved = profile.records?.[id];
  return [id, {
    cleared: Number.isInteger(saved?.cleared) ? Math.min(STAGES.length, Math.max(0, saved.cleared)) : 0,
    pumpRoute: Object.hasOwn(PUMP_ROUTES, saved?.pumpRoute) ? saved.pumpRoute : null,
    choice: [0, 1].includes(saved?.choice) ? saved.choice : null,
  }];
}));
const unlocked = new Set(['training', ...(Array.isArray(profile.unlocked) ? profile.unlocked : []).filter(itemFor)]);
let selectedStage = Math.min(STAGES.length, records[HEROES[heroIdx].id].cleared + 1);
function ownsItem(id, hero = HEROES[heroIdx].id) {
  const item = itemFor(id);
  return Boolean(item && (item.starter ? item.starter === hero : unlocked.has(id)));
}
const kits = Object.fromEntries(HEROES.map(hero => {
  const legacy = hero.id === profile.hero || (!profile.hero && hero.id === 'kael') ? profile.loadout : null;
  const saved = profile.kits?.[hero.id] ?? legacy;
  const kit = { w1: STARTER_WEAPONS[hero.id], w2: null, s1: null, s2: null };
  for (const slot of Object.keys(kit)) {
    const item = itemFor(saved?.[slot]);
    if (item && (slot.startsWith('w') === Boolean(item.type)) && ownsItem(item.id, hero.id)) kit[slot] = item.id;
  }
  return [hero.id, kit];
}));
let loadout = kits[HEROES[heroIdx].id];
const EQUIPMENT_NOTES = {
  shivs: 'Chuỗi dao ra nhanh. Đòn cuối dồn sát thương ở tầm gần.',
  wand: 'Bắn xung điện. Phát thứ ba nổ nhỏ khi chạm đích hoặc hết tầm.',
  trident: 'Đâm thẳng tầm dài. Đòn cuối làm đối thủ bị ướt.',
  bow: 'Bắn xa. Phát thứ ba bắn hai mũi lệch nhau.',
  maul: 'Ra đòn chậm, đẩy lùi mạnh. Cú chốt chuỗi tạo chấn động.',

  training: 'Vũ khí khởi đầu. Dùng ba nhát liên tiếp để phá thế thủ.',
  sword: 'Phản đòn chuẩn bằng đại kiếm gây gấp đôi sát thương.',
  daggers: 'Gây thêm 25% sát thương lên địch vừa vỡ khiên. Xung kích trúng quái giảm hồi chiêu lướt.',
  gun: 'Bắn thẳng theo hướng ngắm. Đạn dừng khi trúng mục tiêu.',
  spear: 'Tầm đánh xa nhất trong các vũ khí cận chiến.',
  spin: 'Quét quanh người và xuyên thế thủ.',
  bolt: 'Đánh vào vị trí đã khóa sau một nhịp báo trước.',
  fire: 'Hỏa cầu nổ khi chạm mục tiêu hoặc bay hết tầm.',
  heal: 'Hoàn thành niệm chiêu để hồi máu.',
  crossbow: 'Mũi tên xuyên nhiều mục tiêu, mỗi mục tiêu trúng một lần.',
  hammer: 'Mọi nhát đập xuyên khiên và đẩy lùi.',
  staff: 'Đạn vỡ thành vụ nổ nhỏ.',
  scythe: 'Góc quét rộng hơn các vũ khí cận chiến khác.',
  relic: 'Hồi máu khi kết liễu bằng kiếm.',
  frost: 'Làm chậm và gây sát thương. Đóng băng quái thường đang ướt.',
  mine: 'Đặt bẫy tại chỗ. Bẫy nổ khi quái áp sát.',
  chain: 'Sét nhảy qua tối đa bốn mục tiêu gần nhau.',
  ward: 'Tạo khiên hấp thụ sát thương trong vài giây.',
  blink: 'Dịch chuyển theo hướng ngắm và chém quanh điểm đến.',
  nova: 'Niệm lâu để đánh diện rộng và xuyên khiên.',
};
let stance = profile.stance === 'guard' ? 'guard' : 'rush';
const journeys = Object.fromEntries(HEROES.map(hero => [hero.id, readJourney(
  profile.journeys?.[hero.id], records[hero.id].cleared,
  hero === HEROES[heroIdx] && Number.isFinite(profile.heroXp) ? profile.heroXp : 0,
)]));
for (const item of [...WEAPONS, ...SKILLS]) {
  const level = profile.levels?.[item.id];
  if (!Number.isInteger(level) || level < 1 || level > 10) continue;
  item.lv = level;
  if (item.dmg) item.dmg += (level - 1) * 5;
}
function saveProfile() {
  try {
    localStorage.setItem(profileKey, JSON.stringify({
      gold, materials, journeys, stance, kits, touchAssist, audio: audioSettings, autoNarration, tutorialStatus, trialMedals, discoveries, sceneNotes: [...sceneNotes],
      forge: Object.fromEntries([...forgePlans].map(id => [id, activeForge.has(id)])), hero: HEROES[heroIdx].id, records, rescues: [...rescues], signatures: [...signatures], unlocked: [...unlocked], levels: Object.fromEntries([...WEAPONS, ...SKILLS].map(item => [item.id, item.lv])),
    }));
  } catch {}
}
function cycleStance() {
  stance = stance === 'rush' ? 'guard' : 'rush';
  saveProfile();
  renderLobby();
}

let armoryTab = 'w', inspectedId = 'training', qsSlot = null;
let menuScreen, mapStage;
let journalTab = 'routes', selectedJournal;
const menuDialogs = ['lobby-settings', 'hero-details'];

// ==================== 3. SCREEN NAVIGATION ====================
function goScreen(scr, trialId) {
  stopNarration();
  const previous = document.activeElement;
  const previousScreen = menuScreen;
  duckMusic(false);
  closeActiveOverlay();
  for (const id of ['scr-combat', 'ov-draft', 'ov-pause', 'ov-result', 'quest-dialog', 'toast']) {
    document.getElementById(id).classList.add('hidden');
  }
  stopBattle();

  const isCombatGroup = scr === 'combat';
  document.getElementById('phone-frame').classList.toggle('is-combat', isCombatGroup);
  menuScreen = scr;
  document.getElementById('app-body').classList.toggle('hidden', isCombatGroup);

  if (isCombatGroup) {
    restoreHandheldScale(true);
    document.getElementById('scr-combat').classList.remove('hidden');
    const guide = !trialId && tutorialOffered(selectedStage);
    tutorialRequested = false;
    startBattle(trialId ? TRIALS[trialId].chapter : selectedStage, trialId, guide);
    canvas.focus({ preventScroll: true });
  } else {
    tutorialRequested = false;
    if (setMusic({ screen: scr })) playSound('ui', 'page');
    ['lobby', 'stages', 'armory', 'shop', 'rank'].forEach(id => {
      document.getElementById(`scr-${id}`).classList.toggle('hidden', id !== scr);
    });
    document.getElementById('app-body').scrollTop = 0;
    if (scr === 'lobby') renderLobby();
    if (scr === 'armory') renderArmory();
    if (scr === 'stages') {
      mapStage = nextCampaignStage();
      renderCampaign();
    }
    if (scr === 'rank') {
      if (previousScreen === 'lobby') {
        journalTab = 'routes';
        selectedJournal = null;
        document.getElementById('journal-list').scrollTop = 0;
      }
      renderJournal();
    }
    if (previous !== document.body) document.querySelector(`#scr-${scr} h1`)?.focus({ preventScroll: true });
  }
  hydrateStaticSprites();
}

function returnToLobby() {
  const from = menuScreen;
  goScreen('lobby');
  document.getElementById('station-' + from)?.focus({ preventScroll: true });
}

function menuSprite(key) {
  if (!DATA_URLS[key] && SCENERY[key]) DATA_URLS[key] = SCENERY[key].toDataURL();
  return DATA_URLS[key];
}

function hydrateStaticSprites() {
  document.querySelectorAll('img[data-sprite]').forEach(img => {
    const url = menuSprite(img.dataset.sprite);
    if (url) {
      img.src = url;
      img.hidden = false;
    }
  });
  document.getElementById('profile-level').textContent = rankProgress(journeys[HEROES[heroIdx].id].xp).level;
  for (const amount of document.querySelectorAll('[data-wallet]')) {
    amount.textContent = amount.dataset.wallet === 'gold' ? gold : materials;
  }
  const buy = document.getElementById('buy-materials');
  const wasFocused = document.activeElement === buy;
  buy.disabled = gold < 150;
  document.getElementById('shop-status').textContent = gold < 150 ? `Cần thêm ${150 - gold} vàng.` : 'Có thể đổi ngay.';
  if (wasFocused && buy.disabled) document.getElementById('shop-heading').focus({ preventScroll: true });
}

// ==================== 4. LOBBY, STAGES, ARMORY, SHOP ====================
function syncJourney() {
  const { p, journey } = st;
  const stats = journeyStats(p.hero, journey);
  if (p.hp > 0) p.hp = Math.min(stats.maxHp, p.hp + stats.maxHp - p.maxHp);
  Object.assign(p, stats);
  Object.assign(st, rankProgress(journey.xp));
}
function gainJourneyXp(amount) {
  if (!amount || !st.journey) return;
  const gained = addJourneyXp(st.journey, amount);
  if (!gained) return;
  st.earnedXp += gained;
  syncJourney();
  saveProfile();
}

function renderLobby() {
  document.getElementById('kael-stance').hidden = HEROES[heroIdx].id !== 'kael';
  document.getElementById('kael-stance').textContent = stance === 'rush' ? 'Đang dùng Xung kích · Đổi thế' : 'Đang dùng Phản công · Đổi thế';
  const h = HEROES[heroIdx];
  const previousHero = document.activeElement?.closest('#hero-roster button')?.dataset.hero;
  document.getElementById('hero-details-title').textContent = h.name;
  document.getElementById('lb-role').textContent = {
    kael: 'Tiên phong', vex: 'Sát thủ', lyra: 'Pháp sư', nera: 'Điều khiển thủy triều', iona: 'Xạ thủ', soren: 'Hộ vệ',
  }[h.id];
  document.getElementById('hero-perk').textContent = {
    kael: 'Chọn thế Xung kích hoặc Phản công.',
    vex: 'Đánh sau lưng và dùng bẫy gây thêm sát thương.',
    lyra: 'Băng và sét gây thêm sát thương.',
    nera: 'Đánh tụ quái bằng hai nhịp sóng.',
    iona: 'Giữ khoảng cách và bắn liên tiếp.',
    soren: 'Chặn sát thương rồi áp sát bằng đòn phá khiên.',
  }[h.id] + (signatures.has(h.id)
    ? ` Tuyệt kỹ: ${SIGNATURES[h.id].title}.`
    : ` Mở ${SIGNATURES[h.id].title} khi báo nhiệm vụ ải 8.`);
  document.getElementById('lb-name').textContent = h.name;
  document.getElementById('hero-roster').innerHTML = HEROES.map((hero, index) =>
    `<button data-hero="${hero.id}" onclick="selectHero(${index})" aria-label="${hero.name}" aria-pressed="${index === heroIdx}"
      class="roster-button">
      <img class="pixel" src="${DATA_URLS[hero.spr]}" alt=""><span>${hero.name}</span>
    </button>`).join('');
  document.getElementById('lb-hero-img').src = DATA_URLS[h.spr];
  document.getElementById('lobby-glow').style.background = h.glow;
  const stats = journeyStats(h, journeys[h.id]);
  document.getElementById('lb-hp').textContent = stats.maxHp;
  const gain = Math.round((stats.atkMult - 1) * 100);
  document.getElementById('lb-atk').textContent = gain > 0 ? `+${gain}%` : `${gain}%`;
  document.getElementById('lb-spd').textContent = h.spd;
  const next = nextCampaignStage();
  const stage = STAGES[next - 1];
  document.getElementById('lb-stage-region').textContent = `Ải ${next} · ${stage.area}`;
  document.getElementById('lb-stage-name').textContent = stage.name;
  document.getElementById('lb-stage-progress').textContent = `${records[h.id].cleared}/${STAGES.length} ải đã vượt`;
  if (previousHero) document.querySelector(`[data-hero="${previousHero}"]`)?.focus({ preventScroll: true });
}

function renderLoadout() {
  for (const [slot, id] of Object.entries(loadout)) {
    const item = itemFor(id);
    setItemImage('lb-' + slot + '-img', item);
    const button = document.querySelector(`[data-slot="${slot}"]`);
    button.dataset.empty = String(!item);
    const name = (slot[0] === 'w' ? 'Vũ khí ' : 'Kỹ năng ') + slot[1];
    const label = `${name} · ${item?.name ?? 'Ô trống'}`;
    button.setAttribute('aria-label', label);
    button.title = label;
  }
}

function cycleHero(d) {
  selectHero((heroIdx + d + HEROES.length) % HEROES.length);
}
function selectHero(index) {
  if (!HEROES[index]) return;
  heroIdx = index;
  loadout = kits[HEROES[heroIdx].id];
  selectedStage = Math.min(STAGES.length, records[HEROES[heroIdx].id].cleared + 1);
  saveProfile();
  renderLobby();
  hydrateStaticSprites();
}
function itemFor(id) {
  return WEAPONS.find(item => item.id === id) ?? SKILLS.find(item => item.id === id);
}
function setItemImage(id, item) {
  const img = document.getElementById(id);
  img.hidden = !item;
  if (item) {
    const next = DATA_URLS[item.spr];
    if (next && img.getAttribute('src') !== next) img.src = next;
  } else img.removeAttribute('src');
}
function equipInSlot(slot, id) {
  const type = slot[0];
  const pair = type + (slot[1] === '1' ? '2' : '1');
  if (loadout[pair] === id) {
    // Moving the sole primary weapon to slot 2 would leave slot 1 unusable.
    if (pair === 'w1' && !loadout[slot]) return false;
    loadout[pair] = loadout[slot];
  }
  loadout[slot] = id;
  saveProfile();
  return true;
}
const REGION_ART = ['holdingCage', 'readingDesk', 'pipeBank', 'crackedBell', 'cityPier', 'winch'];
const REGION_TINTS = ['#719bac', '#b59a61', '#90a967', '#b991ad', '#69aeac', '#c9815e'];

function nextCampaignStage() {
  const { id } = HEROES[heroIdx];
  const record = records[id];
  const last = record.choice === null ? choiceStage(ROUTES[id]) : STAGES.length;
  return Math.min(record.cleared + 1, last);
}
function openContinue() { selectStage(nextCampaignStage()); }

function renderCampaign() {
  const hero = HEROES[heroIdx], record = records[hero.id];
  const furthest = nextCampaignStage();
  const current = STAGES[mapStage - 1];
  const first = current.act * STAGES_PER_ACT;
  const regions = document.getElementById('chapter-list');
  const nodes = document.getElementById('stage-nodes');
  const activeRegion = document.activeElement?.dataset.region;
  const activeNode = document.activeElement?.dataset.stage;
  const stateFor = number => number > furthest ? 'locked' : number <= record.cleared ? 'done' : 'next';
  const stateNames = { done: 'Đã vượt', next: 'Có thể vào', locked: 'Chưa mở' };
  document.getElementById('route-name').textContent = `${hero.name} · ${record.cleared}/${STAGES.length} ải`;
  regions.innerHTML = ACTS.map((act, index) => {
    const art = menuSprite(REGION_ART[index]);
    const available = index * STAGES_PER_ACT < furthest;
    return `<button type="button" data-region="${index}" data-future="${!available}" aria-pressed="${index === current.act}" class="quiet-button menu-button">
      ${art ? `<img class="pixel" src="${art}" alt="">` : ''}
      <span>${act.name}</span></button>`;
  }).join('');
  const route = document.getElementById('stage-route');
  const art = menuSprite(REGION_ART[current.act]);
  route.style.setProperty('--region-accent', REGION_TINTS[current.act]);
  route.style.setProperty('--region-art', art ? `url("${art}")` : 'none');
  document.getElementById('stage-route-name').textContent = ACTS[current.act].area;
  nodes.innerHTML = STAGES.slice(first, first + STAGES_PER_ACT).map(({ index, name }) => {
    const number = index + 1;
    const state = stateFor(number);
    const badge = { done: '✓', next: '◆', locked: '▰' }[state];
    return `<button type="button" data-stage="${number}" data-state="${state}" aria-label="Ải ${number} · ${name} · ${stateNames[state]}"
      aria-pressed="${number === mapStage}" class="quiet-button menu-button stage-node">
      <strong>${String(number).padStart(2, '0')}</strong><span aria-hidden="true">${badge}</span></button>`;
  }).join('');
  document.getElementById('stage-badge').textContent = `Ải ${mapStage} · ${stateNames[stateFor(mapStage)]}`;
  document.getElementById('stage-title').textContent = current.name;
  document.getElementById('stage-mission').textContent = `Cấp đề xuất ${recommendedRank(mapStage)} · ${current.mission}`;
  const prize = itemFor(current.contract?.item);
  document.getElementById('stage-prize').textContent = prize ? `Thưởng · ${prize.name}${unlocked.has(prize.id) ? ' · Đã nhận' : ''}` : '';
  const play = document.getElementById('stage-play');
  play.disabled = mapStage > furthest;
  play.textContent = play.disabled ? 'Chưa mở' : mapStage <= record.cleared ? 'Chơi lại' : 'Vào ải';
  document.querySelector('#stage-inspector .menu-detail-scroll').scrollTop = 0;
  if (activeRegion !== undefined) regions.querySelector(`[data-region="${activeRegion}"]`)?.focus({ preventScroll: true });
  if (activeNode !== undefined) nodes.querySelector(`[data-stage="${activeNode}"]`)?.focus({ preventScroll: true });
}

function selectStage(chapter) {
  if (!STAGES[chapter - 1] || chapter > nextCampaignStage()) return;
  selectedStage = chapter;
  openChapter();
}
function chapterOpening(heroId, chapter) {
  const route = ROUTES[heroId], { choice } = records[heroId];
  const stage = STAGES[chapter - 1];
  const consequence = chapter === choiceStage(route) + 1 && choice !== null ? route.endings[choice] : '';
  return [consequence, stage.leg === 0 ? stageScene(route, stage, false) : '', chapterStory(chapter).line]
    .filter(Boolean).join('\n\n');
}
function tutorialOffered(chapter) {
  return offerTutorial(chapter, tutorialStatus, Object.values(records).some(record => record.cleared > 0), tutorialRequested);
}
function cueNarration(buttonId, clip) {
  const button = document.getElementById(buttonId);
  button.hidden = !hasNarration(clip);
  button.dataset.clip = button.hidden ? '' : clip;
  stopNarration();
  if (!button.hidden && autoNarration) playNarration(clip);
}
function openChapter() {
  const hero = HEROES[heroIdx], route = ROUTES[hero.id];
  if (records[hero.id].choice === null && selectedStage > choiceStage(route)) {
    selectedStage = choiceStage(route);
  }
  const chapter = STAGES[selectedStage - 1];
  const guided = tutorialOffered(selectedStage);
  const story = chapterStory(selectedStage);
  document.getElementById('intro-route').textContent = guided
    ? `Mở đầu · ${hero.name} · ${route.title}` : `${hero.name} · ${route.title} · ${chapter.area}`;
  document.getElementById('intro-title').textContent = chapter.name;
  const icon = document.getElementById('intro-art');
  const art = menuSprite(guided ? hero.spr : REGION_ART[chapter.act]);
  icon.hidden = !art;
  if (art) icon.src = art;
  document.getElementById('intro-story').textContent = guided
    ? [PROLOGUE, HERO_MOTIVES[hero.id], story.line].join('\n\n') : chapterOpening(hero.id, selectedStage);
  const pumpRoute = PUMP_ROUTES[records[hero.id].pumpRoute];
  const consequence = selectedStage === DEEP_SLUICE && pumpRoute ? ' ' + pumpRoute.outcome : '';
  const briefing = EXPEDITIONS[selectedStage].briefing;
  const weapon = itemFor(loadout.w1);
  const starter = selectedStage === FIRST_SKILL_STAGE && !guided ? ` ${weapon.name}. ${EQUIPMENT_NOTES[weapon.id]}` : '';
  document.getElementById('intro-instructions').textContent = guided
    ? 'Chơi từng bước với Trực trạm Tâm. Có thể bỏ hướng dẫn bất cứ lúc nào.' : briefing + consequence + starter;
  document.getElementById('intro-begin').textContent = guided ? 'Vào hướng dẫn' : 'Bắt đầu';
  document.getElementById('intro-skip-tour').hidden = !guided;
  document.querySelector('#chapter-intro .menu-detail-scroll').scrollTop = 0;
  duckMusic(true);
  openOverlay('chapter-intro');
  cueNarration('intro-voice', guided ? 'opening-' + hero.id : story.id);
}
function closeChapter() {
  tutorialRequested = false;
  stopNarration();
  duckMusic(false);
  closeOverlay('chapter-intro');
}
function beginChapter() { goScreen('combat'); }

function dismissTutorial() {
  if (tutorialStatus !== 'complete') {
    tutorialStatus = 'skipped';
    saveProfile();
  }
}
function tutorialSlot() {
  return loadout.s1 ? 1 : loadout.s2 ? 2 : 1;
}
function currentLesson() {
  if (!st.tour) return null;
  const quest = st.quest;
  return tutorialLesson(st.tour, quest, guardsAt(quest.objectives[0]), tutorialSlot());
}
function renderTutorial(lesson) {
  const panel = document.getElementById('tutorial-hud');
  panel.hidden = !lesson || st.paused;
  const touch = handheldMode || st.touchInput;
  const focus = !panel.hidden && (touch || lesson.focus === 'quest-interact') ? lesson.focus : null;
  if (panel.dataset.focus !== (focus ?? '')) {
    document.getElementById(panel.dataset.focus)?.classList.remove('tutorial-focus');
    document.getElementById(focus)?.classList.add('tutorial-focus');
    panel.dataset.focus = focus ?? '';
  }
  if (panel.hidden) return;
  const signature = lesson.key + (touch ? '/touch' : '/keys');
  if (panel.dataset.lesson === signature) return;
  panel.dataset.lesson = signature;
  document.getElementById('tutorial-step').textContent = `${lesson.number}/7 · ${lesson.title}`;
  document.getElementById('tutorial-copy').textContent = touch ? lesson.touch : lesson.keyboard;
}
function startTrial(id) {
  if (!Object.hasOwn(TRIALS, id) || !trialOpen(TRIALS[id], records)) return;
  goScreen('combat', id);
  const { trial } = st;
  showQuestDialog(trial.title, trial.brief, {
    sprite: st.p.hero.spr, context: `${st.p.hero.name} · ${trial.seconds} giây · Trang bị cho mượn`,
    primaryLabel: 'Bắt đầu',
  });
}
function leaveCombat() {
  if (st?.trial) journalTab = 'trials';
  goScreen(st?.trial ? 'rank' : 'lobby');
}

function journalEntries() {
  const hero = HEROES[heroIdx];
  if (journalTab === 'trials') {
    return Object.entries(TRIALS).map(([id, trial]) => {
      const open = trialOpen(trial, records);
      const medal = trialMedals[id];
      return {
        id, title: trial.title, sprite: HEROES.find(entry => entry.id === trial.hero).spr,
        meta: medal ? `${trial.medal} · ${trialTime(medal)}` : open ? `${trial.seconds} giây` : `Mở sau ải ${trial.chapter}`,
        text: trial.brief, trial: true, open,
      };
    });
  }
  if (journalTab === 'routes') {
    const next = STAGES[nextCampaignStage() - 1];
    const routes = HEROES.map(entry => {
      const record = records[entry.id];
      const route = ROUTES[entry.id];
      const next = STAGES[Math.min(record.cleared, STAGES.length - 1)];
      return {
        id: entry.id, title: route.title, sprite: entry.spr, label: entry.name,
        meta: `${record.cleared}/${STAGES.length} ải`,
        text: record.choice === null ? route.scenes[next.act][0] : route.endings[record.choice],
      };
    });
    if (records[hero.id].cleared < STAGES.length) {
      routes.unshift({
        id: 'mission', label: 'Nhiệm vụ đang theo dõi', title: next.mission,
        meta: `Ải ${next.index + 1} · ${next.name}`, text: chapterOpening(hero.id, next.index + 1),
        sprite: 'dutyDesk',
      });
    }
    if (storyHeroes.every(id => records[id].cleared === STAGES.length && records[id].choice !== null)) {
      routes.push({ id: 'ending', title: 'Kết cục thành phố', sprite: 'readingDesk', meta: '', text: campaignEnding(
        Object.fromEntries(HEROES.map(entry => [entry.id, records[entry.id].choice])),
      ) });
    }
    return routes;
  }

  const notes = [...sceneNotes].sort((a, b) => b - a).map(chapter => {
    const { title, line } = DISTRICT_SCENES[chapter - 1];
    return { id: 'site-' + chapter, title, meta: STAGES[chapter - 1].name, text: line, sprite: 'readingDesk' };
  });
  for (const [chapter, progress] of Object.entries(discoveries)) {
    if (progress !== 3) continue;
    const trace = DISCOVERIES[chapter];
    notes.push({ id: 'trace-' + chapter, title: trace.name, meta: `Ải ${chapter}`, text: trace.steps.at(-1)[4], sprite: 'paperSeal' });
  }
  const route = PUMP_ROUTES[records[hero.id].pumpRoute];
  if (route) notes.push({ id: 'pump', title: route.title, text: route.outcome, sprite: 'pump' });
  if (rescues.has(COURIER_RESCUE)) notes.push({ id: 'courier', title: 'Vân đã về trạm', text: 'Có thể gặp lại cô ở Cầu Ven Sông.', sprite: 'n_messenger' });
  if (forgePlans.has('maul')) notes.push({ id: 'mechanic', title: 'Định đã về trạm', text: 'Thang hàng ở Đường Ống Đông đang hoạt động.', sprite: 'n_mechanic' });
  return notes;
}

function renderJournal() {
  const hero = HEROES[heroIdx];
  const entries = journalEntries();
  const selected = entries.find(entry => entry.id === selectedJournal)
    ?? entries.find(entry => entry.id === 'mission')
    ?? entries.find(entry => journalTab === 'routes' && entry.id === hero.id) ?? entries[0];
  selectedJournal = selected?.id;
  const list = document.getElementById('journal-list');
  const scroll = list.scrollTop;
  const focused = document.activeElement?.dataset.journalEntry;
  for (const tab of document.querySelectorAll('[data-journal-tab]')) {
    tab.setAttribute('aria-pressed', String(tab.dataset.journalTab === journalTab));
  }
  list.innerHTML = entries.map(entry => {
    const art = menuSprite(entry.sprite);
    return `<button type="button" data-journal-entry="${entry.id}" aria-pressed="${entry.id === selectedJournal}" class="quiet-button menu-button journal-entry">
      ${art ? `<img class="pixel" src="${art}" alt="">` : ''}
      <span><strong>${entry.label ?? entry.title}</strong><small>${entry.meta ?? ''}</small></span></button>`;
  }).join('');
  list.hidden = entries.length === 0;
  list.scrollTop = scroll;
  if (focused) list.querySelector(`[data-journal-entry="${focused}"]`)?.focus({ preventScroll: true });
  const board = document.getElementById('journal-entry-copy');
  const art = document.getElementById('journal-art');
  const url = selected && menuSprite(selected.sprite);
  art.hidden = !url;
  if (url) art.src = url;
  document.getElementById('journal-rescues').textContent = `Hộ tống ${rescues.size}/${STAGES.length}`;
  document.getElementById('journal-entry-context').textContent = [selected?.label, selected?.meta].filter(Boolean).join(' · ');
  document.getElementById('journal-entry-title').textContent = selected?.title ?? 'Chưa có dấu tích';
  board.textContent = selected?.text ?? 'Khám phá các khu vực để ghi lại dấu tích và những người đã gặp.';
  board.scrollTop = 0;
  const play = document.getElementById('journal-play');
  play.hidden = !selected?.trial;
  play.disabled = !selected?.open;
  play.textContent = selected?.open ? 'Chơi thử thách' : 'Chưa mở';
}

function openQuickEquip(slot) {
  qsSlot = slot;
  document.getElementById('quick-title').textContent = (slot.startsWith('w') ? 'Vũ khí ' : 'Kỹ năng ') + slot[1];
  const isW = slot.startsWith('w');
  const list = (isW ? WEAPONS : SKILLS).filter(item => ownsItem(item.id));
  document.getElementById('qs-grid').innerHTML = !list.length ? '<p class="col-span-2 text-sm text-slate-300">Chưa có kỹ năng. Nhận Lốc Kiếm từ nhiệm vụ ở ải 1.</p>' : list.map(x => `
    <button onclick="pickQuick('${x.id}')" aria-pressed="${loadout[slot] === x.id}" class="item-row">
      <img src="${DATA_URLS[x.spr]}" class="pixel" alt=""><strong>${x.name}</strong>
      <span>${isW ? x.dmg + ' sát thương' : x.cd + ' giây'}</span>
    </button>`).join('');
  openOverlay('quick-sheet');
}
function closeQuickSheet() { closeOverlay('quick-sheet'); }
function pickQuick(id) {
  if (!qsSlot || !ownsItem(id) || !(qsSlot.startsWith('w') ? WEAPONS : SKILLS).some(item => item.id === id)) return;
  if (!equipInSlot(qsSlot, id)) return toast('Cần vũ khí thứ hai để đổi ô.');
  closeQuickSheet();
  renderArmory();
  document.querySelector(`[data-slot="${qsSlot}"]`)?.focus({ preventScroll: true });
}

function setArmoryTab(tab) {
  armoryTab = tab;
  inspectedId = null;
  for (const type of ['w', 's']) document.getElementById('tab-arm-' + type).setAttribute('aria-pressed', String(type === tab));
  document.getElementById('armory-grid').scrollTop = 0;
  document.querySelector('.armory-detail').scrollTop = 0;
  renderArmory();
}

function renderArmory() {
  renderLoadout();
  const weaponTab = armoryTab === 'w';
  const all = weaponTab ? WEAPONS : SKILLS;
  const list = all.filter(item => ownsItem(item.id)).concat(all.filter(item => !item.starter && !ownsItem(item.id)));
  const cur = list.find(item => item.id === inspectedId) ?? list[0];
  inspectedId = cur?.id;
  const grid = document.getElementById('armory-grid');
  const scroll = grid.scrollTop;
  const previousFocus = document.activeElement;
  const focusItem = previousFocus?.dataset.item;
  grid.innerHTML = list.map(item => {
    const owned = ownsItem(item.id);
    const slot = [1, 2].find(number => loadout[armoryTab + number] === item.id);
    const badge = owned ? slot ? `Ô ${slot}` : `C${item.lv}` : '<i class="slot-lock" aria-hidden="true"></i>';
    const label = owned ? slot ? `Đang dùng ô ${slot}` : `Cấp ${item.lv}` : 'Chưa mở';
    const art = menuSprite(item.spr);
    return `<button type="button" data-item="${item.id}" data-locked="${!owned}" aria-controls="armory-inspector"
      aria-label="${item.name} · ${label}" title="${item.name}" aria-pressed="${cur.id === item.id}"
      class="quiet-button menu-button inventory-slot">
      ${art ? `<img src="${art}" class="pixel" alt="">` : ''}<span aria-hidden="true">${badge}</span></button>`;
  }).join('');
  grid.scrollTop = scroll;
  if (focusItem) grid.querySelector(`[data-item="${focusItem}"]`)?.focus({ preventScroll: true });
  document.getElementById('armory-inspector').hidden = !cur;
  document.getElementById('armory-empty').hidden = !!cur;
  if (!cur) return;

  const owned = ownsItem(cur.id);
  const wornSlot = [1, 2].find(number => loadout[armoryTab + number] === cur.id);
  const compareSlot = wornSlot === 1 ? 2 : 1;
  const compare = itemFor(loadout[armoryTab + compareSlot]);
  setItemImage('insp-img', cur);
  document.getElementById('insp-name').textContent = cur.name;
  document.getElementById('insp-lv').textContent = !owned ? 'Chưa mở' : wornSlot ? `Đang dùng · Ô ${wornSlot} · Cấp ${cur.lv}` : `Cấp ${cur.lv}`;
  document.getElementById('insp-compare').textContent = compare ? `So với ${compare.name} · Ô ${compareSlot}` : '';
  const from = weaponTab || !compare ? compare : skillNumbers(compare);
  const to = weaponTab ? cur : skillNumbers(cur);
  const stats = weaponTab ? [['Sát thương', 'dmg'], ['Tầm đánh', 'range']]
    : [['Hồi chiêu (giây)', 'cd'], ['Sát thương gốc', 'damage'], ['Hồi máu', 'heal'], ['Hấp thụ', 'shield']];
  document.getElementById('insp-stats').innerHTML = stats.filter(([, attr]) => to[attr] !== undefined).map(([label, attr]) => {
    const old = from?.[attr];
    const better = attr === 'cd' ? to[attr] < old : to[attr] > old;
    const trend = old === undefined || to[attr] === old ? 'same' : better ? 'up' : 'down';
    return `<div><dt>${label}</dt><dd data-trend="${trend}">${old === undefined ? '' : old + ' → '}${to[attr]}</dd></div>`;
  }).join('');
  document.getElementById('insp-stat').textContent = EQUIPMENT_NOTES[cur.id] ?? '';
  const stage = STAGES.find(entry => entry.contract?.item === cur.id);
  const source = document.getElementById('insp-source');
  source.hidden = owned || !stage;
  if (stage) source.textContent = `Ải ${stage.index + 1} · Nhiệm vụ “${stage.contract.title}”`;
  document.getElementById('armory-actions').hidden = !owned;
  for (const [index, id] of ['equip-first', 'equip-second'].entries()) {
    const button = document.getElementById(id);
    const slot = index + 1, equipped = wornSlot === slot;
    button.disabled = equipped;
    button.textContent = equipped ? `Đã gắn ô ${slot}` : `Gắn ô ${slot}`;
  }

  const upgrade = document.getElementById('upgrade-cost');
  const maxed = cur.lv >= 10;
  const lacks = gold < upgradeGold(cur) || materials < cur.lv;
  upgrade.disabled = lacks || maxed;
  upgrade.textContent = maxed ? 'Tối đa' : 'Nâng cấp';
  const cost = `${upgradeGold(cur)} vàng · ${cur.lv} mảnh`;
  document.getElementById('upgrade-status').textContent = maxed ? 'Cấp 10' : lacks ? `Thiếu · ${cost}` : cost;
  const plan = FORGE_PLANS[cur.id];
  document.getElementById('forge-panel').hidden = !plan || !owned;
  if (plan && owned) {
    const unlockedPlan = forgePlans.has(cur.id);
    const active = activeForge.has(cur.id);
    const toggle = document.getElementById('forge-toggle');
    document.getElementById('forge-name').textContent = plan.title;
    document.getElementById('forge-effect').textContent = plan.effect;
    document.getElementById('forge-source').textContent = unlockedPlan ? 'Đã có bản vẽ' : plan.source;
    toggle.hidden = !unlockedPlan;
    toggle.textContent = active ? 'Tháo cải tiến' : 'Lắp cải tiến';
  }
  if (previousFocus?.matches('button:disabled')) {
    grid.querySelector('[aria-pressed="true"]')?.focus();
  }
}
function inspectItem(id) {
  inspectedId = id;
  document.querySelector('.armory-detail').scrollTop = 0;
  renderArmory();
}
function equipInspected(slot) {
  if (!ownsItem(inspectedId)) return toast('Trang bị chưa mở khóa.');
  const key = (armoryTab === 'w' ? 'w' : 's') + slot;
  if (!equipInSlot(key, inspectedId)) return toast('Cần vũ khí thứ hai để đổi ô.');
  renderArmory();
  toast(`Đã lắp vào ô ${slot}.`);
}
function upgradeGold(item) { return 65 + 35 * item.lv; }
function upgradeInspected() {
  if (!ownsItem(inspectedId)) return toast('Trang bị chưa mở khóa.');
  const list = armoryTab === 'w' ? WEAPONS : SKILLS;
  const item = list.find(x => x.id === inspectedId);
  if (item.lv >= 10) return toast('Đã đạt cấp tối đa!');
  const cost = upgradeGold(item);
  if (gold < cost || materials < item.lv) return toast('Thiếu vàng hoặc mảnh Aether.');
  gold -= cost;
  materials -= item.lv;
  playSound('ui', 'loot');
  item.lv++;
  if (item.dmg) item.dmg += 5;
  saveProfile();
  hydrateStaticSprites();
  renderArmory();
  toast(`${item.name} lên LV.${item.lv}!`);
}

function unlockForge(id) {
  if (forgePlans.has(id)) return '';
  forgePlans.add(id);
  activeForge.add(id);
  return ` Đã mở và lắp ${FORGE_PLANS[id].title}. Có thể tháo trong Túi đồ.`;
}

document.getElementById('forge-toggle').addEventListener('click', () => {
  if (!forgePlans.has(inspectedId) || !ownsItem(inspectedId)) return;
  if (activeForge.has(inspectedId)) activeForge.delete(inspectedId);
  else activeForge.add(inspectedId);
  saveProfile();
  renderArmory();
});

function buyMaterials() {
  if (gold < 150) return toast('Không đủ vàng.');
  gold -= 150;
  materials += 2;
  playSound('ui', 'loot', { pitch: .88 });
  saveProfile();
  hydrateStaticSprites();
  toast('Nhận 2 mảnh Aether.');
}
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(window._t); window._t = setTimeout(() => t.classList.add('hidden'), 1800);
}

// ==================== 5. COMBAT ENGINE WITH REAL PIXEL SPRITES ====================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const minimap = document.getElementById('minimap').getContext('2d');
ctx.imageSmoothingEnabled = false;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let st = null, raf = null, atkHold = false;
const portrait = matchMedia('(orientation: portrait)');
const coarse = matchMedia('(pointer: coarse)');
let handheldMode = false, portraitBlocked = false, orientationFocus;
const keys = {}, joy = { active: false, vx: 0, vy: 0, sx: 0, sy: 0 };

function startBattle(startStage = 1, trialId, guide = false) {
  stopBattle();
  const trial = trialId ? { ...TRIALS[trialId], id: trialId, best: 0, target: trialId === 'bronze' ? 1 : 2 } : null;
  const h = trial ? HEROES.find(hero => hero.id === trial.hero) : HEROES[heroIdx];
  if (trial) {
    const weapon = itemFor(trial.weapon);
    const skill = itemFor(trial.skill);
    trial.loanWeapon = { ...weapon, dmg: weapon.dmg - (weapon.lv - 1) * 5, lv: 1 };
    trial.loanSkill = skill ? { ...skill, lv: 1 } : null;
  }
  const journey = trial ? null : journeys[h.id];
  const stats = journey ? journeyStats(h, journey) : { maxHp: h.hp, atkMult: h.atk };
  const quest = makeQuest(startStage);
  if (quest.contract && unlocked.has(quest.contract.item)) quest.contract.claimed = true;
  if (rescues.has(startStage)) {
    quest.rescue.reported = true;
    quest.rescue.done = quest.expedition?.goal !== 'rescue';
  }
  const discovery = trial ? null : makeDiscovery(startStage, discoveries[startStage]);
  const landmarks = [...quest.objectives, quest.guide, quest.rescue, ...(discovery ? [...discovery.steps, discovery.exit] : [])];
  if (quest.contract && !quest.contract.linked) landmarks.push(quest.contract);
  const region = regionFor(startStage - 1);
  const pumpRoute = records[h.id].pumpRoute;
  const field = pumpField(startStage, region, pumpRoute, forgePlans.has('maul'));
  const devices = trial ? [] : [...stageDevices(quest.expedition, region, quest), ...field.devices];
  const water = trial ? (trial.water ? [trial.water] : []) : [...waterZones(quest.expedition, quest), ...field.water];
  if (field.mechanic) landmarks.push(field.mechanic);
  const courier = startStage === COURIER_RETURN && rescues.has(COURIER_RESCUE)
    ? { x: quest.guide.x, y: quest.guide.y - 118, label: 'Nhờ Vân chỉ lối bờ đông', used: false }
    : null;
  for (const gate of devices.filter(device => device.kind === 'gate')) {
    gate.barrier = { x: gate.x - 76, y: gate.y - 12, width: 152, height: 24, landmark: true };
  }
  const arena = trial ? createTrialArena(trial)
    : createArena(startStage - 1, [...landmarks, ...devices, ...(courier ? [courier] : [])], discovery, water);
  layoutDiscovery(discovery, quest.guide, arena.props);
  st = {
    run: true, paused: false, tour: guide && !trial && startStage === FIRST_SKILL_STAGE ? { walked: 0, casted: false } : null, chapter: startStage, trial, arena, quest, discovery, devices, water, courier, mechanic: field.mechanic, pumpRoute, questDialog: false, touchInput: false,
    camps: arena.camps.map(camp => ({ ...camp, clear: false })),
    fauna: arena.fauna.map(animal => ({ ...animal })), tick: 0, bossReady: false, shake: 0, combo: 0, comboT: 0,
    p: { ...arena.region.start, hp: stats.maxHp, ...stats, spd: h.spd, hero: h, slot: 1, dashCd: 0, dashT: 0, dvx: 0, dvy: 0, s1Cd: 0, s2Cd: 0, ult: 0, inv: 0, fx: trial ? 0 : 1, fy: -1 },
    enemies: [], proj: [], slashes: [], texts: [], fields: [], impacts: [], bursts: [], sigPulses: [], forgeImpacts: [],
    ...(journey ? rankProgress(journey.xp) : { level: 1, xp: 0, goal: 1 }), journey, earnedXp: 0, kills: 0, draft: false, frozen: 0,
    stance: h.id === 'kael' ? stance : null,
    blessings: new Set(journey?.perks), draftOptions: [], pauseMenu: false,

  };
  if (trial) {
    trial.foes.forEach((foe, index) => {
      spawnEnemy(foe.kind, foe, 'trial', index);
      const enemy = st.enemies.at(-1);
      if (enemy.boss) {
        enemy.cd = 65;
        enemy.awake = true;
      }
    });
  } else {
    populateCamps();
    populateQuestGuards();
    if (discovery?.progress === 2) spawnSiteGuards(discovery.steps.at(-1), discovery.guards);
  }
  setMusic({ screen: 'combat', chapter: startStage, trial: trialId });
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
  releaseInputs();
}

function spawnEnemy(kind, { x, y }, camp, index) {
  const info = FOES[kind];
  const stage = STAGES[st.chapter - 1];
  const { health, damage } = threatStats(info, stage, st.trial);
  const veteran = !st.trial ? veteranFor(stage, kind, camp, index) : undefined;
  st.enemies.push({ ...info, kind, boss: Boolean(info.name), hp: health, maxHp: health, damage,
    x, y, homeX: x, homeY: y, camp, awake: false,
    cd: 25 + index * 13, side: index % 2 ? -1 : 1, healsLeft: 3, flash: 0, facing: Math.PI / 2, attack: null,
    veteran, label: veteran?.label ?? info.label,
  });
}
function spawnGroup(formation, site, camp = null) {
  const start = st.arena.region.start;
  const approach = Math.atan2(start.y - site.y, start.x - site.x);
  formation.forEach((kind, index) => {
    const angle = approach + index * Math.PI * 2 / formation.length;
    const gap = formation.length === 1 ? 0 : 44;
    const fallback = { x: site.x + Math.cos(angle) * gap, y: site.y + Math.sin(angle) * gap };
    const role = FOES[kind].attackStyle;
    const back = ['shot', 'bomb', 'pool', 'heal', 'ward'].includes(role);
    const side = (index % 2 ? -1 : 1) * (25 + 21 * Math.floor(index / 2));
    const depth = back ? -32 : role === 'charge' || role === 'hook' ? 18 : 34;
    const position = {
      x: site.x + Math.cos(approach) * depth - Math.sin(approach) * side,
      y: site.y + Math.sin(approach) * depth + Math.cos(approach) * side,
    };
    spawnEnemy(kind, camp !== null && canStand(position.x, position.y, st.arena.props) ? position : fallback, camp, index);
  });
}
function spawnSiteGuards(point, formation = point.formation) {
  const slots = [[-44, 37], [43, 35], [0, 76], [-65, 5], [65, 8], [0, 39]]
    .map(([dx, dy]) => ({ x: point.x + dx, y: point.y + dy }))
    .filter(slot => canStand(slot.x, slot.y, st.arena.props));
  formation.forEach((kind, i) => spawnEnemy(kind, slots[i] ?? point, point.squad, i));
}
function populateQuestGuards() {
  const { quest } = st;
  for (const point of [...quest.objectives, quest.rescue, quest.contract]) {
    if (!point || point.done || point.claimed || point.linked || (st.chapter === CELLS_STAGE && point === quest.rescue)) continue;
    const before = st.enemies.length;
    spawnSiteGuards(point);
    if (point === quest.objectives[0] && quest.expedition?.goal === 'extraction') {
      for (const enemy of st.enemies.slice(before)) {
        enemy.patrol = true;
        enemy.facing = Math.atan2(point.y - enemy.y, point.x - enemy.x) + enemy.side * .7;
      }
    }
  }
}
function guardsAt(point) {
  return point.squad ? st.enemies.filter(enemy => enemy.camp === point.squad && enemy.hp > 0).length : 0;
}

function populateCamps() {
  const stage = STAGES[st.chapter - 1];
  const decision = records[st.p.hero.id].choice;
  st.camps.forEach((camp, index) => {
    const group = formationFor(stage, 'camp', index);
    if (decision === 1 && index === st.camps.length - 1 &&
        ((st.p.hero.id === 'kael' && stage.act === 5) || (st.p.hero.id === 'vex' && stage.act === 4))) group.push('guard');
    spawnGroup(group, camp, index);
  });
}

function checkCamps() {
  for (const [index, camp] of st.camps.entries()) {
    if (camp.clear || st.enemies.some(enemy => enemy.camp === index)) continue;
    camp.clear = true;
    const p = st.p;
    const healing = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * .24));
    p.hp += healing;
    st.texts.push({ x: p.x, y: p.y - 42, txt: healing ? `Dẹp trại · +${healing} HP` : 'Đã dẹp trại', c: '#98f0b9', life: 85 });
  }
  const goal = st.quest.expedition?.goal;
  if (st.bossReady || st.quest.phase !== 'reported') return;
  if (goal && goal !== 'duel' && goal !== 'boss') return;
  if (!goal && st.camps.some(camp => !camp.clear)) return;
  st.bossReady = true;
  const roster = st.chapter === PRESSURE_STAGE ? ['pressure'] : STAGES[st.chapter - 1].waves.at(-1);
  const site = st.arena.region.boss;
  spawnGroup(goal === 'duel' ? roster.slice(0, 1) : roster, site);
  if (goal === 'duel') {
    const commander = st.enemies.at(-1);
    if (!commander.boss) {
      commander.label = 'Chỉ huy · ' + (commander.label ?? 'Tiền đồn');
      commander.hp = commander.maxHp = Math.round(commander.maxHp * 1.8);
      commander.damage = Math.round(commander.damage * 1.12);
    }
  }
  if (st.chapter === PRESSURE_STAGE) {
    const boss = st.enemies.at(-1);
    boss.cd = 16;
    st.pressureBossStart = { ...boss };
  }
  if (st.chapter === DEEP_SLUICE && st.pumpRoute === 'workshop') {
    const boss = st.enemies.find(enemy => enemy.boss && enemy.camp === null);
    const position = [{ x: site.x + 124, y: site.y }, { x: site.x - 124, y: site.y }, site]
      .find(point => canStand(point.x, point.y, st.arena.props)) ?? site;
    spawnEnemy('aegis', position, null, 0);
    boss.wardSource = st.enemies.at(-1);
    boss.wardUntil = Infinity;
  }
}

function capturePressureCheckpoint() {
  if (!st.pressureBossStart || st.checkpoint || st.quest.rescue.following) return;
  const { p, arena, pressureBossStart } = st;
  if (Math.hypot(p.x - pressureBossStart.x, p.y - pressureBossStart.y) > 410) return;
  const safe = [[0, 204], [170, 128], [-170, 128], [0, -204]]
    .map(([x, y]) => ({ x: pressureBossStart.x + x, y: pressureBossStart.y + y }))
    .find(point => canStand(point.x, point.y, arena.props, 18));
  if (!safe) return;
  st.checkpoint = {
    safe, slot: p.slot, ult: p.ult,
  };
  toast('Đã lưu điểm thử lại trước Gác Van.');
}

function retryPressureBoss() {
  const { checkpoint, p } = st;
  closeOverlay('ov-result');
  Object.assign(p, checkpoint.safe, {
    hp: p.maxHp, slot: checkpoint.slot, ult: checkpoint.ult,
    action: null, chain: 0, chainTime: 0, queuedCast: null,
    dashCd: 0, dashT: 0, s1Cd: 0, s2Cd: 0, inv: 45, guard: 0, riposte: 0, wardTime: 0, wardHp: 0,
    moveX: 0, moveY: 0, momentumUntil: 0, harvestAt: 0, finisherWardAt: 0,
  });
  face(p, Math.atan2(st.pressureBossStart.y - p.y, st.pressureBossStart.x - p.x));
  p.touchFacing = Math.atan2(p.fy, p.fx);
  st.enemies = st.enemies.filter(enemy => enemy.kind !== 'pressure');
  st.enemies.push({ ...st.pressureBossStart });
  Object.assign(st, {
    run: true, paused: false, kills: 0, pressureDefeated: false, shake: 0, combo: 0, comboT: 0, frozen: 0,
    proj: [], slashes: [], texts: [], fields: [], impacts: [], bursts: [], sigPulses: [], forgeImpacts: [], lastHit: null,
  });
  lastFrame = null;
  accumulated = 0;
  canvas.focus({ preventScroll: true });
  raf = requestAnimationFrame(loop);
}

function availablePortals() {
  if (st.trial) return [];
  const all = [];
  const { chapter, arena, won, p } = st;
  const record = records[p.hero.id];
  if (chapter > 1 && record.cleared >= chapter - 1) {
    all.push({ ...arena.region.backward, to: chapter - 1, label: 'Cổng về ' + STAGES[chapter - 2].name });
  }
  if (won && chapter < STAGES.length) {
    all.push({ ...arena.region.onward, to: chapter + 1, label: 'Cổng tới ' + STAGES[chapter].name });
  }
  return all;
}
function travelPortal(portal) {
  if (st.quest.rescue.following) {
    showQuestDialog(st.quest.rescue.name, 'Đưa tôi về chỗ ' + st.quest.npc + ' trước khi đi qua cổng nhé.');
    return;
  }
  selectedStage = portal.to;
  stopNarration();
  playSound('ui', 'portal');
  startBattle(selectedStage);
  const chapter = STAGES[selectedStage - 1];
  showQuestDialog('Người kể', chapterOpening(st.p.hero.id, selectedStage), {
    sprite: REGION_ART[chapter.act], context: `Ải ${selectedStage} · ${chapter.name}`, clip: chapterStory(selectedStage).id,
  });
}

function objectiveGuards(point) {
  const { quest, p } = st;
  if (quest.expedition?.goal !== 'extraction' || point !== quest.objectives[0]) return guardsAt(point);
  return st.enemies.filter(enemy => enemy.hp > 0 && enemy.camp === point.squad &&
    (Math.hypot(enemy.x - point.x, enemy.y - point.y) <= 102 ||
      (enemy.awake && Math.hypot(enemy.x - p.x, enemy.y - p.y) <= 135))).length;
}
function deviceInteractions() {
  if (st.quest.phase === 'offer') return [];
  return st.devices.filter(device => !device.used &&
    (['lift', 'decoy'].includes(device.kind) || (['conduit', 'backflow'].includes(device.kind) && st.bossReady && !st.won)));
}
function sendCourier() {
  if (st.quest.rescue.following) {
    toast('Đưa người đang đi cùng về trạm trước khi xuống đò.');
    return;
  }
  const landing = st.quest.objectives.find(point => (point.x < 1280) !== (st.quest.guide.x < 1280));
  if (!landing) return;
  Object.assign(st.p, { x: landing.x, y: landing.y, inv: Math.max(st.p.inv, 80) });
  st.courier.used = true;
  showQuestDialog('Vân', 'Lối đò đưa bạn sang bờ bên kia. Có thể tìm nhóm mắc kẹt hoặc tiếp tục nhiệm vụ ngay.');
}
function useDevice(device) {
  if (device.kind === 'lift') {
    if (st.quest.rescue.following) return toast('Đưa người đang đi cùng về trạm trước khi dùng thang.');
    Object.assign(st.p, device.landing);
    st.p.inv = Math.max(st.p.inv, 36);
    return;
  }
  if (device.kind === 'backflow') {
    const pool = st.water.find(zone => zone.dry);
    const boss = st.enemies.find(enemy => enemy.boss && enemy.hp > 0 &&
      Math.hypot(enemy.x - pool.x, enemy.y - pool.y) <= pool.radius);
    if (!boss) return toast('Dụ Khối Đá vào vạch hộc xả trước.');
    pool.dry = false;
    boss.attack = boss.travel = null;
    boss.cd = Math.max(boss.cd, 125);
    boss.exposed = 116;
    boss.wetUntil = st.tick + 210;
    ring(pool, pool.radius, '#99e9ef');
    toast('Nước dội vào Khối Đá. Tranh thủ phản công!');
  } else if (device.kind === 'conduit') {
    const boss = st.enemies.find(enemy => enemy.boss && enemy.hp > 0 &&
      Math.hypot(enemy.x - device.x, enemy.y - device.y) <= 165);
    if (!boss) return toast('Dụ Hộ Vệ vào vòng phong ấn trước.');
    boss.attack = null;
    boss.travel = null;
    boss.cd = Math.max(boss.cd, 155);
    boss.exposed = 138;
    ring(device, 165, '#a3e3ff');
    toast('Hộ Vệ lộ sơ hở. Áp sát phản công!');
  } else {
    const guards = st.enemies.filter(enemy => enemy.camp === st.quest.objectives[0].squad &&
      enemy.hp > 0 && !enemy.awake);
    if (!guards.length) return toast('Đội canh đã báo động. Hạ họ để mở đường.');
    for (const enemy of guards) {
      enemy.lure = { x: device.x, y: device.y, until: st.tick + 268 };
      enemy.attack = null;
    }
    ring(device, 62, '#eac182');
    toast('Đội canh đang rời chốt. Qua lấy sơ đồ.');
  }
  device.used = true;
}

function nearbyInteraction() {
  if (st.trial) return;
  const { quest, p } = st;
  const candidates = [
    { kind: 'guide', point: quest.guide, label: 'Nói chuyện với ' + quest.npc },
  ];
  if (quest.phase === 'active' && quest.mode !== 'hunt') {
    const remaining = quest.objectives.filter(point => !point.done);
    const offered = ['sequence', 'relay'].includes(quest.mode) && quest.expedition?.terrain !== 'shortcut'
      ? remaining.slice(0, 1) : remaining;
    for (const point of offered) candidates.push({ kind: 'objective', point, label: point.action });
  }
  if (quest.contract && !quest.contract.linked && !quest.contract.done && !quest.contract.claimed && quest.phase !== 'offer') {
    candidates.push({ kind: 'contract', point: quest.contract, label: quest.contract.action });
  }
  if (!quest.rescue.done && !quest.rescue.following &&
      (quest.expedition?.goal !== 'rescue' || quest.phase === 'return')) candidates.push({ kind: 'rescue', point: quest.rescue, label: 'Giúp ' + quest.rescue.name });
  const trace = discoveryInteraction(st.discovery);
  if (trace) candidates.push(trace);
  const note = st.arena.scene?.note;
  if (note) candidates.push({ kind: 'scene', point: note, label: note.title });
  for (const point of deviceInteractions()) candidates.push({ kind: 'device', point, label: point.label });
  if (st.mechanic) candidates.push({ kind: 'mechanic', point: st.mechanic, label: 'Hỏi Định về thang hàng' });
  if (st.courier && !st.courier.used) candidates.push({ kind: 'courier', point: st.courier, label: st.courier.label });
  if (quest.expedition?.goal === 'extraction' && quest.phase === 'return') {
    candidates.push({ kind: 'extract', point: st.arena.region.boss, label: 'Ra cửa rút lui' });
  }
  for (const point of availablePortals()) candidates.push({ kind: 'portal', point, label: point.label });
  return candidates
    .map(entry => ({ ...entry, distance: Math.hypot(entry.point.x - p.x, entry.point.y - p.y) }))
    .filter(entry => entry.distance <= 66)
    .sort((a, b) => a.distance - b.distance)[0];
}
function showQuestDialog(speaker, line, { sprite, context = '', topics = [], primary, primaryLabel = 'Tiếp tục', clip } = {}) {
  playSound('ui', 'talk');
  duckMusic(true);
  st.paused = st.questDialog = true;
  releaseInputs();
  document.getElementById('quest-speaker').textContent = speaker;
  document.getElementById('quest-context').textContent = context;
  const portrait = document.getElementById('quest-portrait');
  const art = sprite && menuSprite(sprite);
  portrait.hidden = !art;
  if (art) portrait.src = art;
  const body = document.getElementById('quest-dialog-text');
  body.textContent = line;
  const options = document.getElementById('quest-topics');
  options.hidden = !topics.length;
  const buttons = topics.map(([label, answer, voice]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => {
      for (const topic of buttons) topic.setAttribute('aria-pressed', String(topic === button));
      playSound('ui', 'talk', { pitch: 1.1 });
      body.textContent = answer;
      cueNarration('quest-voice', voice);
    };
    return button;
  });
  options.replaceChildren(...buttons);
  const action = document.getElementById('quest-primary');
  action.textContent = primaryLabel;
  action.onclick = primary ?? closeQuestDialog;
  document.getElementById('quest-leave').hidden = !primary;
  openOverlay('quest-dialog');
  cueNarration('quest-voice', clip);
  document.getElementById('quest-interact').hidden = true;
}
function talkToGuide(quest, line, offer = false) {
  const stage = STAGES[st.chapter - 1];
  const [opening, history] = guideLines(st.chapter, stage);
  const routeHint = quest.expedition && (offer || quest.phase === 'active') ? quest.brief : fieldHint(quest);
  const voiced = st.chapter <= STAGES_PER_ACT;
  const topics = [['Việc cần làm', routeHint], ['Chuyện ở đây', history, voiced ? `guide-${st.chapter}-1` : null]];
  if (st.chapter === FIRST_SKILL_STAGE) topics.push(['Tiếng gõ sau cửa', GUIDE_REPLIES.west, 'tam-west']);
  if (st.discovery && st.discovery.progress < 3) topics.push(['Lối phụ', st.discovery.hint]);
  const contract = quest.contract;
  const rewards = [];
  if (st.chapter === PUMP_STATION) rewards.push('Đưa Định về đây. Anh ấy giữ bản vẽ Lõi Dội Va cho búa của Soren.');
  if (st.chapter === PIPE_JUNCTION) rewards.push('Nếu thông được Lối kho tời, tôi sẽ giao bản vẽ Dây Cung Xuyên Tuyến cho Iona.');
  if (contract && !contract.claimed) rewards.push(contract.linked ? 'Mở van rồi về báo tôi. Tôi sẽ chỉ bạn chiêu Lốc Kiếm.'
    : `${contract.objective}, rồi đem về đây. Tôi sẽ đưa bạn ${itemFor(contract.item).name}.`);
  if (rewards.length) topics.splice(1, 0, ['Phần thưởng', rewards.join(' ')]);
  showQuestDialog(quest.npc, line || opening, {
    sprite: quest.sprite, context: quest.title, topics, clip: !line && voiced ? `guide-${st.chapter}-0` : null,
    primaryLabel: offer ? 'Nhận nhiệm vụ' : 'Quay lại',
    primary: offer ? () => {
      quest.phase = 'active';
      playSound('ui', 'accept');
      closeQuestDialog();
    } : null,
  });
}
function closeQuestDialog() {
  if (!st?.questDialog) return;
  st.paused = st.questDialog = false;
  stopNarration();
  duckMusic(false);
  closeOverlay('quest-dialog');
}
function inspectTrace(point) {
  const trail = st.discovery;
  trail.progress = point.index + 1;
  discoveries[st.chapter] = trail.progress;
  const finished = trail.progress === 3;
  if (trail.progress === 2) spawnSiteGuards(trail.steps.at(-1), trail.guards);
  if (finished) {
    gold += 45;
    materials += 2;
    st.arena.props = st.arena.props.filter(prop => prop !== trail.gate.panel);
  }
  saveProfile();
  playSound('ui', finished ? 'loot' : 'accept');
  showQuestDialog(trail.name, point.line, {
    context: finished ? 'Đã mở lối tắt · 45 vàng và 2 mảnh' : `Dấu tích ${trail.progress}/3`,
  });
}

function inspectScene(point) {
  const first = !sceneNotes.has(st.chapter);
  if (first) {
    sceneNotes.add(st.chapter);
    saveProfile();
  }
  showQuestDialog(point.title, point.line, { context: first ? 'Đã ghi vào Nhật ký' : 'Ghi chép hiện trường' });
}

function interactQuest() {
  if (!playable()) return;
  const hit = nearbyInteraction();
  if (!hit) return;
  const q = st.quest;
  if (hit.kind === 'portal') return travelPortal(hit.point);
  if (hit.kind === 'device') return useDevice(hit.point);
  if (hit.kind === 'scene') return inspectScene(hit.point);
  if (hit.kind === 'courier') return sendCourier();
  if (hit.kind === 'mechanic') return showQuestDialog(st.mechanic.name, st.mechanic.line, {
    sprite: 'n_engineer', context: 'Thang hàng', topics: [
      ['Thang đi đâu?', 'Thang đưa bạn tới sát kho tời. Dùng thang bên kho để quay về đây.'],
      ['Có gì trong kho?', 'Lính khiên che cho Trụ Khiên trong lối hẹp. Nếu thấy sợi sáng nối hai con, đánh vào con ở đầu bên kia.'],
    ],
  });
  if (hit.kind === 'extract') {
    if (q.rescue.following) return toast('Đưa người đang đi cùng về trạm trước.');
    q.extracted = true;
    return;
  }
  const guards = objectiveGuards(hit.point);
  if (guards) {
    toast(`Hạ ${guards} địch canh trước khi tương tác.`);
    return;
  }
  if (hit.kind === 'trace') return inspectTrace(hit.point);
  if (hit.kind === 'objective') {
    const point = hit.point;
    if (point.defense) {
      if (!point.holding) {
        point.holding = true;
        const stage = STAGES[st.chapter - 1];
        point.hold = 180 + Math.round(stage.difficulty * 120);
        point.secondWaveAt = stage.act > 0 ? Math.floor(point.hold / 2) : 0;
        spawnSiteGuards(point, formationFor(stage, 'reinforce'));
      }
    } else finishObjective(point);
    return;
  }
  if (hit.kind === 'contract') {
    q.contract.done = true;
    ring(q.contract, 34, '#a6efcc');
    toast('Đã lấy vật nhiệm vụ. Quay lại báo người giữ trạm.');
    return;
  }
  if (hit.kind === 'rescue') {
    showQuestDialog(q.rescue.name, q.rescue.line, {
      sprite: q.rescue.sprite, context: 'Hộ tống', topics: [
        ['Đi bằng lối nào?', `Dẫn tôi về chỗ ${q.npc}. Tôi sẽ bám đường bạn đi, kể cả khi phải vòng qua chốt gác.`],
      ],
      primaryLabel: 'Đi theo tôi',
      primary: () => {
        q.rescue.following = true;
        q.rescue.trail = [{ x: st.p.x, y: st.p.y }];
        q.rescue.cursor = 0;
        closeQuestDialog();
      },
    });
    return;
  }
  if (q.phase === 'offer') return talkToGuide(q, '', true);
  const openingReport = q.phase === 'return' && st.chapter === FIRST_SKILL_STAGE;
  const lines = [];
  if (q.phase === 'active') {
    const remaining = q.objectives.filter(point => !point.done).length;
    if (remaining) lines.push(`Còn ${remaining} điểm trên bản đồ. Tôi sẽ đợi ở đây.`);
  }
  else if (q.phase === 'return' && q.expedition?.goal === 'rescue' && !q.rescue.done) {
    lines.push(`Lối đã mở. Tìm ${q.rescue.name} trên bản đồ rồi dẫn về đây.`);
  }
  else if (q.phase === 'return' && q.expedition?.goal === 'extraction') {
    lines.push('Hãy đến cửa rút lui được đánh dấu trên bản đồ.');
  }
  else if (q.phase === 'return') {
    q.phase = 'reported';
    lines.push(q.report);
    const heroId = st.p.hero.id;
    if (st.chapter === PRESSURE_STAGE) lines.push('Gác Van Đồng đã ra khỏi buồng máy. Đợi nó giơ khiên rồi áp sát dùng Lốc Kiếm.');
    if (st.chapter === PIPE_JUNCTION) lines.push(PUMP_ROUTES[q.chosenRoute].outcome);
    if (st.chapter === PUMP_STATION && q.rescue.done) lines.push('Định sẽ sửa thang hàng ở Đường Ống Đông.');
    if (st.chapter === STAGES_PER_ACT && !signatures.has(heroId)) {
      signatures.add(heroId);
      saveProfile();
      lines.push(`Đã mở tuyệt kỹ ${SIGNATURES[heroId].title}. Dùng F khi thanh lực đầy.`);
    }
  }
  if (q.contract?.done && !q.contract.claimed) {
    q.contract.claimed = true;
    playSound('ui', 'loot');
    const item = itemFor(q.contract.item);
    unlocked.add(item.id);
    const slots = item.type ? ['w1', 'w2'] : ['s1', 's2'];
    const empty = slots.find(slot => !loadout[slot]);
    if (empty) equipInSlot(empty, item.id);
    else saveProfile();
    lines.push(q.contract.linked ? `Nhận ${item.name}. ${empty ? 'Đã lắp vào ô chiêu. Bấm E hoặc nút kỹ năng đầu để thử.' : 'Có thể lắp trong Túi đồ.'}`
      : `Việc “${q.contract.title}” đã xong. Nhận ${item.name}. Có thể lắp trong Túi đồ.`);
  }
  if (q.rescue.done && !q.rescue.reported) {
    q.rescue.reported = true;
    rescues.add(st.chapter);
    gold += 36;
    materials += 1;
    saveProfile();
    lines.push('Cảm ơn đã dẫn người về. Nhận 36 vàng và 1 mảnh Aether.');
  }
  if (openingReport && st.tour) {
    showQuestDialog(q.npc, [GUIDE_REPLIES.cleared, ...lines].join('\n\n'), {
      sprite: q.sprite, context: 'Thực hành kỹ năng', clip: 'tam-cleared',
    });
  } else talkToGuide(q, lines.join(' ') || 'Theo dấu trên bản đồ. Tôi sẽ đợi ở đây.');
}

function finishObjective(point) {
  const q = st.quest;
  point.done = true;
  if (!point.xpGranted) {
    point.xpGranted = true;
    const stage = STAGES[st.chapter - 1];
    gainJourneyXp(journeyXpFor(stage, st.journey, 20 + stage.act * 3, false));
  }
  if (st.chapter === FIRST_SKILL_STAGE && q.contract) q.contract.done = true;
  if (st.chapter === CELLS_STAGE && point.route) {
    spawnSiteGuards(q.rescue, point.route === 'main' ? ['guard'] : ['slime']);
    toast('Đã mở lối. Tìm Vệ phía sau dãy buồng.');
  }
  if (q.mode === 'relay' && q.objectives[0] === point) q.relayTicks = q.relaySeconds * 60;
  if (q.objectives.every(objective => objective.done)) q.relayTicks = 0;
  const index = q.objectives.indexOf(point);
  if ((q.expedition?.terrain === 'sluice' && index === 0) || q.expedition?.terrain === 'shortcut') {
    const gate = st.devices.filter(device => device.kind === 'gate')[index];
    if (gate) {
      gate.used = true;
      st.arena.props = st.arena.props.filter(prop => prop !== gate.barrier);
      if (q.expedition.terrain === 'sluice' && st.water[0]) st.water[0].radius = 52;
    }
  }
  if (point.route) q.chosenRoute = point.route;
  if (point.route || q.expedition?.terrain === 'shortcut' || q.objectives.every(objective => objective.done)) q.phase = 'return';
  playSound('ui', 'accept');
  ring(point, 34, '#f8dc8b');
  st.texts.push({ x: point.x, y: point.y - 30, txt: 'Đã hoàn thành', c: '#f8dc8b', life: 65 });
}
function updateObjectives() {
  const q = st.quest;
  if (q.phase !== 'active') return;
  if (q.mode === 'hunt' && !guardsAt(q.objectives[0])) finishObjective(q.objectives[0]);
  if (q.relayTicks > 0 && --q.relayTicks === 0) {
    q.objectives[0].done = false;
    toast('Hết thời gian nối tín hiệu. Bật lại điểm đầu.');
  }
  for (const point of st.quest.objectives) {
    if (!point.holding || point.done || guardsAt(point) ||
        Math.hypot(point.x - st.p.x, point.y - st.p.y) > 106) continue;
    if (--point.hold === point.secondWaveAt && point.secondWaveAt > 0) {
      spawnSiteGuards(point, formationFor(STAGES[st.chapter - 1], 'reinforce', 1));
      toast('Đợt tiếp viện thứ hai đang đến.');
    }
    if (point.hold <= 0) finishObjective(point);
  }
}
function movePlayer(dx, dy) {
  const { p, arena, quest: { rescue } } = st;
  moveInWorld(p, dx, dy, arena.props, 10, rescue.following ? (x, y) => {
    const last = rescue.trail.at(-1);
    if (Math.hypot(x - last.x, y - last.y) >= 6) rescue.trail.push({ x, y });
  } : null);
}
function updateEscort() {
  const { rescue, guide, expedition } = st.quest;
  if (!rescue.following) return;
  const p = st.p;
  const distanceToGuide = Math.hypot(guide.x - p.x, guide.y - p.y);
  if (expedition?.ambush && !rescue.ambushSpawned && distanceToGuide < 245) {
    rescue.ambushSpawned = true;
    spawnSiteGuards({
      x: (p.x + guide.x) / 2, y: (p.y + guide.y) / 2, squad: rescue.squad,
    }, formationFor(STAGES[st.chapter - 1], 'reinforce'));
    toast('Có địch chặn lối về trạm.');
  }
  // Consume points as soon as the NPC reaches them. No distance band can stall the queue.
  while (rescue.cursor < rescue.trail.length - 1) {
    const point = rescue.trail[rescue.cursor];
    if (Math.hypot(point.x - rescue.x, point.y - rescue.y) > 3) break;
    rescue.cursor++;
  }
  if (rescue.cursor > 60) {
    rescue.trail.splice(0, rescue.cursor);
    rescue.cursor = 0;
  }
  const finalPoint = rescue.cursor === rescue.trail.length - 1;
  const point = finalPoint ? p : rescue.trail[rescue.cursor];
  const dx = point.x - rescue.x, dy = point.y - rescue.y, distance = Math.hypot(dx, dy);
  const gap = finalPoint ? 24 : 0;
  if (distance > gap) {
    const speed = Math.min(5.6, distance - gap);
    moveInWorld(rescue, dx / distance * speed, dy / distance * speed, st.arena.props, 5);
  }
  if (Math.hypot(guide.x - rescue.x, guide.y - rescue.y) <= 68 && distanceToGuide <= 80 && !guardsAt(rescue)) {
    rescue.following = false;
    rescue.done = true;
    rescue.trail = [];
    st.texts.push({ x: rescue.x, y: rescue.y - 32, txt: 'Đã về đến trạm', c: '#a6efcc', life: 71 });
  }
}

function curW() { return st.trial?.loanWeapon ?? itemFor(loadout['w' + st.p.slot]); }
function skillInSlot(slot) {
  if (st.trial) return slot === 1 ? st.trial.loanSkill : null;
  const equipped = itemFor(loadout['s' + slot]);
  const loan = slot === 1 && st.tour && st.quest.phase === 'reported' && !loadout.s1 && !loadout.s2;
  return equipped ?? (loan ? itemFor('spin') : null);
}
function playable() { return st?.run && !st.paused && !portraitBlocked; }
function swapWeapon() {
  if (!playable() || st.trial || st.p.action || !loadout.w2) return;
  st.p.slot = 3 - st.p.slot;
  playSound('ui', 'click', { pitch: .72 });
  st.p.chain = 0;
}
function openPause() {
  if (!playable()) return;
  st.paused = st.pauseMenu = true;
  duckMusic(true);
  releaseInputs();
  document.getElementById('pause-return').textContent = st.trial ? 'Về Nhật ký' : 'Thoát về Sảnh';
  const perks = [...st.blessings].map(id => BLESSINGS[id][0]);
  if (st.journey?.vitality) perks.push(`Hồi Sức ×${st.journey.vitality}`);
  document.getElementById('pause-build').textContent = st.trial ? st.trial.brief
    : perks.length ? 'Nội tại đã học · ' + perks.join(', ') : 'Chưa học nội tại.';
  document.getElementById('touch-aim').checked = touchAssist;

  openOverlay('ov-pause');
}
function resumeGame() {
  if (!st?.pauseMenu) return;
  st.paused = st.pauseMenu = false;
  duckMusic(false);
  closeOverlay('ov-pause');
}
function showDraft() {
  st.paused = st.draft = true;
  duckMusic(true);
  playSound('ui', 'level');
  st.draftOptions = draftChoices(st.blessings, st.level, Boolean(loadout.s1 || loadout.s2));
  document.getElementById('draft-title').textContent = `Cấp ${st.level} · Chọn nội tại`;
  document.getElementById('draft-choices').innerHTML = st.draftOptions.map(id => {
    const [name, effect] = BLESSINGS[id];
    const summary = DRAFT_SUMMARIES[id];
    const text = draftLabel(id, summary);
    return `<button onclick="pickBuff('${id}')" class="draft-choice" title="${effect}">
      <img src="${DATA_URLS[summary.icon]}" class="pixel" alt="">
      <span><strong>${name}</strong><small>${text}</small></span></button>`;
  }).join('');
  releaseInputs();
  openOverlay('ov-draft');
}
function draftLabel(id, summary) {
  if (id === 'heal' && st.journey.vitality >= 3) return 'Hồi ngay 45 HP';
  return (curW().type === 'ranged' && summary.ranged) || summary.text;
}
function pickBuff(type) {
  if (!st?.draft || !st.draftOptions.includes(type)) return;
  st.journey.spent++;
  if (type === 'heal') {
    if (st.journey.vitality < 3) st.journey.vitality++;
    syncJourney();
    st.p.hp = Math.min(st.p.maxHp, st.p.hp + 45);
  } else {
    st.blessings.add(type);
    st.journey.perks.push(type);
    syncJourney();
  }
  saveProfile();
  st.draftOptions = [];
  st.paused = st.draft = false;
  playSound('ui', 'accept');
  duckMusic(false);
  closeOverlay('ov-draft');
}

function onFinisher(action) {
  if (!action?.finisher || action.blessingTriggered) return;
  action.blessingTriggered = true;
  const p = st.p;
  if (st.blessings.has('tempo')) {
    p.s1Cd = Math.max(0, p.s1Cd - 72);
    p.s2Cd = Math.max(0, p.s2Cd - 72);
  }
  if (st.blessings.has('ward') && !(p.finisherWardAt > st.tick)) {
    p.wardHp = Math.max(p.wardHp || 0, 22);
    p.wardTime = Math.max(p.wardTime || 0, 180);
    p.finisherWardAt = st.tick + 480;
    ring(p, 31, '#94d6f0');
  }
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
function aimSolution(p, maxDistance, manualAngle = null) {
  if (manualAngle !== null) return { angle: manualAngle, target: null };
  const direction = movement();
  const moving = Math.hypot(direction.x, direction.y) > .2;
  const facing = Math.atan2(p.fy, p.fx);
  if (st.touchInput) {
    const angle = moving ? Math.atan2(direction.y, direction.x) : p.touchFacing ?? facing;
    const target = touchAssist ? touchTarget(p, angle, maxDistance, moving ? Math.PI / 4 : Math.PI / 2) : null;
    return { angle: target ? Math.atan2(target.y - p.y, target.x - p.x) : angle, target };
  }
  const target = nearestTarget(p);
  const withinRange = target && Math.hypot(target.x - p.x, target.y - p.y) <= maxDistance;
  const angle = moving ? Math.atan2(direction.y, direction.x)
    : withinRange ? Math.atan2(target.y - p.y, target.x - p.x) : facing;
  return { angle, target: withinRange ? target : null };
}
function touchTarget(p, angle, range, cone) {
  return targetInCone(p, st.enemies, angle, range, (enemy, distance) => {
    const targetAngle = Math.atan2(enemy.y - p.y, enemy.x - p.x);
    const end = traceWorld(p, targetAngle, distance, st.arena.props, 2);
    return Math.hypot(enemy.x - end.x, enemy.y - end.y) <= enemy.size / 2;
  }, cone);
}
function beginAction(p, action) {
  p.action = { age: 0, targets: new Set(), ...action };
  face(p, action.angle);
}
function face(p, angle) {
  p.fx = Math.cos(angle);
  p.fy = Math.sin(angle);
}
function bufferCast(p, kind, angle, slot) {
  if (kind === 'attack' && p.queuedCast && p.queuedCast.kind !== 'attack' && p.queuedCast.expires >= st.tick) return;
  p.queuedCast = { kind, angle, slot, expires: st.tick + 18 };
}
function playQueuedCast(p) {
  const cast = p.queuedCast;
  if (!cast) return;
  if (st.tick > cast.expires) {
    p.queuedCast = null;
    return;
  }
  if (p.action || p.dashT > 0 || (p.guard > 0 && !(cast.kind === 'attack' && p.riposte))) return;
  if (cast.kind === 'skill' && p[`s${cast.slot}Cd`] > 0) return;
  p.queuedCast = null;
  if (cast.kind === 'skill') triggerSkill(cast.slot, cast.angle);
  else if (cast.kind === 'ultimate') triggerUlt(cast.angle);
  else triggerAtk(cast.angle, false);
}
function triggerAtk(manualAngle = null, allowBuffer = true) {
  if (!playable()) return;
  const p = st.p, w = curW();
  if (p.guard > 0 && !p.riposte) return;
  if (p.action || p.dashT > 0) {
    if (allowBuffer) bufferCast(p, 'attack', manualAngle);
    return;
  }
  const combo = p.chain || 0;
  const finisher = combo === 2;
  const forged = finisher && (st.trial ? Boolean(st.trial.forged) : activeForge.has(w.id));
  const aim = aimSolution(p, w.range + 36, manualAngle);
  const enhanced = finisher && st.blessings.has('edge');
  const momentum = st.blessings.has('momentum') && p.momentumUntil > st.tick;
  if (momentum) p.momentumUntil = 0;
  const windupShift = w.style === 'swift' ? -2 : w.style === 'heavy' ? 4 : w.style === 'volley' ? 4 : 0;
  const timing = w.type === 'ranged'
    ? { windup: 5, active: 1, recovery: 11, arc: 0, power: 1, knockback: 0 }
    : COMBO[combo];
  const recovery = Math.max(5, timing.recovery + Math.round((w.cd - 22) / 2));
  const riposte = p.riposte > 0 && w.type === 'melee';
  beginAction(p, {
    ...timing, windup: timing.windup + windupShift, type: w.type, angle: aim.angle, aimTarget: st.touchInput ? aim.target : null, range: w.range,
    total: timing.windup + windupShift + timing.active + recovery,
    weapon: w.id, finisher, enhanced, forged, style: w.style,
    knockback: timing.knockback * (w.style === 'heavy' ? 1.65 : 1),
    damage: w.dmg * p.atkMult * timing.power * (momentum ? 1.3 : 1) * (w.style === 'swift' && finisher ? 1.18 : 1) * (riposte ? (w.id === 'sword' ? 2 : 1.8) : 1),
    arc: timing.arc * (w.effect === 'sweep' || enhanced ? 1.4 : w.style === 'thrust' ? .64 : 1),
    effect: w.effect,
    pierce: riposte || combo === 2 || w.effect === 'breaker', color: riposte ? '#7df9ff' : w.color,
  });
  if (riposte) { p.riposte = 0; p.guard = 0; }
  p.chain = (combo + 1) % COMBO.length;
  p.chainTime = 55;
}
function triggerSkill(slot, manualAngle = null) {
  if (!playable()) return;
  const p = st.p, key = slot === 1 ? 's1Cd' : 's2Cd';
  const sk = skillInSlot(slot);
  if (!sk || p[key] > 12 || p.guard > 0) return;
  if (p[key] > 0 || p.action || p.dashT > 0) {
    bufferCast(p, 'skill', manualAngle, slot);
    return;
  }
  const { angle, target } = aimSolution(p, sk.id === 'bolt' ? 240 : 260, manualAngle);
  const targeted = sk.id === 'bolt' && target;
  const { windup, recovery, radius } = SKILL_CASTS[sk.id];
  const power = skillNumbers(sk);
  p[key] = Math.round(power.cd * 60);
  beginAction(p, {
    type: sk.id, angle, windup, active: 1, total: windup + 1 + recovery,
    aimTarget: st.touchInput && ['bolt', 'fire', 'blink', 'chain'].includes(sk.id) ? target : null,
    directedChain: (st.touchInput || manualAngle !== null) && sk.id === 'chain',
    radius,
    center: targeted ? { x: target.x, y: target.y } : { x: p.x + Math.cos(angle) * DIRECTIONAL_REACH.bolt, y: p.y + Math.sin(angle) * DIRECTIONAL_REACH.bolt },
    damage: (p.hero.id === 'lyra' && ['frost', 'chain', 'bolt', 'nova'].includes(sk.id) ? 1.2 : 1)
      * (p.hero.id === 'vex' && sk.id === 'mine' ? 1.25 : 1) * (power.damage ?? 0) * p.atkMult * (st.blessings.has('focus') ? 1.09 : 1),
    rank: sk.lv, heal: power.heal, shield: power.shield, pierce: true, color: sk.color,
  });
}
function triggerDash() {
  if (!playable() || st.p.dashCd > 0) return;
  const p = st.p;
  if (p.action && p.action.age < p.action.windup + p.action.active) return;
  p.action = null;
  p.queuedCast = null;
  if (st.stance === 'guard') {
    p.guard = 17;
    playSound('impact', 'block', { scale: .55 });
    p.dashCd = 65;
    return;
  }
  const direction = movement();
  const angle = Math.hypot(direction.x, direction.y) > .1
    ? Math.atan2(direction.y, direction.x) : (st.touchInput ? p.touchFacing : null) ?? Math.atan2(p.fy, p.fx);
  p.dashCd = 49;
  addSkillSprite(st.forgeImpacts, 'dash', p, st.tick);
  playSound('impact', 'dodge');
  p.momentumUntil = st.tick + 120;
  p.dashT = 9;
  p.inv = Math.max(p.inv, 10);
  p.dvx = Math.cos(angle) * 12;
  p.dvy = Math.sin(angle) * 12;
  p.dashHits = new Set();
}
function triggerUlt(manualAngle = null) {
  if (!playable() || st.trial || !signatures.has(st.p.hero.id) || st.p.ult < 100 || st.p.guard > 0) return;
  const p = st.p;
  if (p.action || p.dashT > 0) {
    bufferCast(p, 'ultimate', manualAngle);
    return;
  }
  p.ult = 0;
  const signature = SIGNATURES[p.hero.id];
  beginAction(p, { ...signature, angle: aimSolution(p, 285, manualAngle).angle, active: 1, total: signature.windup + 18,
    damage: signature.damage * p.atkMult * (st.blessings.has('focus') ? 1.09 : 1), pierce: true, signature: true });
  st.texts.push({ x: p.x, y: p.y - 36, txt: signature.title, c: signature.color, life: 53 });
}
function spawnShot(origin, angle, speed, damage, color, life, extra = {}) {
  st.proj.push({ x: origin.x, y: origin.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    damage, color, life, ...extra });
}
function ring(origin, range, color) {
  st.slashes.push({ x: origin.x, y: origin.y, range, color, life: 18, max: 18, full: true });
}
function areaHit(origin, area, radius) {
  addSkillSprite(st.forgeImpacts, area.type, origin, st.tick);
  if (!castFlash(st.slashes, area, origin, radius)) ring(origin, radius, area.color);
  if (!motion.matches) st.bursts.push(...burstParticles(origin, area.signature ? 22 : 10, area.color, radius * .28, st.tick));
  let frozenInWater = 0;
  for (const enemy of st.enemies) {
    if (enemy.hp > 0 && Math.hypot(enemy.x - origin.x, enemy.y - origin.y) <= radius + enemy.size / 2) {
      onFinisher(area.shotAction);
      if (area.type === 'frost') {
        const wet = enemy.wetUntil > st.tick;
        enemy.slow = (wet ? 168 : 105) + area.rank * 6;
        if (wet && !enemy.boss && !(enemy.freezeCooldown > st.tick)) {
          enemy.frozenUntil = st.tick + 46;
          enemy.freezeCooldown = st.tick + 112;
          enemy.attack = null;
          enemy.travel = null;
          enemy.cd = Math.max(enemy.cd, 50);
          ring(enemy, 27, '#b9f4ff');
          playSound('impact', 'freeze', { source: enemy, listener: st.p });
          const water = st.trial?.water;
          if (water && Math.hypot(enemy.x - water.x, enemy.y - water.y) <= water.radius) frozenInWater++;
        }
      }
      if (area.type === 'storm') enemy.slow = Math.max(60, enemy.slow || 0);
      if (area.type === 'tide' && !enemy.boss && !enemy.attack) {
        const dir = Math.atan2(origin.y - enemy.y, origin.x - enemy.x);
        const pull = Math.min(55, Math.max(0, Math.hypot(origin.x - enemy.x, origin.y - enemy.y) - 23));
        moveInWorld(enemy, Math.cos(dir) * pull, Math.sin(dir) * pull, st.arena.props);
      }
      hitEnemy(enemy, area.damage, origin, 10, area.pierce, !area.signature);
    }
  }
  if (frozenInWater) st.trial.best = Math.max(st.trial.best, frozenInWater);
}
function fireBarrage(origin, action) {
  for (const arc of [-.34, -.17, 0, .17, .34]) {
    spawnShot(origin, action.angle + arc, 12, action.damage, action.color, DIRECTIONAL_REACH.barrage / 12,
      { through: new Set(), pierce: true, signature: true });
  }
}
function resolveSignature(p, action) {
  const { type, angle, radius } = action;
  if (type === 'shadow') {
    const origin = { x: p.x, y: p.y };
    movePlayer(Math.cos(angle) * DIRECTIONAL_REACH.shadow, Math.sin(angle) * DIRECTIONAL_REACH.shadow);
    p.inv = Math.max(24, p.inv);
    castFlash(st.slashes, action, origin, DIRECTIONAL_REACH.shadow, { x: p.x, y: p.y });
  }
  if (type === 'bulwark') {
    p.wardHp = Math.max(p.wardHp || 0, 78);
    p.wardTime = 350;
  }
  if (type === 'barrage') {
    castFlash(st.slashes, action, p, 66);
    fireBarrage(p, action);
    st.sigPulses.push({ origin: p, action, wait: 16 });
    return;
  }
  areaHit(p, action, radius);
  if (type === 'storm' || type === 'tide') {
    st.sigPulses.push({ origin: { x: p.x, y: p.y }, action: { ...action, damage: action.damage * .72 }, wait: 24 });
  }
}

function stepAction(p) {
  const a = p.action;
  if (!a) return;
  a.age++;
  if (a.age === a.windup) {
    if (st.tour && !st.tour.casted && st.quest.phase === 'reported' && !a.weapon && !a.signature) {
      st.tour.casted = true;
      if (tutorialStatus !== 'complete') {
        tutorialStatus = 'complete';
        saveProfile();
      }
    }
    if (a.weapon) playSound('weapon', a.weapon, { pitch: a.finisher ? .86 : 1, scale: a.finisher ? 1.2 : 1 });
    else playSound('skill', a.type);
    if (a.type === 'melee') castFlash(st.slashes, a, p, a.range);
    if (a.type === 'ranged') {
      castFlash(st.slashes, a, p, a.finisher ? 49 : 33);
      const forgedBow = a.weapon === 'bow' && a.forged;
      if (forgedBow) spawnShot(p, a.angle, 14, a.damage * 1.3, '#e6f9bc', Math.ceil(a.range / 14), {
        through: new Set(), shotAction: a,
      });
      let offsets = [0];
      if (forgedBow) offsets = a.enhanced ? [-.2, .2] : [];
      else if (a.enhanced) offsets = [-.2, 0, .2];
      else if (a.style === 'volley' && a.finisher) offsets = [-.11, .11];
      const shotPower = forgedBow ? .42 : offsets.length > 1 ? .65 : 1;
      for (const offset of offsets) spawnShot(p, a.angle + offset, 11, a.damage * shotPower,
        a.color, Math.ceil(a.range / 11), {
          blast: a.effect === 'blast' || (a.style === 'pulse' && a.finisher), radius: 43,
          through: a.effect === 'piercing' ? new Set() : null, pierce: a.effect === 'piercing',
          shotAction: a,
        });
    }
    if (a.type === 'bolt') areaHit(a.center, a, a.radius);
    if (['spin', 'frost', 'nova'].includes(a.type)) areaHit(p, a, a.radius);
    if (a.signature) resolveSignature(p, a);
    if (a.type === 'fire') {
      castFlash(st.slashes, { ...a, type: 'ranged' }, p, 37);
      spawnShot(p, a.angle, 8, a.damage, a.color, DIRECTIONAL_REACH.fire / 8, { blast: true, pierce: true, type: 'fire', radius: a.radius });
    }
    if (a.type === 'mine') st.fields.push({ ...a, x: p.x, y: p.y, wait: 23, life: 300 });
    if (a.type === 'ward') {
      p.wardHp = a.shield;
      p.wardTime = 260;
      addSkillSprite(st.forgeImpacts, 'ward', p, st.tick);
      castFlash(st.slashes, a, p, a.radius);
    }
    if (a.type === 'blink') {
      const departure = { x: p.x, y: p.y };
      movePlayer(Math.cos(a.angle) * DIRECTIONAL_REACH.blink, Math.sin(a.angle) * DIRECTIONAL_REACH.blink);
      castFlash(st.slashes, a, departure, DIRECTIONAL_REACH.blink, { x: p.x, y: p.y });
      p.inv = Math.max(13, p.inv);
      areaHit(p, a, a.radius);
    }
    if (a.type === 'chain') {
      const hit = new Set();
      let origin = p;
      for (let i = 0; i < 4; i++) {
        const target = !i && a.directedChain
          ? touchTarget(p, a.angle, DIRECTIONAL_REACH.chain, .3)
          : st.enemies.filter(e => e.hp > 0 && !hit.has(e) && Math.hypot(e.x - origin.x, e.y - origin.y) < (i ? 136 : 235))
          .sort((left, right) => Math.hypot(left.x - origin.x, left.y - origin.y) - Math.hypot(right.x - origin.x, right.y - origin.y))[0];
        if (!target) break;
        hit.add(target);
        if (!i) addSkillSprite(st.forgeImpacts, 'chain', target, st.tick);
        castFlash(st.slashes, a, origin, 35, { x: target.x, y: target.y });
        hitEnemy(target, a.damage * (.82 ** i), origin, 0, true);
        origin = target;
      }
    }
    if (a.type === 'heal') {
      p.hp = Math.min(p.maxHp, p.hp + a.heal);
      addSkillSprite(st.forgeImpacts, 'heal', p, st.tick);
      castFlash(st.slashes, a, p, a.radius);
    }
  }
  if (a.type === 'melee' && a.age >= a.windup && a.age < a.windup + a.active) {
    for (const enemy of st.enemies) {
      if (a.targets.has(enemy) || !inArc(p, enemy, a.angle, a.range, a.arc, enemy.size / 2)) continue;
      if (enemy.hp <= 0) continue;
      a.targets.add(enemy);
      onFinisher(a);
      if (a.finisher && a.targets.size === 1) addSkillSprite(st.forgeImpacts, 'finisher', enemy, st.tick);
      if (a.style === 'thrust' && a.finisher) enemy.wetUntil = st.tick + 220;
      const rear = p.hero.id === 'vex' && !inArc(enemy, p, enemy.facing, Infinity, Math.PI * .55);
      const exploit = a.weapon === 'daggers' && enemy.crackedUntil > st.tick;
      hitEnemy(enemy, a.damage * (rear ? 1.38 : 1) * (exploit ? 1.25 : 1), p, a.knockback, a.pierce, true, a.forged);
      if (exploit) ring(enemy, 19, '#e4c09f');
      if (enemy.hp <= 0 && a.effect === 'leech') p.hp = Math.min(p.maxHp, p.hp + 9);
    }
    if (a.style === 'heavy' && a.finisher && !a.shock && (a.forged || a.targets.size)) {
      a.shock = true;
      const radius = a.forged ? 108 : 70;
      ring(p, radius, a.forged ? '#eacfa0' : a.color);
      for (const enemy of st.enemies) {
        if (enemy.hp <= 0 || a.targets.has(enemy) || Math.hypot(enemy.x - p.x, enemy.y - p.y) > radius) continue;
        a.targets.add(enemy);
        onFinisher(a);
        hitEnemy(enemy, a.damage * (a.forged ? .65 : .46), p, 12, true, true, a.forged);
      }
    }
  }
  if (a.age >= a.total) p.action = null;
}
function wardActive(enemy) {
  return enemy.wardSource?.hp > 0 && enemy.wardUntil > st.tick &&
    Math.hypot(enemy.x - enemy.wardSource.x, enemy.y - enemy.wardSource.y) < 204;
}
function hitEnemy(enemy, raw, origin, force, pierce = false, charge = true, shatter = false) {
  if (enemy.hp <= 0) return;
  const shield = guardRaised(enemy) && inArc(enemy, origin, enemy.facing, Infinity, 1);
  const broken = pierce && (shield || (shatter && guardRaised(enemy)));
  if (broken) {
    enemy.guardBreak = 84;
    enemy.crackedUntil = st.tick + 160;
    enemy.cd = Math.max(34, enemy.cd);
    ring(enemy, 31, '#ffcc88');
    if (enemy.kind === 'pressure') {
      enemy.exposed = 100;
      if (st.trial?.id === 'bronze' && st.p.action?.weapon === 'maul' && st.p.action.finisher) st.trial.best = 1;
    }
  }
  const warded = wardActive(enemy);
  if (warded && pierce) enemy.wardUntil = 0;
  const burrowed = enemy.attack?.style === 'burrow' && enemy.attack.time < enemy.attack.duration - 9;
  const mitigation = pierce ? 1 : Math.min(shield ? .24 : 1, warded ? .43 : 1, burrowed ? .35 : 1);
  const damage = Math.round(raw * mitigation * (enemy.exposed > 0 ? 1.24 : 1));
  const impact = broken || (warded && pierce) ? 'break' : (shield || warded) && !pierce ? 'block' : 'hit';
  const color = impact === 'break' ? '#ffd891' : impact === 'block' ? '#abd3e5' : '#fff1cc';
  playSound('impact', impact, { source: enemy, listener: st.p });
  if (impact === 'block') ring(enemy, 20, color);
  if (!motion.matches && st.bursts.length < 90) {
    st.bursts.push(...burstParticles(enemy, impact === 'break' ? 10 : impact === 'block' ? 5 : 3, color, 5, st.tick));
  }
  const direction = Math.atan2(enemy.y - origin.y, enemy.x - origin.x);
  enemy.hp -= damage;
  if (enemy.hp <= 0 && st.blessings.has('harvest') && !(st.p.harvestAt > st.tick)) {
    st.p.hp = Math.min(st.p.maxHp, st.p.hp + 9);
    st.p.harvestAt = st.tick + 120;
  }
  if (enemy.hp <= 0) {
    if (enemy.boss) playSound('boss', 'fall');
    else playSound('monster', enemy.kind, { source: enemy, listener: st.p, pitch: .72, scale: .52 });
  }
  enemy.flash = impact === 'block' ? 0 : 5;
  enemy.awake = true;
  if (!enemy.boss && !burrowed && !enemy.travel && enemy.attack?.style !== 'charge') moveInWorld(enemy, Math.cos(direction) * force, Math.sin(direction) * force, st.arena.props);
  st.combo++;
  st.comboT = 100;
  st.shake = Math.max(st.shake, force > 10 ? 5 : 2);
  if (force > 10) st.frozen = 3;
  if (enemy.attack?.support && (pierce || force > 10)) {
    enemy.attack = null;
    enemy.cd = Math.max(50, enemy.cd);
    ring(enemy, 23, '#a7f4f2');
  }
  if (!st.trial && charge && signatures.has(st.p.hero.id)) st.p.ult = Math.min(100, st.p.ult + 9);
  st.texts.push({ x: enemy.x, y: enemy.y - 22, txt: broken ? 'VỠ KHIÊN' : warded && pierce ? 'PHÁ HỘ THUẪN' : mitigation < 1 ? `Đỡ ${damage}` : damage,
    c: color, life: 32 });
}
function hurtPlayer(damage, style) {
  const p = st.p;
  if (p.inv || p.hp <= 0) return;
  if (st.blessings.has('armor')) damage = Math.max(1, Math.round(damage * .9));
  if (p.guard > 0) {
    if (p.guard >= 10) {
      playSound('impact', 'parry');
      p.riposte = 125;
      p.momentumUntil = st.tick + 120;
      p.inv = 12;
      p.dashCd = Math.min(p.dashCd, 35);
      st.frozen = 4;
      ring(p, 45, '#79ecf9');
      st.texts.push({ x: p.x, y: p.y - 30, txt: 'PHẢN ĐÒN', c: '#79ecf9', life: 40 });
      return;
    }
    damage = Math.ceil(damage * .35);
  }
  if (p.wardTime > 0 && p.wardHp > 0) {
    const absorbed = Math.min(damage, p.wardHp);
    damage -= absorbed;
    p.wardHp -= absorbed;
    ring(p, 32, '#84e9b6');
    if (!damage) return;
  }
  if (p.action?.type === 'heal' && p.action.age < p.action.windup) {
    p.action = null;
    p.queuedCast = null;
  }
  playSound('impact', 'hurt');
  st.lastHit = { style, evadeCooling: st.stance !== 'guard' && p.dashCd > 0 };
  p.hp = Math.max(0, p.hp - damage);
  p.inv = 25;
  st.shake = 6;
  return true;
}
function guardRaised(enemy) {
  if (enemy.attack || enemy.travel || enemy.guardBreak) return false;
  return enemy.kind === 'guard' && enemy.cd <= 16 || enemy.kind === 'pressure' && !(enemy.exposed > 0);
}
function sameSquad(first, second) {
  return first !== second && first.camp === second.camp && second.hp > 0;
}
function landZone(zone, enemy, p, style) {
  if (zone.shape === 'line') {
    st.slashes.push({ ...zone.start, end: zone.end, color: '#ffa98d', life: 12, max: 12 });
  } else ring(zone.center, zone.radius, '#ffa98d');
  if (!zoneContains(zone, p)) return;
  return hurtPlayer(enemy.damage, style);
}
function stepImpacts(p) {
  st.impacts = st.impacts.filter(impact => {
    if (impact.enemy.hp <= 0 || !impact.enemy.awake) return false;
    if (--impact.wait > 0) return true;
    playSound('enemy', impact.style, { source: impact.zone.center ?? impact.enemy, listener: p, scale: .85 });
    landZone(impact.zone, impact.enemy, p, impact.style);
    return false;
  });
}

const ENEMY_WARD_DURATION = 170;

function resolveEnemyAttack(e, p, attack) {
  const { style, angle, end, reach, rage } = attack;
  noteEnemyRelease(e, st.tick);
  if (style !== 'charge') addForgeImpact(st.forgeImpacts, e, st.tick, attack);
  playSound('enemy', style, { source: e, listener: p, pitch: e.boss ? .8 : 1, scale: e.boss ? 1.25 : .82 });
  const zones = attackZones(e, attack);
  if (zones.length) {
    for (const zone of zones) {
      if (zone.delay) st.impacts.push({ zone, enemy: e, wait: zone.delay, style });
      else if (landZone(zone, e, p, style) && style === 'hook') {
        const pull = Math.min(88, Math.max(0, Math.hypot(e.x - p.x, e.y - p.y) - 45));
        const direction = Math.atan2(e.y - p.y, e.x - p.x);
        movePlayer(Math.cos(direction) * pull, Math.sin(direction) * pull);
      }
    }
    if (style === 'burrow') { e.x = end.x; e.y = end.y; }
    return;
  }
  if (style === 'shot' || style === 'volley') {
    const angles = style === 'shot' ? [0] : rage ? [-.54, -.27, 0, .27, .54] : [-.27, 0, .27];
    for (const spread of angles) {
      const speed = e.kind === 'sniper' ? 10 : 6.8;
      spawnShot(e, angle + spread, speed, e.damage, '#c299ff', Math.ceil((reach + 40) / speed), { hostile: true, style });
    }
  } else if (style === 'charge') {
    e.travel = { end, hit: false, time: e.kind === 'hound' ? 9 : 13 };
  } else if (style === 'pool') {
    st.fields.push({ ...end, radius: rage ? 64 : 54, wait: 0, life: 153, damage: e.damage, hostile: true, style, color: '#d6e77a' });
  } else if (style === 'ward') {
    const target = attack.target;
    if (target.hp > 0 && Math.hypot(target.x - e.x, target.y - e.y) <= reach) {
      target.wardSource = e;
      target.wardUntil = st.tick + ENEMY_WARD_DURATION;
      ring(target, 31, '#76dff4');
    }
  } else if (style === 'heal') {
    const target = attack.target;
    if (target.hp > 0 && Math.hypot(target.x - e.x, target.y - e.y) <= reach) {
      target.hp = Math.min(target.maxHp, target.hp + Math.ceil(target.maxHp * .22));
      e.healsLeft--;
      ring(target, 37, '#8cf4a3');
    }
  } else if (style === 'slam') {
    ring(e, reach, '#ff936a');
    if (Math.hypot(p.x - e.x, p.y - e.y) <= reach + 9) hurtPlayer(e.damage, style);
  } else if (style === 'cross') {
    for (let i = 0; i < 4; i++) {
      const direction = angle + i * Math.PI / 2;
      const end = { x: e.x + Math.cos(direction) * reach, y: e.y + Math.sin(direction) * reach };
      st.slashes.push({ x: e.x, y: e.y, end, color: '#ff996e', life: 15, max: 15 });
      if (segmentDistance(p, e, end) < 24) hurtPlayer(e.damage, style);
    }
  } else if (inArc(e, p, angle, reach, .82, 13)) hurtPlayer(e.damage, style);
}

function supportTarget(e, allies) {
  if (e.kind === 'aegis') return allies.find(ally => !wardActive(ally) &&
    Math.hypot(ally.x - e.x, ally.y - e.y) <= 170);
  if (e.kind === 'mender' && e.healsLeft) return allies.find(ally => ally.hp < ally.maxHp * .68 &&
    Math.hypot(ally.x - e.x, ally.y - e.y) < 158);
  return null;
}
function combatSlot(e, spec, allies) {
  if (spec.support) return true;
  const attackers = allies.filter(ally => ally.travel || (ally.attack && !ally.attack.support));
  if (e.boss && attackers.some(ally => ally.boss)) return false;
  const budget = !e.boss && STAGES[st.chapter - 1].difficulty > .67 ? 3 : 2;
  return attackers.length < budget && !attackers.some(ally => ally.travel || ally.attack.time < 12);
}
function stepCharge(enemy, p) {
  const movement = enemy.travel;
  const start = { x: enemy.x, y: enemy.y };
  const { end, time } = movement;
  enemy.x += (end.x - enemy.x) / time;
  enemy.y += (end.y - enemy.y) / time;
  if (!movement.hit && segmentDistance(p, start, enemy) <= enemy.size * .44 + 6) {
    movement.hit = true;
    hurtPlayer(enemy.damage, 'charge');
  }
  if (--movement.time === 0) {
    enemy.travel = null;
    enemy.exposed = enemy.boss ? 43 : 34;
    noteEnemyRelease(enemy, st.tick);
    addForgeImpact(st.forgeImpacts, enemy, st.tick);
  }
}

function detectsPatrol(enemy, p) {
  const distance = Math.hypot(p.x - enemy.x, p.y - enemy.y);
  if (distance <= 61) return true;
  if (!inArc(enemy, p, enemy.facing, 162, .72)) return false;
  const end = traceWorld(enemy, Math.atan2(p.y - enemy.y, p.x - enemy.x), distance, st.arena.props, 4);
  return Math.hypot(end.x - p.x, end.y - p.y) < 15;
}
const ENEMY_AIM_LEAD = { shot: 10, volley: 8, pool: 9, bomb: 8, echo: 7, charge: 8 };

function stepEnemy(e, p) {
  e.flash = Math.max(0, e.flash - 1);
  if (st.water.some(zone => !zone.dry && Math.hypot(e.x - zone.x, e.y - zone.y) <= zone.radius)) e.wetUntil = st.tick + 76;
  if (e.frozenUntil > st.tick) return;
  if (e.lure && !e.awake) {
    if (e.lure.until > st.tick && Math.hypot(e.x - p.x, e.y - p.y) > 43) {
      const distance = Math.hypot(e.x - e.lure.x, e.y - e.lure.y);
      if (distance > 24) {
        e.facing = Math.atan2(e.lure.y - e.y, e.lure.x - e.x);
        moveInWorld(e, Math.cos(e.facing) * 2.75, Math.sin(e.facing) * 2.75, st.arena.props);
      }
      return;
    }
    e.lure = null;
  }
  if (e.slow > 0) e.slow--;
  if (e.exposed > 0) e.exposed--;
  if (e.guardBreak > 0) e.guardBreak--;
  if (e.cd > 0) e.cd--;
  if (e.travel) { stepCharge(e, p); return; }
  const distance = Math.hypot(p.x - e.x, p.y - e.y);
  const homeDistance = Math.hypot(p.x - e.homeX, p.y - e.homeY);
  if (distance < 255 && homeDistance < 470 && (!e.patrol || detectsPatrol(e, p))) {
    if (!e.awake) {
      if (!e.boss) playSound('monster', e.kind, { source: e, listener: p });
      for (const ally of st.enemies) {
        if (sameSquad(e, ally) && Math.hypot(ally.x - e.x, ally.y - e.y) < 195) {
          if (!ally.awake) ally.cd = Math.max(ally.cd, 14);
          ally.awake = true;
        }
      }
    }
    e.awake = true;
  }
  if (distance > 440 || homeDistance > 570) {
    e.awake = false;
    e.attack = null;
  }
  if (!e.awake) {
    const dir = Math.atan2(e.homeY - e.y, e.homeX - e.x);
    if (Math.hypot(e.homeX - e.x, e.homeY - e.y) > 5)
      moveInWorld(e, Math.cos(dir) * e.speed, Math.sin(dir) * e.speed, st.arena.props);
    return;
  }
  if (e.attack) {
    const attack = e.attack;
    if (--attack.time > 0) {
      // At the end of the approach the origin and direction stay fixed for the dodge window.
      if (attack.duration - attack.time <= attack.approachTicks) {
        const angle = Math.atan2(p.y - e.y, p.x - e.x);
        const speed = Math.min((e.slow > 0 ? .45 : 1) * e.speed * .92, Math.max(0, distance - 24));
        attack.angle = e.facing = angle;
        moveInWorld(e, Math.cos(angle) * speed, Math.sin(angle) * speed, st.arena.props);
      }
      return;
    }
    e.attack = null;
    e.cd = attack.recovery;
    e.exposed = attack.style === 'charge' ? 0 : attack.punishment;
    resolveEnemyAttack(e, p, attack);
    return;
  }
  const face = Math.atan2(p.y - e.y, p.x - e.x);
  if (e.cd < 21) e.facing = face;
  const phase = bossPhase(e);
  if (phase && phase !== e.phase) {
    const previous = e.phase;
    e.phase = phase;
    e.turn = 0;
    if (previous) {
      e.cd = Math.max(e.cd, 48);
      ring(e, e.size + 19, '#ffbb8c');
      st.texts.push({ x: e.x, y: e.y - 55, txt: `PHA ${phase}`, c: '#ffbb8c', life: 64 });
    }
  }
  const allies = st.enemies.filter(ally => sameSquad(e, ally));
  const rawSpec = enemyAttackSpec(e);
  const soloSupport = rawSpec.support && !allies.length;
  const spec = soloSupport ? { style: 'sweep', reach: 50, duration: 33, recovery: 45, punishment: 0 } : rawSpec;
  const target = spec.support ? supportTarget(e, allies) : null;
  const engageRange = e.kind === 'hound' ? 104 : spec.reach;
  if (!e.cd && !e.guardBreak && combatSlot(e, spec, allies) && (spec.support ? target : distance <= engageRange)) {
    const vx = p.moveX || 0, vy = p.moveY || 0;
    const lead = e.kind === 'sniper' ? 14 : ENEMY_AIM_LEAD[spec.style] ?? 0;
    const pace = Math.hypot(vx, vy);
    const prediction = pace > p.spd ? lead * p.spd / pace : lead;
    const aim = { x: p.x + vx * prediction, y: p.y + vy * prediction };
    const angle = Math.atan2(aim.y - e.y, aim.x - e.x);
    const targeted = ['pool', 'bomb', 'echo'].includes(spec.style);
    let end = targeted ? aim : { x: e.x, y: e.y };
    if (['charge', 'hook', 'burrow'].includes(spec.style)) {
      const travel = spec.style === 'burrow' ? Math.min(distance, spec.reach) : spec.reach;
      end = traceWorld(e, angle, travel, st.arena.props, 12);
    }
    e.turn = (e.turn || 0) + 1;
    e.facing = angle;
    e.attack = { ...spec, time: spec.duration, angle, end, target };
    if (e.boss) playSound('boss', 'windup', { source: e, listener: p, pitch: spec.style === 'slam' ? .76 : 1 });
    else playSound('monster', e.kind, { source: e, listener: p, scale: .54, pitch: 1.17 });
    return;
  }
  if (e.exposed > 0 || e.cd > e.recovery / 2 || e.guardBreak > 42) return;
  const ranged = !soloSupport && (rawSpec.support || ['shot', 'pool', 'bomb'].includes(e.attackStyle));
  const flank = (e.kind === 'hound' && distance < engageRange) || ranged;
  const comfort = rawSpec.support ? 126 : e.kind === 'sniper' ? 172 : 118;
  const approach = ranged ? (distance < comfort ? -1 : distance > e.reach * .79 ? 1 : 0)
    : Number(distance > (e.kind === 'guard' ? 62 : 31));
  const speed = e.speed * (e.slow > 0 ? .45 : 1);
  const side = flank && distance < 345 ? e.side * (e.kind === 'hound' ? .5 : .52) : 0;
  let dx = Math.cos(face) * approach - Math.sin(face) * side;
  let dy = Math.sin(face) * approach + Math.cos(face) * side;
  for (const ally of allies) {
    const gap = Math.hypot(e.x - ally.x, e.y - ally.y);
    if (gap > 0 && gap < 47) {
      dx += (e.x - ally.x) / gap * .5;
      dy += (e.y - ally.y) / gap * .5;
    }
  }
  const scale = speed / Math.max(1, Math.hypot(dx, dy));
  moveInWorld(e, dx * scale, dy * scale, st.arena.props);
}

function stepFields(p) {
  st.fields = st.fields.filter(field => {
    if (--field.life <= 0) return false;
    if (field.wait-- > 0) return true;
    if (field.hostile) {
      if (Math.hypot(field.x - p.x, field.y - p.y) < field.radius) hurtPlayer(field.damage, field.style);
      return true;
    }
    if (!st.enemies.some(e => e.hp > 0 && Math.hypot(field.x - e.x, field.y - e.y) < 43)) return true;
    playSound('enemy', 'bomb', { source: field, listener: p });
    areaHit(field, field, field.radius);
    return false;
  });
}
function stepProjectiles(p) {
  st.proj = st.proj.filter(shot => {
    const before = { x: shot.x, y: shot.y };
    shot.x += shot.vx;
    shot.y += shot.vy;
    shot.life--;
    if (shot.hostile) {
      if (segmentDistance(p, before, shot) > 16) return shot.life > 0;
      hurtPlayer(shot.damage, shot.style);
      return false;
    }
    if (shot.through) {
      for (const enemy of st.enemies) {
        if (enemy.hp <= 0 || shot.through.has(enemy) || segmentDistance(enemy, before, shot) > enemy.size / 2 + 4) continue;
        shot.through.add(enemy);
        if (st.trial?.id === 'thread' && shot.shotAction?.weapon === 'bow' && shot.shotAction.forged) {
          st.trial.best = Math.max(st.trial.best, shot.through.size);
        }
        onFinisher(shot.shotAction);
        hitEnemy(enemy, shot.damage, before, 4, true, !shot.signature);
      }
      return shot.life > 0;
    }
    const target = st.enemies.find(e => e.hp > 0 && segmentDistance(e, before, shot) <= e.size / 2 + 4);
    if (shot.blast && (target || shot.life <= 0)) {
      playSound('enemy', 'bomb', { source: shot, listener: p, scale: .7 });
      areaHit(shot, shot, shot.radius ?? 69);
      return false;
    }
    if (target) {
      onFinisher(shot.shotAction);
      hitEnemy(target, shot.damage, before, 5);
    }
    return !target && shot.life > 0;
  });
}
function scoreResultAudio(win) {
  const result = win ? 'victory' : 'defeat';
  duckMusic(false);
  setMusic({ screen: result });
  playSound('ui', result);
}

function finishTrial({ win, reason }) {
  scoreResultAudio(win);
  const { trial, tick } = st;
  releaseInputs();
  st.run = false;
  const previous = trialMedals[trial.id];
  const record = win && (!previous || tick < previous);
  if (record) {
    trialMedals[trial.id] = tick;
    saveProfile();
  }
  const subtitle = document.getElementById('res-sub');
  subtitle.className = 'trial-result-label';
  subtitle.textContent = trial.title;
  document.getElementById('res-title').textContent = win ? 'HOÀN THÀNH' : 'THỬ THÁCH CHƯA XONG';
  document.getElementById('res-reward').textContent = win
    ? `${trial.medal} · ${trialTime(tick)}${record ? ' · Kỷ lục mới' : ''}`
    : `${Math.min(trial.best, trial.target)}/${trial.target} · ${trialTime(tick)}`;
  const message = {
    time: 'Đã hết giờ.',
    missed: 'Đã hạ hết địch trước khi hoàn thành mục tiêu.',
    defeat: defeatFeedback(st.lastHit) || 'Nhân vật đã gục.',
  };
  document.getElementById('res-story').textContent = win
    ? 'Huy hiệu và thời gian tốt nhất đã ghi vào Nhật ký.' : `${message[reason]} ${trial.brief}`;
  document.getElementById('res-lobby').hidden = true;
  document.getElementById('res-journal').hidden = false;
  document.getElementById('res-journal').textContent = 'Nhật ký';
  document.getElementById('res-next').hidden = false;
  document.getElementById('res-next').textContent = 'Chơi lại';
  document.getElementById('story-choices').replaceChildren();
  openOverlay('ov-result');
}

function finishBattle(win) {
  if (!st.run || st.won) return;
  scoreResultAudio(win);
  releaseInputs();
  st.run = false;
  st.won = win;
  const chapter = STAGES[st.chapter - 1], route = ROUTES[st.p.hero.id], record = records[st.p.hero.id];
  const first = win && st.chapter > record.cleared;
  const newTrial = first && Object.values(TRIALS).find(trial => trial.chapter === st.chapter && !trialOpen(trial, records));
  const creditedKills = st.kills - Number(!win && Boolean(st.checkpoint) && st.pressureDefeated === true);
  const reward = creditedKills * 7 + (first ? 110 + Math.round(chapter.difficulty * 100) : win ? 48 : 0);
  const shards = win ? (first ? 4 : 2) : 0;
  gold += reward;
  materials += shards;
  if (win) gainJourneyXp(journeyXpFor(chapter, st.journey, 0, first));
  if (first) record.cleared = Math.max(record.cleared, st.chapter);
  let pumpResult = '';
  if (win && st.chapter === PUMP_STATION) pumpResult = unlockForge('maul');
  if (win && st.chapter === PIPE_JUNCTION && st.quest.chosenRoute) {
    record.pumpRoute = st.quest.chosenRoute;
    pumpResult = ' ' + PUMP_ROUTES[record.pumpRoute].outcome;
    if (record.pumpRoute === 'workshop') pumpResult += unlockForge('bow');
  }
  saveProfile();
  const subtitle = document.getElementById('res-sub');
  subtitle.textContent = chapter.name;
  subtitle.className = win ? 'text-xs text-emerald-400' : 'text-xs text-rose-400';
  document.getElementById('res-title').textContent = win ? 'VƯỢT ẢI' : 'THẤT BẠI';
  document.getElementById('res-reward').textContent = `+${reward} vàng · +${shards} mảnh · +${st.earnedXp} XP`;
  const gearReminder = st.quest.contract && !st.quest.contract.claimed && chapter.leg < 7
    ? ' Bạn vẫn có thể ở lại làm nhiệm vụ trang bị trước khi đi qua cổng.' : '';
  const retry = !win && st.checkpoint;
  const trialNotice = newTrial ? ` Đã mở “${newTrial.title}” trong Nhật ký.` : '';
  document.getElementById('res-story').textContent = win ? stageScene(route, chapter, true) + gearReminder + pumpResult + trialNotice
    : defeatFeedback(st.lastHit) + (retry ? ' Điểm lưu giữ cấp và nội tại đã học.' : '');
  const choice = win && choiceStage(route) === st.chapter;
  document.getElementById('res-lobby').hidden = choice;
  document.getElementById('res-journal').hidden = !win || choice || (st.chapter !== STAGES.length && !newTrial);
  document.getElementById('res-journal').textContent = newTrial ? 'Thử thách' : 'Nhật ký';
  document.getElementById('res-next').hidden = choice;
  document.getElementById('res-next').textContent = win ? (st.chapter === STAGES.length ? 'Ở lại khám phá' : 'Ra cổng dịch chuyển') : retry ? 'Thử lại từ Gác Van' : 'Thử lại';
  document.getElementById('story-choices').innerHTML = choice
    ? route.choices.map((label, i) => `<button class="rounded-lg bg-indigo-600 px-3 py-2 text-sm" onclick="chooseStory(${i})">${label}</button>`).join('')
    : '';
  openOverlay('ov-result');
}
function chooseStory(index) {
  if (!st?.won || st.choiceResolved || ![0, 1].includes(index)) return;
  const id = st.p.hero.id, route = ROUTES[id];
  if (choiceStage(route) !== st.chapter) return;
  st.choiceResolved = true;
  records[id].choice = index;
  saveProfile();
  document.getElementById('res-story').textContent = route.endings[index];
  document.getElementById('story-choices').replaceChildren();
  document.getElementById('res-next').hidden = false;
  document.getElementById('res-lobby').hidden = false;
  document.getElementById('res-journal').hidden = st.chapter !== STAGES.length;
}
function advanceChapter() {
  if (st.trial) return startTrial(st.trial.id);
  if (st.won) {
    if (choiceStage(ROUTES[st.p.hero.id]) === st.chapter && !st.choiceResolved) return;
    closeOverlay('ov-result');
    st.run = true;
    st.proj = [];
    st.fields = [];
    st.impacts = [];
    st.forgeImpacts = [];
    st.sigPulses = [];
    lastFrame = null;
    accumulated = 0;
    raf = requestAnimationFrame(loop);
    return;
  }
  if (st.checkpoint) return retryPressureBoss();
  const retryTutorial = Boolean(st.tour && !st.tour.casted);
  selectedStage = st.chapter;
  goScreen('lobby');
  tutorialRequested = retryTutorial;
  openChapter();
}
function actionMoveFactor(p, perks) {
  if (p.guard > 0) return .53;
  const action = p.action;
  if (!action) return 1;
  const recovery = action.age >= action.windup + action.active;
  const speed = recovery ? .91 : action.type === 'heal' || action.type === 'nova' ? .63 : action.weapon ? .80 : .76;
  return Math.min(1, speed + (perks.has('footwork') ? .10 : 0));
}

function stepBattle() {
  if (st.frozen > 0) { st.frozen--; return; }
  const p = st.p;
  for (const key of ['dashCd', 's1Cd', 's2Cd', 'inv', 'guard', 'riposte', 'chainTime', 'wardTime']) {
    if (p[key] > 0) p[key]--;
  }
  if (!p.chainTime) p.chain = 0;
  st.shake *= .82;
  if (st.comboT > 0) st.comboT--; else st.combo = 0;
  let heldAttack;
  for (const press of aimPresses.values()) {
    if (press.attack) heldAttack = press;
    if (press.drag) applyAimAngle(press, easeAim(press.angle, press.drag.angle));
  }
  playQueuedCast(p);
  if (!p.action && (atkHold || keys.KeyJ || (heldAttack && st.tick >= heldAttack.readyAt))) {
    triggerAtk(heldAttack?.angle ?? null, false);
    if (heldAttack && p.action) {
      heldAttack.fired = true;
      heldAttack.preview.arc = p.action.arc;
    }
  }
  const before = { x: p.x, y: p.y };
  const direction = movement();
  const length = Math.hypot(direction.x, direction.y);
  const dashing = p.dashT > 0;
  if (dashing) { movePlayer(p.dvx, p.dvy); p.dashT--; }
  else if (length > .1) {
    const wading = st.water.some(zone => zone.current && Math.hypot(p.x - zone.x, p.y - zone.y) <= zone.radius);
    const speed = p.spd * (wading ? .8 : 1) * actionMoveFactor(p, st.blessings);
    movePlayer(direction.x * speed / Math.max(1, length), direction.y * speed / Math.max(1, length));
    if (!p.action) face(p, previewPress()?.angle ?? Math.atan2(direction.y, direction.x));
  }
  p.moveX = p.x - before.x;
  p.moveY = p.y - before.y;
  const traveled = Math.hypot(p.moveX, p.moveY);
  p.walking = !dashing && traveled > .2;
  if (p.walking) {
    p.gait = ((p.gait ?? 0) + traveled) % STRIDE;
    if (st.tour) st.tour.walked += traveled;
  }
  updateFauna(st.fauna, p, ++st.tick);
  updateEscort();
  capturePressureCheckpoint();
  if (dashing && st.stance === 'rush') {
    if (p.dashT % 3 === 0) ring(p, 21, '#62d9eb');
    for (const enemy of st.enemies) {
      if (p.dashHits.has(enemy) || segmentDistance(enemy, before, p) > enemy.size / 2 + 14) continue;
      p.dashHits.add(enemy);
      hitEnemy(enemy, 22, before, 5, true);
      if (curW().id === 'daggers') p.dashCd = Math.max(15, p.dashCd - 6);
    }
  }
  stepAction(p);
  stepProjectiles(p);
  stepFields(p);
  stepImpacts(p);
  st.sigPulses = st.sigPulses.filter(pulse => {
    if (--pulse.wait > 0) return true;
    if (pulse.action.type === 'barrage') fireBarrage(pulse.origin, pulse.action);
    else areaHit(pulse.origin, pulse.action, pulse.action.radius);
    return false;
  });
  st.bursts = st.bursts.filter(particle => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    return --particle.life > 0;
  });
  let earned = 0;
  const stage = STAGES[st.chapter - 1];
  for (const enemy of st.enemies) {
    if (enemy.hp > 0) {
      const { x, y } = enemy;
      stepEnemy(enemy, p);
      enemy.visualMoving = Math.abs(enemy.x - x) + Math.abs(enemy.y - y) > .2;
    } else {
      st.kills++;
      if (!st.trial) earned += journeyXpFor(stage, st.journey, enemy.xp, false);
      if (enemy.kind === 'pressure') st.pressureDefeated = true;
    }
  }
  st.enemies = st.enemies.filter(e => e.hp > 0);
  gainJourneyXp(earned);
  updateObjectives();
  st.slashes = st.slashes.filter(s => --s.life > 0);
  st.forgeImpacts = st.forgeImpacts.filter(effect => liveForgeImpact(effect, st.tick));
  st.texts = st.texts.filter(t => { t.y -= .65; return --t.life > 0; });
  if (st.trial) {
    const result = trialOutcome(st.trial, st.tick, st.enemies, p.hp);
    if (result) finishTrial(result);
    return;
  }
  if (p.hp <= 0) {
    if (st.won) {
      goScreen('lobby');
      toast('Đã rút về sảnh. Kết quả vượt ải được giữ lại.');
    } else finishBattle(false);
    return;
  }
  if (st.won) return;
  if ((!st.tour || st.tour.casted && !p.action) && missionOutcome(st.quest.expedition, st.quest, st)) {
    finishBattle(true);
    return;
  }
  checkCamps();
  if (!p.action && !p.dashT && st.journey.spent < Math.floor(st.level / 2)) showDraft();
}
function syncBattleMusic() {
  const boss = st.enemies.find(enemy => enemy.boss && enemy.awake && enemy.hp > 0);
  const phase = boss ? boss.phase || 1 : undefined;
  if (!setMusic({ screen: 'combat', chapter: st.chapter, trial: st.trial?.id, boss: boss?.kind, phase })) return;
  if (!boss) return;
  const cue = phase === 1 ? 'enter' : 'phase' + phase;
  if (boss.audioPhase !== phase) {
    boss.audioPhase = phase;
    playSound('boss', cue);
    if (phase === 1) playSound('monster', boss.kind, { scale: .7 });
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
  if (!portraitBlocked) {
    if (playable()) syncBattleMusic();
    drawCombat();
    updateCombatHUD();
  }
  if (st.run) raf = requestAnimationFrame(loop);
}

function drawCombat() {
  const { map } = st.arena;
  const { clientWidth, clientHeight } = canvas;
  const view = handheldMode
    ? fitViewportView(clientWidth, clientHeight, map, VIEW, clientWidth < clientHeight ? VIEW.height : undefined)
    : VIEW;
  if (canvas.width !== view.width) canvas.width = view.width;
  if (canvas.height !== view.height) canvas.height = view.height;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const camera = cameraFor(st.p, map, view);
  ctx.drawImage(map, camera.x, camera.y, view.width, view.height, 0, 0, view.width, view.height);
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  if (!motion.matches && st.shake > 0.4) ctx.translate((Math.random()-.5)*st.shake, (Math.random()-.5)*st.shake);
  const layers = [];
  const tick = motion.matches ? 0 : st.tick;
  drawGroundDetails(ctx, camera, st.arena.decals);
  for (const prop of st.arena.props) {
    if (!prop.landmark && inView(prop, camera, 120)) {
      layers.push([prop.y, () => {
        const coversPlayer = prop.district && st.p.y < prop.y && st.p.y > prop.y - 112 && Math.abs(st.p.x - prop.x) < 46;
        if (coversPlayer) {
          ctx.save();
          ctx.globalAlpha = .55;
        }
        drawScenery(ctx, prop, st.arena.accent);
        if (coversPlayer) ctx.restore();
      }]);
    }
  }
  const actor = (point, name, sprite, marker, tint) => {
    if (inView(point, camera)) layers.push([point.y, () => drawQuestActor(point, name, sprite, marker, tint, tick)]);
  };
  drawExpedition(ctx, camera, st.devices, st.water, motion.matches ? 0 : st.tick, st.bossReady);
  drawFauna(ctx, st.fauna, camera, motion.matches ? 0 : st.tick);
  const q = st.quest;
  const portals = availablePortals();
  drawDistrictEffects(ctx, camera, st.arena.scene, q, tick, sceneNotes.has(st.chapter), q.chosenRoute ?? st.pumpRoute);
  drawDiscoveryTrail(ctx, camera, st.discovery, tick, layers);
  for (const effect of st.forgeImpacts) {
    if (inView(effect, camera)) drawForgeImpact(ctx, effect, st.tick, motion.matches);
  }
  if (!st.trial) {
    for (const portal of portals) if (inView(portal, camera)) drawPortal(ctx, portal, motion.matches ? 0 : st.tick);
    const lesson = currentLesson();
    if (lesson && !st.paused) {
      const target = lesson.key === 'portal' ? (st.won ? st.arena.region.onward : null)
        : lesson.key === 'cast' ? null : ['fight', 'valve'].includes(lesson.key) ? q.objectives[0] : q.guide;
      drawTutorialMarker(ctx, target, camera, tick);
    }
    if (q.expedition?.goal === 'extraction' && inView(st.arena.region.boss, camera)) {
      drawLandmark(ctx, { ...st.arena.region.boss, kind: 'gate' }, q.phase === 'return', false);
    }
    if (st.mechanic) actor(st.mechanic, st.mechanic.name, 'n_engineer', '!', 26);
    if (st.courier && !st.courier.used) actor(st.courier, 'Vân', 'n_messenger', '!', 0);
    for (const point of q.objectives) {
      if (inView(point, camera)) drawLandmark(ctx, point, q.phase === 'active' && !point.done, guardsAt(point));
    }
    if (q.contract && !q.contract.linked && !q.contract.claimed && !q.contract.done && q.phase !== 'offer' && inView(q.contract, camera)) {
      drawLandmark(ctx, q.contract, true, guardsAt(q.contract));
    }
    for (const point of q.objectives) {
      if (!point.holding || point.done || !inView(point, camera)) continue;
      ctx.strokeStyle = '#bfe9c4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 106, 0, Math.PI * 2);
      ctx.stroke();
    }
    actor(q.guide, q.npc, q.sprite, q.phase === 'reported' ? '' : '!', q.tint);
    if (!q.rescue.done) actor(q.rescue, q.rescue.name, q.rescue.sprite, q.rescue.following ? '' : guardsAt(q.rescue) ? '!' : '+', q.rescue.tint);
  }
  for (const enemy of st.enemies) {
    if (enemy.patrol && !enemy.awake && inView(enemy, camera, 170)) {
      ctx.fillStyle = '#f5c88930';
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.arc(enemy.x, enemy.y, 162, enemy.facing - .72, enemy.facing + .72);
      ctx.closePath();
      ctx.fill();
    }
    if (!enemy.attack || !inView(enemy, camera, 330)) continue;
    drawAttackCue(ctx, enemy);
  }

  for (const impact of st.impacts) drawDelayedCue(ctx, impact.zone, impact.wait);
  for (const field of st.fields) {
    ctx.save();
    ctx.globalAlpha = field.wait > 0 ? .35 : .67;
    ctx.beginPath();
    ctx.arc(field.x, field.y, field.hostile ? field.radius : 14, 0, Math.PI * 2);
    ctx.strokeStyle = ctx.fillStyle = field.color;
    ctx.lineWidth = 3;
    if (field.hostile) ctx.stroke(); else ctx.fill();
    ctx.restore();
  }
  st.slashes.forEach(s => {
    if (s.shape) return drawCastFlash(ctx, s, motion.matches);
    ctx.save(); ctx.globalAlpha = s.life/s.max; ctx.strokeStyle = s.color; ctx.lineWidth = s.full ? 5 : 10;
    ctx.beginPath();
    if (s.end) { ctx.moveTo(s.x, s.y); ctx.lineTo(s.end.x, s.end.y); }
    else if (s.full) ctx.arc(s.x, s.y, s.range*(1-s.life/s.max*0.3), 0, Math.PI*2);
    else ctx.arc(s.x, s.y, s.range, s.ang-s.arc, s.ang+s.arc);
    ctx.stroke(); ctx.restore();
  });

  const visibleEnemies = st.enemies.filter(enemy => inView(enemy, camera));
  for (const enemy of visibleEnemies) {
    layers.push([enemy.y, () => {
      const e = enemy;
      const filter = e.flash > 0 ? 'brightness(1.65)' : e.slow > 0 ? 'sepia(.45) hue-rotate(145deg)'
        : e.veteran?.tint ?? (LOADED_ACTORS.has(e.spr) ? '' : e.tint ?? '');
      const pose = forgeEnemyPose(e, st.tick, guardRaised(e), motion.matches);
      const lean = !pose && e.attack && tick ? Math.cos(e.attack.angle) * -.1 : 0;
      ctx.save();
      if (e.attack?.style === 'burrow' && e.attack.time < e.attack.duration - 9) ctx.globalAlpha = .34;
      drawActor(ctx, pose ?? SPRITES[e.spr], e, Math.round(e.size * 1.33), {
        facing: e.facing, tick: !pose && tick ? tick + Math.round(e.homeY % 13) : 0,
        motion: e.visualMoving, lean, filter,
      });
      ctx.restore();
    }]);
  }
  const player = st.p;
  if (player.inv % 4 < 2 || player.dashT > 0) layers.push([player.y, () => drawPlayerArt(player, tick)]);
  layers.sort((left, right) => left[0] - right[0]);
  for (const [, draw] of layers) draw();

  for (const e of visibleEnemies) {
    const bar = e.y - e.size - 4;
    if (e.wetUntil > st.tick || e.frozenUntil > st.tick) {
      ctx.strokeStyle = e.frozenUntil > st.tick ? '#bcf3ff' : '#639bb8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + e.size * .24, e.size * .45, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (wardActive(e)) drawWardCue(ctx, e, Math.min(1, (e.wardUntil - st.tick) / ENEMY_WARD_DURATION));
    if (guardRaised(e) || e.guardBreak > 0) drawGuardCue(ctx, e);
    if (!e.boss) {
      ctx.fillStyle = '#141c25';
      ctx.fillRect(e.x - 13, bar, 26, 4);
      ctx.fillStyle = '#df7374';
      ctx.fillRect(e.x - 12, bar + 1, 24 * Math.max(0, e.hp / e.maxHp), 2);
    }
    if (e.exposed > 0) {
      ctx.fillStyle = '#ffc991';
      ctx.fillRect(e.x - 9, bar + 6, 18 * Math.min(1, e.exposed / 45), 2);
    }
    if (e.label && (e.attack || e.veteran && e.awake)) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 10px sans-serif';
      const width = ctx.measureText(e.label).width;
      ctx.fillStyle = '#121a26e8';
      ctx.fillRect(e.x - width / 2 - 3, bar - 15, width + 6, 12);
      ctx.fillStyle = e.veteran ? '#ffd499' : '#fff1d8';
      ctx.fillText(e.label, e.x, bar - 5);
    }
  }

  // Render the locked attack direction or the next direction while aiming.
  const p = st.p;
  const action = p.action?.age < p.action?.windup ? p.action : null;
  if (action?.aimTarget?.hp > 0 && action.type !== 'bolt') drawAimMark(action.aimTarget);
  const press = previewPress();
  const preview = press?.preview;
  if (preview && (press.drag || !action)) {
    const { angle, target } = aimSolution(p, preview.aimRange, press.angle);
    const reach = preview.ground && target ? Math.hypot(target.x - p.x, target.y - p.y) : preview.reach;
    drawPlayerDirection(ctx, p, angle, reach, preview);
  } else if (action) {
    const reach = action.range ?? DIRECTIONAL_REACH[action.type];
    const boltRange = action.type === 'bolt' ? Math.hypot(action.center.x - p.x, action.center.y - p.y) : null;
    const angle = boltRange ? Math.atan2(action.center.y - p.y, action.center.x - p.x) : action.angle;
    if (reach) drawPlayerDirection(ctx, p, angle, boltRange ?? reach, {
      arc: action.arc, ground: action.type === 'bolt',
    });
  }
  if (action?.radius && !['barrage', 'fire', 'chain'].includes(action.type)) {
    const travel = ['blink', 'shadow'].includes(action.type) ? DIRECTIONAL_REACH[action.type] : 0;
    const center = action.type === 'bolt' ? action.center
      : { x: p.x + Math.cos(action.angle) * travel, y: p.y + Math.sin(action.angle) * travel };
    drawCastCharge(ctx, action, center);
  }
  if (p.wardTime > 0 && p.wardHp > 0) {
    ctx.strokeStyle = '#84e9b6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 24, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (p.guard > 0 || p.riposte > 0) {
    ctx.strokeStyle = '#80eee8';
    ctx.lineWidth = p.guard >= 10 ? 4 : 2;
    ctx.strokeRect(p.x - 20, p.y - 21, 40, 42);
  }
  for (const particle of st.bursts) {
    ctx.globalAlpha = Math.min(1, particle.life / 12);
    ctx.fillStyle = particle.color;
    ctx.fillRect(Math.round(particle.x), Math.round(particle.y), particle.size, particle.size);
  }
  ctx.globalAlpha = 1;
  st.proj.forEach(shot => drawShotTrail(ctx, shot));
  ctx.font = 'bold 13px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
  st.texts.forEach(t => { ctx.fillStyle = t.c; ctx.fillText(t.txt, t.x, t.y); });
  ctx.restore();
  if (!st.trial) drawMap(minimap, camera, st.p, st.camps, st.bossReady, st.quest, st.arena.region, portals, objectiveGuards, {
    devices: deviceInteractions(), courier: st.courier, discovery: st.discovery,
  });
  ctx.restore();
}

function drawAimMark(target) {
  const r = target.size / 2 + 3;
  ctx.save();
  ctx.translate(Math.round(target.x), Math.round(target.y));
  ctx.strokeStyle = '#e5fae6';
  ctx.lineWidth = 1.25;
  ctx.globalAlpha = .82;
  ctx.beginPath();
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    ctx.moveTo(x * (r - 4), y * r);
    ctx.lineTo(x * r, y * r);
    ctx.lineTo(x * r, y * (r - 4));
  }
  ctx.stroke();
  ctx.restore();
}

function drawPlayerArt(p, tick) {
  const angle = p.action?.angle ?? Math.atan2(p.fy, p.fx);
  const dashing = p.dashT > 0;
  const a = p.action;
  const charging = a && a.age < a.windup;
  const lean = !tick ? 0 : Math.cos(angle) * (dashing ? .18 : charging ? -.14 * (a.age / a.windup) : 0);
  const pose = heroPose(p.hero.spr, angle, p.gait ?? 0, p.walking, dashing);
  const releasing = a && a.age >= a.windup && a.age < a.windup + Math.max(5, a.active);
  const side = Math.abs(Math.cos(angle)) > Math.abs(Math.sin(angle));
  const release = releasing && side ? HERO_ACTIONS[p.hero.spr] : undefined;
  const frame = release ?? pose.sprite;
  drawActor(ctx, frame ?? SPRITES[p.hero.spr], p, 49, {
    facing: angle, mirrored: release ? Math.cos(angle) < 0 : pose.sprite ? pose.mirrored : undefined,
    tick: frame ? 0 : tick, motion: p.walking, lean,
  });
  ctx.save();
  ctx.translate(Math.round(p.x), Math.round(p.y - 4));
  ctx.rotate(angle);
  if (charging && tick) ctx.rotate(-.46 + a.age / a.windup * .30);
  const reach = releasing && a.weapon ? 16 : 10;
  ctx.drawImage(SPRITES[curW().spr], reach, -9, 19, 19);
  ctx.restore();
}

function drawQuestActor(point, name, sprite, marker, tint, tick) {
  const { x, y } = point;
  const pose = tick && (point.following ? tick % 18 < 9 : (tick + Math.round(x)) % 165 < 24) && RESIDENT_POSES[sprite];
  drawActor(ctx, pose || SPRITES[sprite], point, 44, {
    tick: pose ? 0 : tick, motion: point.following, filter: tint && !LOADED_ACTORS.has(sprite) ? `hue-rotate(${tint}deg)` : '',
  });
  ctx.textAlign = 'center';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillStyle = '#101722e8';
  const width = ctx.measureText(name).width + 10;
  ctx.fillRect(x - width / 2, y - 49, width, 15);
  ctx.fillStyle = '#fff1c3';
  ctx.fillText(name, x, y - 38);
  if (marker) {
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = '#ffd779';
    ctx.fillText(marker, x, y - 54);
  }
}

function updateCombatHUD() {
  const p = st.p, w = curW();
  document.getElementById('run-xp').style.width = `${Math.min(1, st.xp / st.goal) * 100}%`;
  const trial = st.trial;
  document.getElementById('run-tracks').hidden = Boolean(trial);
  document.getElementById('minimap').hidden = Boolean(trial);
  document.getElementById('run-level').textContent = trial ? 'Thử thách' : `Cấp ${st.level}`;
  document.getElementById('dash-label').textContent = st.stance === 'guard' ? 'ĐỠ' : 'LƯỚT';
  document.getElementById('c-name').textContent = p.hero.name;
  document.getElementById('c-hp-txt').textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
  document.getElementById('c-hp-bar').style.width = `${(p.hp/p.maxHp)*100}%`;
  document.getElementById('c-ult-bar').style.width = `${p.ult}%`;
  document.getElementById('c-stage').textContent = trial ? `${Math.max(0, trial.seconds - Math.floor(st.tick / 60))} giây`
    : st.won ? 'Đã vượt ải' : st.bossReady && st.quest.expedition?.goal === 'duel' ? 'Đấu tay đôi'
      : st.bossReady ? 'Săn boss' : `Ải ${st.chapter}`;

  const q = st.quest;
  const lesson = currentLesson();
  renderTutorial(lesson);
  document.getElementById('quest-hud').hidden = Boolean(lesson);
  const objectiveText = {
    offer: 'Gặp ' + q.npc,
    active: st.chapter === CELLS_STAGE ? 'Chọn cổng chính hoặc lối bảo trì' : st.chapter === PIPE_JUNCTION ? 'Chọn đường ống ngập hoặc kho tời' : q.title + ' · ' + q.objectives.filter(point => point.done).length + '/' + q.objectives.length,
    return: q.expedition?.goal === 'extraction' ? 'Đến cửa rút lui' :
      q.expedition?.goal === 'rescue' && !q.rescue.done ? 'Đưa ' + q.rescue.name + ' về trạm' : 'Báo lại cho ' + q.npc,
    reported: st.won ? (st.chapter < STAGES.length ? 'Tìm cổng tím trên minimap' : 'Có thể khám phá tiếp hoặc về sảnh') : st.bossReady ? (q.expedition?.status ?? 'Đến điểm boss') : q.expedition?.status ?? 'Dẹp các cụm địch',
  }[q.phase];
  const defense = q.objectives.find(point => point.holding && !point.done);
  const relay = q.relayTicks > 0 ? `Nối điểm thứ hai · ${Math.ceil(q.relayTicks / 60)} giây` : null;
  const defenseStatus = defense ? (guardsAt(defense) ? 'Hạ địch tiếp viện' :
    `Đứng trong vòng bảo vệ · ${Math.ceil(defense.hold / 60)} giây`) : null;
  document.getElementById('quest-hud').textContent = trial
    ? (trial.id === 'bronze' && trial.best ? 'Khiên đã vỡ · Hạ Gác Van' : `${trial.goal} · ${Math.min(trial.best, trial.target)}/${trial.target}`)
    : defenseStatus ?? relay ?? (q.rescue.following ? (guardsAt(q.rescue) ? 'Hạ địch chặn lối hộ tống' : 'Hộ tống về chỗ ' + q.npc) : objectiveText);
  const traceLabel = document.getElementById('quest-discovery');
  const activeTrace = st.discovery?.progress > 0 && st.discovery.progress < 3;
  traceLabel.hidden = !activeTrace;
  if (activeTrace) traceLabel.textContent = `${st.discovery.name} · ${st.discovery.progress}/3`;
  const contractLabel = document.getElementById('quest-contract');
  const contract = q.contract;
  contractLabel.hidden = Boolean(trial || lesson) || !contract || contract.claimed || q.phase === 'offer';
  if (!contractLabel.hidden) contractLabel.textContent = contract.done
    ? `Báo nhiệm vụ để nhận ${itemFor(contract.item).name}`
    : contract.linked ? 'Mở van để học Lốc Kiếm' : `Nhiệm vụ trang bị · ${contract.title}`;
  const interact = document.getElementById('quest-interact');
  const nearby = playable() ? nearbyInteraction() : null;
  interact.hidden = !nearby;
  if (!nearby && document.activeElement === interact) canvas.focus({ preventScroll: true });
  if (nearby) {
    const guards = objectiveGuards(nearby.point);
    interact.textContent = guards ? `Còn ${guards} địch canh` : 'X · ' + nearby.label;
  }
  const ub = document.getElementById('c-ult-btn');
  const special = SIGNATURES[p.hero.id];
  ub.setAttribute('aria-label', 'Tuyệt kỹ · ' + special.title);
  ub.title = special.hint;
  ub.disabled = Boolean(trial) || !signatures.has(p.hero.id);
  ub.classList.toggle('opacity-45', ub.disabled || p.ult < 100);
  ub.classList.toggle('border-amber-400', p.ult >= 100);

  const cmb = document.getElementById('c-combo');
  if (st.combo > 1) { cmb.classList.remove('hidden'); cmb.textContent = `${st.combo}x`; } else cmb.classList.add('hidden');

  const boss = st.enemies.find(e => e.boss && e.awake);
  document.getElementById('c-boss-hud').classList.toggle('hidden', !boss);
  if (boss) {
    document.getElementById('boss-name').textContent = `${boss.name} · Pha ${boss.phase || 1}/3${boss.exposed > 0 ? ' · Sơ hở' : ''}`;
    document.getElementById('c-boss-txt').textContent = Math.max(0, Math.ceil(boss.hp));
    document.getElementById('c-boss-bar').style.width = `${Math.max(0, boss.hp/boss.maxHp)*100}%`;
  }

  document.getElementById('btn-swap').disabled = Boolean(trial) || !loadout.w2;
  setItemImage('c-w-img', w);
  setItemImage('c-atk-img', w);
  for (const slot of [1, 2]) {
    const item = skillInSlot(slot);
    const button = document.getElementById('btn-s' + slot);
    button.disabled = !item;
    button.classList.toggle('is-queued', p.queuedCast?.kind === 'skill' && p.queuedCast.slot === slot);
    setItemImage('c-s' + slot + '-img', item);
  }

  const cd = (id, f) => { const el = document.getElementById(id); if (f>0){ el.classList.remove('hidden'); el.textContent=(f/60).toFixed(1); } else el.classList.add('hidden'); };
  cd('cd-s1', p.s1Cd); cd('cd-s2', p.s2Cd); cd('cd-dash', p.dashCd);
}

// ==================== 6. INPUTS ====================
const jz = document.getElementById('joy-zone'), jk = document.getElementById('joy-knob');
const ab = document.getElementById('btn-atk');
let joyPointer = null, mouseAttack = null;
const aimPresses = new Map();
function previewPress() { return [...aimPresses.values()].findLast(press => press.preview); }

jz.addEventListener('pointerdown', event => {
  if (!playable() || joyPointer !== null || event.button !== 0) return;
  st.touchInput = event.pointerType === 'touch';
  joyPointer = event.pointerId;
  jz.setPointerCapture(joyPointer);
  const bounds = document.getElementById('joy-base').getBoundingClientRect();
  joy.active = true;
  joy.sx = bounds.left + bounds.width / 2;
  joy.sy = bounds.top + bounds.height / 2;
  joy.radius = Math.max(36, (bounds.width - jk.offsetWidth) / 2);
  moveJ(event);
});
jz.addEventListener('pointermove', event => {
  if (event.pointerId === joyPointer) moveJ(event);
});

function resetJoystick() {
  const pointer = joyPointer;
  joyPointer = null;
  if (pointer !== null && jz.hasPointerCapture(pointer)) jz.releasePointerCapture(pointer);
  joy.active = false;
  joy.vx = 0;
  joy.vy = 0;
  jk.style.transform = '';
}
function moveJ(event) {
  const dx = event.clientX - joy.sx, dy = event.clientY - joy.sy;
  const scale = Math.max(joy.radius, Math.hypot(dx, dy));
  joy.vx = dx / scale;
  joy.vy = dy / scale;
  if (st.touchInput && Math.hypot(joy.vx, joy.vy) > .2) st.p.touchFacing = Math.atan2(dy, dx);
  jk.style.transform = `translate(${joy.vx * joy.radius}px,${joy.vy * joy.radius}px)`;
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  jz.addEventListener(type, event => {
    if (event.pointerId === joyPointer) resetJoystick();
  });
}
function aimPreview(control) {
  if (control.attack) {
    const weapon = curW();
    return { reach: weapon.range, aimRange: weapon.range + 36,
      arc: weapon.type === 'melee' ? COMBO[st.p.chain || 0].arc : 0 };
  }
  const type = control.slot ? skillInSlot(control.slot)?.id : SIGNATURES[st.p.hero.id].type;
  const reach = DIRECTIONAL_REACH[type];
  return reach ? { reach, aimRange: type === 'bolt' ? 240 : control.slot ? 260 : 285, ground: type === 'bolt' } : null;
}
function moveAim(event) {
  const press = aimPresses.get(event.pointerId);
  if (!press?.preview || !playable()) return;
  const drag = draggedAim(press.x, press.y, event.clientX, event.clientY);
  if (!drag) return;
  press.drag = drag;
  press.button.classList.add('is-aiming');
  press.button.style.setProperty('--aim-x', `${drag.x}px`);
  press.button.style.setProperty('--aim-y', `${drag.y}px`);
  if (press.angle === undefined) applyAimAngle(press, drag.angle);
}
function applyAimAngle(press, angle) {
  press.angle = angle;
  press.button.style.setProperty('--aim-angle', `${angle}rad`);
  const p = st.p;
  if (press.attack && p.action?.weapon && p.action.age < p.action.windup) {
    p.action.angle = angle;
    p.action.aimTarget = null;
    face(p, angle);
  } else if (!p.action && previewPress() === press) face(p, angle);
}
function clearAim(press) {
  aimPresses.delete(press.pointer);
  if (press.button.hasPointerCapture(press.pointer)) press.button.releasePointerCapture(press.pointer);
  press.button.classList.remove('is-held', 'is-aiming');
}
function finishAim(event, cast) {
  const press = aimPresses.get(event.pointerId);
  if (!press) return;
  if (cast) moveAim(event);
  const angle = press.drag?.angle ?? null;
  clearAim(press);
  if (!cast || !playable()) return;
  if (angle !== null) st.p.touchFacing = angle;
  if (!press.fired) press.activate(angle);
}
function resetMouseAttack() {
  if (mouseAttack === null) return;
  const pointer = mouseAttack;
  mouseAttack = null;
  if (ab.hasPointerCapture(pointer)) ab.releasePointerCapture(pointer);
  atkHold = false;
  ab.classList.remove('is-held');
}
function bindAimControl(button, control) {
  button.addEventListener('pointerdown', event => {
    if (!playable() || event.button !== 0 || button.disabled) return;
    if (aimPresses.has(event.pointerId) || [...aimPresses.values()].some(press => press.button === button) || mouseAttack !== null) return;
    st.touchInput = event.pointerType === 'touch';
    if (!st.touchInput) {
      if (!control.attack) return;
      event.preventDefault();
      button.focus({ preventScroll: true });
      mouseAttack = event.pointerId;
      button.setPointerCapture(mouseAttack);
      atkHold = true;
      button.classList.add('is-held');
      triggerAtk();
      return;
    }
    event.preventDefault();
    aimPresses.set(event.pointerId, {
      ...control, button, pointer: event.pointerId, x: event.clientX, y: event.clientY,
      readyAt: st.tick + 5, preview: aimPreview(control),
    });
    button.setPointerCapture(event.pointerId);
    button.classList.add('is-held');
  });
  button.addEventListener('pointermove', moveAim);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, event => {
      if (control.attack && event.pointerId === mouseAttack) resetMouseAttack();
      finishAim(event, type === 'pointerup');
    });
  }
  // Prevent native long-press gestures and the compatibility tap after a touch pointer.
  button.addEventListener('touchstart', event => event.preventDefault(), { passive: false });
  button.addEventListener('click', event => {
    if (!playable() || event.pointerType === 'touch' || event.sourceCapabilities?.firesTouchEvents) return;
    if (control.attack && event.detail) return;
    st.touchInput = false;
    control.activate(null);
  });
}
bindAimControl(ab, { attack: true, activate: triggerAtk });
for (const slot of [1, 2]) {
  bindAimControl(document.getElementById('btn-s' + slot), { slot, activate: angle => triggerSkill(slot, angle) });
}
bindAimControl(document.getElementById('c-ult-btn'), { activate: triggerUlt });
for (const [id, activate] of [['btn-swap', swapWeapon], ['btn-dash', triggerDash]]) {
  const button = document.getElementById(id);
  button.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' && playable() && !button.disabled) button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch' && button.hasPointerCapture(event.pointerId)) activate();
  });
  button.addEventListener('touchstart', event => event.preventDefault(), { passive: false });
  button.addEventListener('click', event => {
    if (event.pointerType !== 'touch' && !event.sourceCapabilities?.firesTouchEvents) activate();
  });
}
document.getElementById('combat-actions').addEventListener('pointerdown', event => {
  if (playable()) st.touchInput = event.pointerType === 'touch';
});
const volumeInputs = {};
const audioTestStatus = document.getElementById('test-audio-status');
let audioTestRequest = 0;
for (const category of ['music', 'effects']) {
  volumeInputs[category] = ['lobby', 'combat'].map(prefix => document.getElementById(`${prefix}-volume-${category}`));
  for (const slider of volumeInputs[category]) {
    slider.value = audioSettings[category];
    const presentVolume = () => {
      audioSettings[category] = Number(slider.value);
      for (const linked of volumeInputs[category]) linked.value = slider.value;
      configureAudio(audioSettings);
      audioTestRequest++;
      audioTestStatus.textContent = '';
    };
    slider.addEventListener('input', presentVolume);
    slider.addEventListener('change', async () => {
      presentVolume();
      saveProfile();
      if (await unlockAudio() && category === 'effects') playSound('ui', 'click');
    });
  }
}
configureAudio(audioSettings);
for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) {
  window.addEventListener(type, async event => {
    if (!event.isTrusted) return;
    if (type === 'pointerdown' && event.pointerType !== 'mouse') return;
    if (type === 'pointerup' && event.pointerType === 'mouse') return;
    if (type === 'keydown' && (event.repeat || event.key === 'Escape' || event.ctrlKey || event.metaKey || event.altKey)) return;
    const button = type === 'click' && event.target.closest?.('button:not(:disabled), summary');
    if (button?.id === 'test-audio') return;
    const ready = await unlockAudio();
    if (ready && button && !button.closest('#combat-actions')) {
      playSound('ui', 'click');
    }
  }, true);
}

document.getElementById('test-audio').addEventListener('click', async () => {
  const request = ++audioTestRequest;
  if (!audioSettings.music && !audioSettings.effects) {
    audioTestStatus.textContent = 'Tăng âm lượng nhạc nền hoặc hiệu ứng để thử.';
    return;
  }
  audioTestStatus.textContent = 'Đang thử âm thanh…';
  let timeout;
  const ready = await Promise.race([
    unlockAudio(),
    new Promise(resolve => { timeout = setTimeout(resolve, 1500, false); }),
  ]);
  clearTimeout(timeout);
  if (request !== audioTestRequest) return;
  if (ready) playSound('ui', 'accept');
  audioTestStatus.textContent = ready
    ? audioSettings.effects ? 'Đã phát âm thử.' : 'Đang phát nhạc nền.'
    : 'Trình duyệt chưa cho phát âm thanh.';
});

document.getElementById('touch-aim').addEventListener('change', event => {
  touchAssist = event.target.checked;
  saveProfile();
});

function releaseInputs() {
  for (const code of Object.keys(keys)) delete keys[code];
  for (const press of aimPresses.values()) clearAim(press);
  if (st?.p) st.p.queuedCast = null;
  resetMouseAttack();
  resetJoystick();
}

const combatScreen = document.getElementById('scr-combat');
const gameKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'Space', 'KeyE', 'KeyR', 'KeyQ', 'KeyF', 'KeyX']);
const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End']);
const zoomKeys = new Set(['+', '=', '-', '0', 'Add', 'Subtract']);
const zoomCodes = new Set(['Equal', 'Minus', 'Digit0', 'NumpadAdd', 'NumpadSubtract', 'Numpad0']);

window.addEventListener('wheel', event => {
  if (playable() || (handheldMode && (event.ctrlKey || event.metaKey))) event.preventDefault();
}, { passive: false });
// Some iOS browsers ignore viewport scale limits for user gestures.
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
  window.addEventListener(type, event => {
    if (handheldMode || playable()) event.preventDefault();
  }, { capture: true, passive: false });
}
window.addEventListener('touchmove', event => {
  if (handheldMode && event.touches.length > 1 && event.cancelable) event.preventDefault();
}, { capture: true, passive: false });
window.addEventListener('dblclick', event => {
  if (handheldMode) event.preventDefault();
}, { capture: true });
for (const type of ['dblclick', 'contextmenu', 'dragstart', 'auxclick', 'selectstart']) {
  combatScreen.addEventListener(type, event => {
    if (playable()) event.preventDefault();
  });
}

window.addEventListener('keydown', e => {
  if ((handheldMode || playable()) && (e.ctrlKey || e.metaKey)
    && (zoomKeys.has(e.key) || zoomCodes.has(e.code))) {
    e.preventDefault();
    return;
  }
  if (portraitBlocked || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape') {
    const openMenuDialog = menuDialogs.find(id => !document.getElementById(id).classList.contains('hidden'));
    if (openMenuDialog) {
      closeOverlay(openMenuDialog);
      return;
    }
  }
  if (e.code === 'Escape' && !document.getElementById('chapter-intro').classList.contains('hidden')) {
    closeChapter();
    return;
  }
  if (e.code === 'Escape' && !document.getElementById('quick-sheet').classList.contains('hidden')) {
    closeQuickSheet();
    return;
  }
  if (!st?.run) {
    if (e.code === 'Escape' && !e.repeat && menuScreen !== 'lobby') returnToLobby();
    else if (e.key.startsWith('Arrow')) {
      const scope = document.querySelector('.menu-overlay:not(.hidden), #chapter-intro:not(.hidden), #quick-sheet:not(.hidden)')
        ?? document.getElementById('scr-' + menuScreen);
      if (scope && moveMenuFocus(e.key, scope)) e.preventDefault();
    }
    return;
  }
  if (e.code === 'Escape' && !e.repeat) {
    if (st.questDialog) closeQuestDialog();
    else st.pauseMenu ? resumeGame() : openPause();
    return;
  }
  if (!playable()) return;
  if (scrollKeys.has(e.code)) {
    e.preventDefault();
    return;
  }
  if (!gameKeys.has(e.code)) return;
  e.preventDefault();
  st.touchInput = false;
  keys[e.code] = true;
  if (e.repeat) return;
  if (e.code === 'Space') triggerDash();
  if (e.code === 'KeyE') triggerSkill(1);
  if (e.code === 'KeyR') triggerSkill(2);
  if (e.code === 'KeyQ') swapWeapon();
  if (e.code === 'KeyF') triggerUlt();
  if (e.code === 'KeyX') interactQuest();
});
window.addEventListener('keyup', e => keys[e.code] = false);
window.addEventListener('blur', releaseInputs);

const viewportMeta = document.querySelector('meta[name="viewport"]');
let scaleRestoreAttempted = false;
function restoreHandheldScale(retry = false) {
  const scale = window.visualViewport?.scale;
  if (!handheldMode || !scale || Math.abs(scale - 1) < .001) {
    scaleRestoreAttempted = false;
    return;
  }
  if (scaleRestoreAttempted && !retry) return;
  scaleRestoreAttempted = true;
  const content = viewportMeta.content;
  // Reapply the initial scale without relaxing the min/max limits.
  viewportMeta.content = content.replace(/,\s*initial-scale=[^,]+/, '');
  viewportMeta.content = content;
  if (Math.abs(window.visualViewport.scale - 1) < .001) scaleRestoreAttempted = false;
}
const viewportRoot = document.documentElement;
let viewportFrame = 0;
function syncHandheldViewport() {
  if (!handheldMode) return;
  const viewport = window.visualViewport;
  if (!viewport || Math.abs(viewport.scale - 1) >= .001 || !(viewport.width > 0 && viewport.height > 0)) return;

  // The layout viewport can lag behind the visible area during a mobile rotation.
  const bounds = {
    '--viewport-x': viewport.offsetLeft,
    '--viewport-y': viewport.offsetTop,
    '--viewport-width': viewport.width,
    '--viewport-height': viewport.height,
  };
  for (const [property, value] of Object.entries(bounds)) {
    const pixels = Math.round(value * 100) / 100 + 'px';
    if (viewportRoot.style.getPropertyValue(property) !== pixels) viewportRoot.style.setProperty(property, pixels);
  }
}
function scheduleHandheldViewport() {
  if (!handheldMode || viewportFrame) return;
  viewportFrame = requestAnimationFrame(() => {
    viewportFrame = 0;
    syncHandheldViewport();
  });
}
window.visualViewport?.addEventListener('resize', () => {
  restoreHandheldScale();
  scheduleHandheldViewport();
});
window.visualViewport?.addEventListener('scroll', scheduleHandheldViewport);

function refreshOrientation() {
  const layout = deviceLayout({
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    touchPoints: navigator.maxTouchPoints,
    mobile: navigator.userAgentData?.mobile,
    coarse: coarse.matches,
    shortEdge: Math.min(globalThis.screen?.width ?? Infinity, globalThis.screen?.height ?? Infinity),
  });
  handheldMode = layout !== 'desktop';
  const blocked = layout === 'phone' && portrait.matches;
  viewportRoot.classList.toggle('handheld-viewport', handheldMode);
  viewportRoot.classList.toggle('handheld-landscape', handheldMode && !portrait.matches);
  restoreHandheldScale(blocked !== portraitBlocked);
  syncHandheldViewport();
  scheduleHandheldViewport();
  if (blocked === portraitBlocked) return;
  portraitBlocked = blocked;
  const cover = document.getElementById('rotate-screen');
  const frame = document.getElementById('phone-frame');
  if (blocked) orientationFocus = document.activeElement;
  cover.hidden = !blocked;
  frame.inert = blocked;
  const skip = document.querySelector('.skip-link');
  if (skip) skip.hidden = blocked;
  if (blocked) {
    stopNarration();
    releaseInputs();
    cover.focus({ preventScroll: true });
  } else {
    if (orientationFocus?.isConnected && orientationFocus !== document.body) {
      orientationFocus.focus({ preventScroll: true });
    } else if (st?.run) canvas.focus({ preventScroll: true });
    orientationFocus = null;
  }
  setAudioVisible(!blocked && !document.hidden);
}
for (const query of [portrait, coarse]) {
  if (query.addEventListener) query.addEventListener('change', refreshOrientation);
  else query.addListener?.(refreshOrientation);
}
window.addEventListener('resize', refreshOrientation);
if (screen.orientation?.addEventListener) screen.orientation.addEventListener('change', refreshOrientation);
else window.addEventListener('orientationchange', refreshOrientation);
document.addEventListener('visibilitychange', () => {
  setAudioVisible(!document.hidden && !portraitBlocked);
  if (document.hidden) {
    stopNarration();
    releaseInputs();
  } else {
    scaleRestoreAttempted = false;
    refreshOrientation();
  }
});
window.addEventListener('pagehide', () => {
  stopNarration();
  setAudioVisible(false);
});
window.addEventListener('pageshow', () => {
  scaleRestoreAttempted = false;
  refreshOrientation();
  setAudioVisible(!document.hidden && !portraitBlocked);
});

// Handlers shared by the template and its dynamically rendered controls.
Object.assign(window, {
  closeQuickSheet,
  cycleHero,
  selectHero,
  cycleStance,
  equipInspected,
  goScreen,
  startTrial,
  leaveCombat,
  buyMaterials,
  openContinue,
  returnToLobby,
  closeChapter,
  beginChapter,
  advanceChapter,
  chooseStory,
  openPause,
  interactQuest,
  closeQuestDialog,
  openQuickEquip,
  pickBuff,
  pickQuick,
  resumeGame,
  setArmoryTab,
  swapWeapon,
  toast,
  triggerDash,
  triggerSkill,
  triggerUlt,
  upgradeInspected,
});

document.getElementById('lobby-tutorial-button').addEventListener('click', () => {
  selectedStage = FIRST_SKILL_STAGE;
  tutorialRequested = true;
  openChapter();
});
document.getElementById('intro-skip-tour').addEventListener('click', () => {
  tutorialRequested = false;
  dismissTutorial();
  beginChapter();
});
document.getElementById('tutorial-skip').addEventListener('click', () => {
  if (!st?.tour) return;
  st.tour = null;
  dismissTutorial();
  updateCombatHUD();
  canvas.focus({ preventScroll: true });
});
for (const button of ['intro-voice', 'quest-voice']) {
  document.getElementById(button).addEventListener('click', event => playNarration(event.currentTarget.dataset.clip));
}
const narrationToggles = document.querySelectorAll('[data-story-voice]');
for (const toggle of narrationToggles) {
  toggle.checked = autoNarration;
  toggle.addEventListener('change', () => {
    autoNarration = toggle.checked;
    for (const linked of narrationToggles) linked.checked = autoNarration;
    if (!autoNarration) stopNarration();
    saveProfile();
  });
}
document.getElementById('lobby-settings-button').addEventListener('click', () => openOverlay('lobby-settings'));
document.getElementById('hero-details-button').addEventListener('click', () => openOverlay('hero-details'));
for (const close of document.querySelectorAll('[data-close-menu]')) {
  close.addEventListener('click', () => closeOverlay(close.dataset.closeMenu));
}
document.getElementById('chapter-list').addEventListener('click', event => {
  const button = event.target.closest('[data-region]');
  if (!button) return;
  const first = Number(button.dataset.region) * STAGES_PER_ACT + 1;
  mapStage = Math.min(first + STAGES_PER_ACT - 1, Math.max(first, nextCampaignStage()));
  renderCampaign();
});
document.getElementById('stage-nodes').addEventListener('click', event => {
  const button = event.target.closest('[data-stage]');
  if (!button) return;
  mapStage = Number(button.dataset.stage);
  renderCampaign();
});
document.getElementById('stage-play').addEventListener('click', () => selectStage(mapStage));
document.getElementById('armory-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-item]');
  if (button) inspectItem(button.dataset.item);
});
document.getElementById('journal-tabs').addEventListener('click', event => {
  const button = event.target.closest('[data-journal-tab]');
  if (!button || journalTab === button.dataset.journalTab) return;
  journalTab = button.dataset.journalTab;
  selectedJournal = null;
  document.getElementById('journal-list').scrollTop = 0;
  renderJournal();
});
document.getElementById('journal-list').addEventListener('click', event => {
  const button = event.target.closest('[data-journal-entry]');
  if (!button) return;
  selectedJournal = button.dataset.journalEntry;
  renderJournal();
});
document.getElementById('journal-play').addEventListener('click', () => startTrial(selectedJournal));
goScreen('lobby');
refreshOrientation();
loadHeroPoses(HEROES);
loadGameArt(SPRITES, DATA_URLS)?.then(() => {
  renderLobby();
  hydrateStaticSprites();
  if (menuScreen === 'stages') renderCampaign();
  if (menuScreen === 'armory') renderArmory();
  if (menuScreen === 'rank') renderJournal();
});
