/**
 * ZERO TO LEGEND — Progression System (progression.js)
 *
 * Lightweight, dependency-free ES module managing:
 * - Level (starts at 1)
 * - XP & balanced level-up curve
 * - Reputation points & citizen rank tiers
 * - Money sync with existing world-life.js ('ztl-world-money' / 'ztl-earn-money')
 * - Completed job / mission counters & job mastery
 * - Persistent localStorage storage ('ztl-progression')
 * - Non-blocking mobile level-up notifications
 */

export const PROGRESSION_KEY = 'ztl-progression';
export const WORLD_MONEY_KEY = 'ztl-world-money';

export const REPUTATION_TIERS = [
  { id: 'newcomer', label: 'Newcomer', minRep: 0 },
  { id: 'familiar', label: 'Familiar Face', minRep: 25 },
  { id: 'reliable', label: 'Reliable Worker', minRep: 50 },
  { id: 'trusted', label: 'Trusted Citizen', minRep: 120 },
  { id: 'leader', label: 'District Leader', minRep: 250 },
  { id: 'legend', label: 'Legend of LEGEND CITY', minRep: 500 }
];

const memoryStore = new Map();

function safeGetItem(key) {
  try {
    if (typeof localStorage !== 'undefined' && localStorage) {
      return localStorage.getItem(key);
    }
  } catch (_) {
    // Fallback for restricted WebViews / private mode
  }
  return memoryStore.has(key) ? memoryStore.get(key) : null;
}

function safeSetItem(key, value) {
  try {
    if (typeof localStorage !== 'undefined' && localStorage) {
      localStorage.setItem(key, String(value));
      return;
    }
  } catch (_) {
    // Fallback for restricted WebViews / private mode
  }
  memoryStore.set(key, String(value));
}

function dispatch(name, detail) {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  }
}

export function xpForNextLevel(level) {
  const safeLevel = Math.max(1, Math.floor(Number(level) || 1));
  return 100 + (safeLevel - 1) * 75;
}

export function getReputationTier(reputation) {
  const rep = Math.max(0, Number(reputation) || 0);
  let current = REPUTATION_TIERS[0];
  for (const tier of REPUTATION_TIERS) {
    if (rep >= tier.minRep) current = tier;
  }
  return current;
}

function createDefaultState() {
  return {
    playerName: 'Citizen',
    level: 1,
    xp: 0,
    totalXp: 0,
    reputation: 0,
    totalEarned: 0,
    completedJobs: 0,
    completedMissions: 0,
    helpedCitizens: 0,
    jobMastery: {}
  };
}

function normalizeState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    playerName: typeof raw.playerName === 'string' && raw.playerName.trim()
      ? raw.playerName.trim().slice(0, 24)
      : base.playerName,
    level: Math.max(1, Math.floor(Number(raw.level) || 1)),
    xp: Math.max(0, Math.floor(Number(raw.xp) || 0)),
    totalXp: Math.max(0, Math.floor(Number(raw.totalXp) || 0)),
    reputation: Math.max(0, Math.floor(Number(raw.reputation) || 0)),
    totalEarned: Math.max(0, Math.floor(Number(raw.totalEarned) || 0)),
    completedJobs: Math.max(0, Math.floor(Number(raw.completedJobs) || 0)),
    completedMissions: Math.max(0, Math.floor(Number(raw.completedMissions) || 0)),
    helpedCitizens: Math.max(0, Math.floor(Number(raw.helpedCitizens) || 0)),
    jobMastery: raw.jobMastery && typeof raw.jobMastery === 'object' ? { ...raw.jobMastery } : {}
  };
}

export function readWorldMoney() {
  const raw = safeGetItem(WORLD_MONEY_KEY);
  const val = Number(raw);
  return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
}

