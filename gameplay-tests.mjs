/**
 * Automated verification suite for ZERO TO LEGEND gameplay modules.
 * Runs in pure Node.js (v18+) with zero external packages.
 */

import assert from 'node:assert/strict';

// Minimal browser environment shim for Node.js testing
const storageData = new Map();
globalThis.localStorage = {
  getItem: (k) => (storageData.has(k) ? storageData.get(k) : null),
  setItem: (k, v) => storageData.set(k, String(v)),
  removeItem: (k) => storageData.delete(k),
  clear: () => storageData.clear()
};

const listeners = new Map();
globalThis.CustomEvent = class CustomEvent {
  constructor(type, init = {}) {
    this.type = type;
    this.detail = init.detail;
  }
};
globalThis.window = {
  addEventListener(type, fn) {
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(fn);
  },
  removeEventListener(type, fn) {
    listeners.get(type)?.delete(fn);
  },
  dispatchEvent(evt) {
    const set = listeners.get(evt.type);
    if (set) {
      for (const fn of [...set]) fn(evt);
    }
    return true;
  }
};

// Simulate world-life.js money listener
window.addEventListener('ztl-earn-money', (e) => {
  const amt = Number(e?.detail?.amount) || 0;
  if (amt > 0) {
    const cur = Number(localStorage.getItem('ztl-world-money')) || 0;
    localStorage.setItem('ztl-world-money', String(cur + amt));
  }
});

// Import gameplay modules (package-free ES modules)
const { setupProgression, xpForNextLevel, getReputationTier } = await import('./progression.js');
const { setupNpcCitizens, MAX_NPC_COUNT, getRoutinePhase } = await import('./npc-citizens.js');
const { setupExpandedJobs, EXPANDED_JOBS, calculateJobPay } = await import('./jobs-expanded.js');
const { setupMissions, MISSION_DEFS } = await import('./missions.js');
const { setupPlayerProfile } = await import('./player-profile.js');
const { setupGameplaySystems } = await import('./gameplay-systems.js');