function showLevelUpBanner(newLevel, bonusMoney) {
  if (typeof document === 'undefined' || !document.body) return;

  let banner = document.getElementById('ztl-levelup-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'ztl-levelup-banner';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    banner.style.cssText = [
      'position:fixed',
      'top:64px',
      'left:50%',
      'transform:translateX(-50%)',
      'z-index:45',
      'background:linear-gradient(135deg,#0f172a,#1e3a5f)',
      'color:#f8fafc',
      'border:1px solid #38bdf8',
      'border-radius:12px',
      'padding:10px 18px',
      'font:600 13px/1.35 system-ui,-apple-system,sans-serif',
      'text-align:center',
      'box-shadow:0 6px 20px rgba(0,0,0,0.45)',
      'pointer-events:none',
      'opacity:0',
      'transition:opacity 0.25s ease'
    ].join(';');
    document.body.appendChild(banner);
  }

  banner.textContent = bonusMoney > 0
    ? `LEVEL UP! Level ${newLevel} · +$${bonusMoney} bonus`
    : `LEVEL UP! You reached Level ${newLevel}`;
  banner.style.opacity = '1';

  clearTimeout(banner._hideTimer);
  banner._hideTimer = setTimeout(() => {
    banner.style.opacity = '0';
  }, 3200);
}

export function setupProgression({ enableNotifications = true } = {}) {
  let state = createDefaultState();
  const saved = safeGetItem(PROGRESSION_KEY);
  if (saved) {
    try {
      state = normalizeState(JSON.parse(saved));
    } catch (_) {
      state = createDefaultState();
    }
  }

  function save() {
    safeSetItem(PROGRESSION_KEY, JSON.stringify(state));
  }

  function emitSnapshot() {
    dispatch('ztl-progression-updated', getSnapshot());
  }

  function getSnapshot() {
    const tier = getReputationTier(state.reputation);
    const nextXp = xpForNextLevel(state.level);
    return {
      ...state,
      money: readWorldMoney(),
      xpForNextLevel: nextXp,
      xpPercent: Math.min(100, Math.round((state.xp / nextXp) * 100)),
      reputationTier: tier.label,
      reputationTierId: tier.id
    };
  }

  function awardMoney(amount, reason = 'reward') {
    const value = Math.max(0, Math.floor(Number(amount) || 0));
    if (value <= 0) return readWorldMoney();
    state.totalEarned += value;
    save();

    // Update existing world-life.js balance via its official event bus.
    // If world-life.js is not mounted yet (e.g. unit test), mirror into storage safely.
    const before = readWorldMoney();
    dispatch('ztl-earn-money', { amount: value, reason });
    const after = readWorldMoney();
    if (after === before) {
      safeSetItem(WORLD_MONEY_KEY, String(before + value));
    }

    const updatedMoney = readWorldMoney();
    dispatch('ztl-money-changed', { balance: updatedMoney, earned: value, totalEarned: state.totalEarned, reason });
    emitSnapshot();
    return updatedMoney;
  }

  function addXP(amount, reason = 'activity') {
    const gain = Math.max(0, Math.floor(Number(amount) || 0));
    if (gain <= 0) return { leveledUp: false, levelsGained: 0, level: state.level };

    state.xp += gain;
    state.totalXp += gain;
    let levelsGained = 0;
    let bonusMoney = 0;

    while (state.xp >= xpForNextLevel(state.level)) {
      state.xp -= xpForNextLevel(state.level);
      state.level += 1;
      levelsGained += 1;
      bonusMoney += 25 * state.level;
    }

    save();
    dispatch('ztl-xp-gained', { amount: gain, reason, level: state.level, xp: state.xp });

    if (levelsGained > 0) {
      if (bonusMoney > 0) {
        awardMoney(bonusMoney, `level-up-${state.level}`);
      }
      if (enableNotifications) {
        showLevelUpBanner(state.level, bonusMoney);
      }
      dispatch('ztl-level-up', { level: state.level, levelsGained, bonusMoney });
    }

    emitSnapshot();
    return { leveledUp: levelsGained > 0, levelsGained, level: state.level, bonusMoney };
  }

  function addReputation(amount, reason = 'activity') {
    const gain = Math.max(0, Math.floor(Number(amount) || 0));
    if (gain <= 0) return state.reputation;

    const prevTier = getReputationTier(state.reputation);
    state.reputation += gain;
    const nextTier = getReputationTier(state.reputation);
    save();

    dispatch('ztl-rep-changed', {
      amount: gain,
      reputation: state.reputation,
      tier: nextTier.label,
      tierId: nextTier.id,
      tierChanged: nextTier.id !== prevTier.id,
      reason
    });
    emitSnapshot();
    return state.reputation;
  }

  function recordJobCompleted({ id = 'job', pay = 0, xp = 20, rep = 4 } = {}) {
    state.completedJobs += 1;
    const count = (state.jobMastery[id] || 0) + 1;
    state.jobMastery[id] = count;
    save();

    if (pay > 0) awardMoney(pay, `job:${id}`);
    if (xp > 0) addXP(xp, `job:${id}`);
    if (rep > 0) addReputation(rep, `job:${id}`);
    emitSnapshot();
    return getSnapshot();
  }

  function recordMissionCompleted({ id = 'mission', money = 0, xp = 0, rep = 0 } = {}) {
    state.completedMissions += 1;
    save();
    if (money > 0) awardMoney(money, `mission:${id}`);
    if (xp > 0) addXP(xp, `mission:${id}`);
    if (rep > 0) addReputation(rep, `mission:${id}`);
    emitSnapshot();
    return getSnapshot();
  }

  function recordCitizenHelped({ tip = 5, xp = 12, rep = 5 } = {}) {
    state.helpedCitizens += 1;
    save();
    if (tip > 0) awardMoney(tip, 'npc-help');
    if (xp > 0) addXP(xp, 'npc-help');
    if (rep > 0) addReputation(rep, 'npc-help');
    emitSnapshot();
    return getSnapshot();
  }

  function setPlayerName(name) {
    const cleaned = String(name || '').trim().slice(0, 24);
    if (!cleaned) return state.playerName;
    state.playerName = cleaned;
    save();
    emitSnapshot();
    return state.playerName;
  }

  function getJobRank(jobId) {
    const completions = state.jobMastery[jobId] || 0;
    // Rank 1..5 based on completions: 0, 2, 5, 9, 14
    if (completions >= 14) return 5;
    if (completions >= 9) return 4;
    if (completions >= 5) return 3;
    if (completions >= 2) return 2;
    return 1;
  }

  function reset() {
    state = createDefaultState();
    save();
    safeSetItem(WORLD_MONEY_KEY, '0');
    emitSnapshot();
    return getSnapshot();
  }

  // Listen to external reward events (e.g., world-life.js / mig-monument.js)
  const onEarnMoney = (e) => {
    const reason = e?.detail?.reason || '';
    // Avoid double-counting our own dispatched events
    if (
      reason.startsWith('job:') ||
      reason.startsWith('mission:') ||
      reason.startsWith('level-up-') ||
      reason === 'npc-help'
    ) {
      return;
    }
    const amt = Math.max(0, Math.floor(Number(e?.detail?.amount) || 0));
    if (amt > 0) {
      state.totalEarned += amt;
      save();
      dispatch('ztl-money-changed', {
        balance: readWorldMoney(),
        earned: amt,
        totalEarned: state.totalEarned,
        reason: reason || 'external'
      });
      emitSnapshot();
    }
  };

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('ztl-earn-money', onEarnMoney);
  }

  function destroy() {
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('ztl-earn-money', onEarnMoney);
    }
  }

  return {
    getState: getSnapshot,
    getSnapshot,
    awardMoney,
    addXP,
    addReputation,
    recordJobCompleted,
    recordMissionCompleted,
    recordCitizenHelped,
    setPlayerName,
    getJobRank,
    reset,
    destroy
  };
}