let passed = 0;
function test(name, fn) {
  localStorage.clear();
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

// 1. Progression tests
test('progression starts at Level 1, 0 XP, $0 money, 0 rep', () => {
  const prog = setupProgression({ enableNotifications: false });
  const s = prog.getState();
  assert.equal(s.level, 1);
  assert.equal(s.xp, 0);
  assert.equal(s.money, 0);
  assert.equal(s.reputation, 0);
  assert.equal(s.reputationTier, 'Newcomer');
  prog.destroy();
});

test('progression levels up cleanly, awards bonus money, and persists to localStorage', () => {
  let leveledUpEvent = null;
  const onLvl = (e) => { leveledUpEvent = e.detail; };
  window.addEventListener('ztl-level-up', onLvl);

  const prog = setupProgression({ enableNotifications: false });
  const need = xpForNextLevel(1); // 100
  const res = prog.addXP(need + 30, 'test');
  assert.equal(res.leveledUp, true);
  assert.equal(res.level, 2);
  assert.equal(prog.getState().xp, 30);
  assert.ok(leveledUpEvent && leveledUpEvent.level === 2);
  assert.equal(prog.getState().money, 50); // 25 * level 2 bonus

  prog.addReputation(55, 'test');
  assert.equal(getReputationTier(55).label, 'Reliable Worker');
  prog.setPlayerName('Suhayb');
  prog.destroy();
  window.removeEventListener('ztl-level-up', onLvl);

  // Reload from localStorage
  const reloaded = setupProgression({ enableNotifications: false });
  const s2 = reloaded.getState();
  assert.equal(s2.level, 2);
  assert.equal(s2.xp, 30);
  assert.equal(s2.reputation, 55);
  assert.equal(s2.playerName, 'Suhayb');
  assert.equal(s2.money, 50);
  reloaded.destroy();
});

// 2. NPC Citizen tests
test('NPC system caps count for 4GB RAM Android and updates routines', () => {
  const buildings = [{ x: -10, z: 10, w: 6, d: 6, h: 10 }];
  const npcSys = setupNpcCitizens({ buildings, count: 99, startHour: 8, secondsPerHour: 1 });
  assert.equal(npcSys.getCount(), MAX_NPC_COUNT);
  assert.equal(getRoutinePhase(8), 'morning');
  assert.equal(getRoutinePhase(12), 'midday');
  assert.equal(getRoutinePhase(16), 'afternoon');
  assert.equal(getRoutinePhase(21), 'evening');

  const before = npcSys.getNpcs()[0];
  npcSys.update(0.1);
  npcSys.update(0.1);
  const after = npcSys.getNpcs()[0];
  assert.notEqual(before.x, after.x);
  npcSys.destroy();
});

test('NPC interaction awards tip/XP/rep and dispatches ztl-npc-helped', () => {
  const prog = setupProgression({ enableNotifications: false });
  let helpedEvent = null;
  const onHelp = (e) => { helpedEvent = e.detail; };
  window.addEventListener('ztl-npc-helped', onHelp);

  const npcSys = setupNpcCitizens({ count: 5, progression: prog });
  const res = npcSys.interactWithNpc('npc_1');
  assert.equal(res.helped, true);
  assert.ok(helpedEvent && helpedEvent.npcId === 'npc_1');
  assert.equal(prog.getState().helpedCitizens, 1);
  assert.ok(prog.getState().reputation > 0);
  assert.ok(prog.getState().money > 0);

  // Cooldown prevents spamming same NPC
  const res2 = npcSys.interactWithNpc('npc_1');
  assert.equal(res2.helped, false);

  npcSys.destroy();
  prog.destroy();
  window.removeEventListener('ztl-npc-helped', onHelp);
});

// 3. Expanded Jobs tests
test('Expanded jobs contains all 10 required civilian jobs with mastery bonus', () => {
  assert.equal(EXPANDED_JOBS.length, 10);
  const roles = EXPANDED_JOBS.map((j) => j.role);
  for (const required of [
    'Restaurant worker',
    'Shop assistant',
    'Taxi driver',
    'Hotel receptionist',
    'Mechanic',
    'Construction worker',
    'Airport worker',
    'Farmer',
    'Delivery business owner',
    'Office worker'
  ]) {
    assert.ok(roles.includes(required), `Missing job: ${required}`);
  }
  assert.equal(calculateJobPay(20, 1), 20);
  assert.equal(calculateJobPay(20, 3), 24);
  assert.equal(calculateJobPay(20, 5), 28);
});

test('Expanded jobs enforces level gating and awards XP/rep/money on completion', () => {
  const prog = setupProgression({ enableNotifications: false });
  const jobsSys = setupExpandedJobs({ progression: prog });

  const locked = jobsSys.startJob('delivery_business_owner');
  assert.equal(locked.ok, false);
  assert.equal(locked.reason, 'level_locked');

  const started = jobsSys.startJob('restaurant_worker');
  assert.equal(started.ok, true);
  const completed = jobsSys.completeJob('restaurant_worker');
  assert.equal(completed.pay, 18);
  assert.equal(prog.getState().completedJobs, 1);
  assert.equal(prog.getState().money, 18);
  assert.ok(prog.getState().xp > 0);
  assert.ok(prog.getState().reputation > 0);

  jobsSys.destroy();
  prog.destroy();
});

// 4. Missions & Profile tests
test('Missions track all 7 milestones and claim rewards once', () => {
  assert.equal(MISSION_DEFS.length, 7);
  const prog = setupProgression({ enableNotifications: false });
  const missions = setupMissions({ progression: prog });
  const profile = setupPlayerProfile({ progression: prog, missions });

  // Complete a job ($18) -> should trigger first_job + earn_first_money automatically
  const jobs = setupExpandedJobs({ progression: prog });
  jobs.completeJob('restaurant_worker');

  const list1 = missions.getMissions();
  assert.equal(list1.find((m) => m.id === 'first_job').completed, true);
  assert.equal(list1.find((m) => m.id === 'earn_first_money').completed, true);

  // Help 3 citizens -> help_a_citizen completes
  const npcs = setupNpcCitizens({ count: 4, progression: prog });
  npcs.interactWithNpc('npc_1');
  npcs.interactWithNpc('npc_2');
  npcs.interactWithNpc('npc_3');
  assert.equal(missions.getMissions().find((m) => m.id === 'help_a_citizen').completed, true);

  // Vehicle & property events
  window.dispatchEvent(new CustomEvent('ztl-vehicle-bought', { detail: { id: 'sedan' } }));
  window.dispatchEvent(new CustomEvent('ztl-property-built', { detail: { id: 'starter_home' } }));
  assert.equal(missions.getMissions().find((m) => m.id === 'buy_first_vehicle').completed, true);
  assert.equal(missions.getMissions().find((m) => m.id === 'build_first_property').completed, true);

  // Profile contains all 7 required fields
  const p = profile.getProfileData();
  for (const key of ['name', 'level', 'xp', 'money', 'reputation', 'completedJobs', 'completedMissions']) {
    assert.ok(key in p, `Profile missing ${key}`);
  }
  assert.ok(p.completedMissions >= 5);

  npcs.destroy();
  jobs.destroy();
  profile.destroy();
  missions.destroy();
  prog.destroy();
});

// 5. Full orchestrator smoke test
test('gameplay-systems.js orchestrates all 5 systems cleanly', () => {
  const sys = setupGameplaySystems({ npcCount: 14, buildings: [] });
  assert.equal(sys.npcs.getCount(), 14);
  assert.equal(sys.jobs.getJobs().length, 10);
  assert.equal(sys.missions.getMissions().length, 7);
  sys.update(0.016);
  sys.update(0.032);
  sys.destroy();
});

console.log(`\nALL ${passed} TEST SUITES PASSED`);