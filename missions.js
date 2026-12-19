/**
 * ZERO TO LEGEND — Realistic Missions System (missions.js)
 *
 * Tracks 7 milestone missions from ZERO TO LEGEND:
 * 1. First job
 * 2. Earn your first money
 * 3. Save money ($150 balance)
 * 4. Buy your first vehicle
 * 5. Build your first property (syncs with existing 'ztl-construction')
 * 6. Help a citizen (help 3 civilian NPCs)
 * 7. Reach a higher reputation level (Reliable Worker — 50 rep)
 *
 * Persists progress under localStorage key 'ztl-missions'.
 * Uses lightweight mobile HUD button positioned cleanly away from existing controls.
 */

import { readWorldMoney } from './progression.js';

export const MISSIONS_KEY = 'ztl-missions';
export const CONSTRUCTION_KEY = 'ztl-construction';
export const VEHICLES_KEY = 'ztl-vehicles';

export const MISSION_DEFS = [
  {
    id: 'first_job',
    title: 'First Job',
    description: 'Complete any job in LEGEND CITY.',
    objective: 'Complete 1 job',
    target: 1,
    rewards: { money: 20, xp: 40, rep: 8 }
  },
  {
    id: 'earn_first_money',
    title: 'Earn Your First Money',
    description: 'Start building income from honest work.',
    objective: 'Earn $15 total',
    target: 15,
    rewards: { money: 15, xp: 30, rep: 6 }
  },
  {
    id: 'save_money',
    title: 'Save Money',
    description: 'Build a small financial cushion for your future.',
    objective: 'Hold a $150 balance',
    target: 150,
    rewards: { money: 40, xp: 60, rep: 12 }
  },
  {
    id: 'buy_first_vehicle',
    title: 'Buy Your First Vehicle',
    description: 'Invest in your own reliable ride to reach jobs faster.',
    objective: 'Purchase 1 vehicle',
    target: 1,
    rewards: { money: 50, xp: 75, rep: 15 }
  },
  {
    id: 'build_first_property',
    title: 'Build Your First Property',
    description: 'Break ground on your own place in the city.',
    objective: 'Start or finish 1 property build',
    target: 1,
    rewards: { money: 80, xp: 100, rep: 20 }
  },
  {
    id: 'help_a_citizen',
    title: 'Help a Citizen',
    description: 'Stop and assist neighbors walking around LEGEND CITY.',
    objective: 'Help 3 civilian NPCs',
    target: 3,
    rewards: { money: 25, xp: 45, rep: 14 }
  },
  {
    id: 'higher_reputation',
    title: 'Reach a Higher Reputation',
    description: 'Become a Reliable Worker known across districts.',
    objective: 'Reach 50 Reputation',
    target: 50,
    rewards: { money: 60, xp: 90, rep: 10 }
  }
];

const memoryStore = new Map();

function safeGet(key) {
  try {
    if (typeof localStorage !== 'undefined' && localStorage) {
      return localStorage.getItem(key);
    }
  } catch (_) {
    // Restricted storage fallback
  }
  return memoryStore.has(key) ? memoryStore.get(key) : null;
}

function safeSet(key, value) {
  try {
    if (typeof localStorage !== 'undefined' && localStorage) {
      localStorage.setItem(key, String(value));
      return;
    }
  } catch (_) {
    // Restricted storage fallback
  }
  memoryStore.set(key, String(value));
}

function hasConstructionProgress() {
  const raw = safeGet(CONSTRUCTION_KEY);
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return false;
    return Boolean(
      data.built ||
      data.completed ||
      (Array.isArray(data.properties) && data.properties.length > 0) ||
      (Number(data.stage) > 0) ||
      (Number(data.progress) > 0)
    );
  } catch (_) {
    return false;
  }
}

function hasOwnedVehicle() {
  const raw = safeGet(VEHICLES_KEY);
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data)) return data.length > 0;
    if (data && Array.isArray(data.owned)) return data.owned.length > 0;
    return Boolean(data && data.purchased);
  } catch (_) {
    return false;
  }
}

function createInitialMap() {
  const map = {};
  for (const def of MISSION_DEFS) {
    map[def.id] = { progress: 0, completed: false, claimed: false };
  }
  return map;
}

export function setupMissions({ progression = null } = {}) {
  let state = createInitialMap();
  const saved = safeGet(MISSIONS_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        for (const def of MISSION_DEFS) {
          if (parsed[def.id] && typeof parsed[def.id] === 'object') {
            state[def.id] = {
              progress: Math.max(0, Math.floor(Number(parsed[def.id].progress) || 0)),
              completed: Boolean(parsed[def.id].completed),
              claimed: Boolean(parsed[def.id].claimed)
            };
          }
        }
      }
    } catch (_) {
      state = createInitialMap();
    }
  }

  let panelOpen = false;
  let btn = null;
  let panel = null;

  function save() {
    safeSet(MISSIONS_KEY, JSON.stringify(state));
  }

  function showToast(text) {
    if (typeof document === 'undefined' || !document.body) return;
    let el = document.getElementById('ztl-mission-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ztl-mission-toast';
      el.style.cssText = [
        'position:fixed',
        'top:106px',
        'left:50%',
        'transform:translateX(-50%)',
        'z-index:44',
        'max-width:86vw',
        'padding:9px 14px',
        'border-radius:10px',
        'border:1px solid #f59e0b',
        'background:rgba(15,23,42,0.95)',
        'color:#fef3c7',
        'font:600 12px/1.35 system-ui,-apple-system,sans-serif',
        'text-align:center',
        'pointer-events:none',
        'display:none'
      ].join(';');
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.style.display = 'block';
    clearTimeout(el._timer);
    el._timer = setTimeout(() => {
      el.style.display = 'none';
    }, 3000);
  }

  function setProgress(missionId, nextValue, isAbsolute = false) {
    const def = MISSION_DEFS.find((m) => m.id === missionId);
    if (!def || !state[missionId]) return false;
    const entry = state[missionId];
    if (entry.claimed) return false;

    const updated = isAbsolute
      ? Math.max(entry.progress, Math.floor(Number(nextValue) || 0))
      : entry.progress + Math.max(0, Math.floor(Number(nextValue) || 0));

    entry.progress = Math.min(def.target, updated);
    const justCompleted = !entry.completed && entry.progress >= def.target;
    if (justCompleted) {
      entry.completed = true;
      claimReward(missionId);
      return true;
    }
    save();
    if (panelOpen) renderPanel();
    return false;
  }

  function claimReward(missionId) {
    const def = MISSION_DEFS.find((m) => m.id === missionId);
    const entry = state[missionId];
    if (!def || !entry || !entry.completed || entry.claimed) return false;

    entry.claimed = true;
    save();

    if (progression && typeof progression.recordMissionCompleted === 'function') {
      progression.recordMissionCompleted({
        id: def.id,
        money: def.rewards.money,
        xp: def.rewards.xp,
        rep: def.rewards.rep
      });
    } else if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('ztl-earn-money', {
        detail: { amount: def.rewards.money, reason: `mission:${def.id}` }
      }));
    }

    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('ztl-mission-completed', {
        detail: { id: def.id, title: def.title, rewards: def.rewards }
      }));
    }

    showToast(`Mission Complete: ${def.title} (+$${def.rewards.money}, +${def.rewards.xp} XP, +${def.rewards.rep} Rep)`);
    if (panelOpen) renderPanel();
    return true;
  }

  function syncFromStorageAndState() {
    const snap = progression && typeof progression.getState === 'function'
      ? progression.getState()
      : null;

    if (snap) {
      setProgress('first_job', snap.completedJobs, true);
      setProgress('earn_first_money', snap.totalEarned, true);
      setProgress('help_a_citizen', snap.helpedCitizens, true);
      setProgress('higher_reputation', snap.reputation, true);
    }

    const balance = readWorldMoney();
    setProgress('save_money', balance, true);

    if (hasConstructionProgress()) {
      setProgress('build_first_property', 1, true);
    }
    if (hasOwnedVehicle()) {
      setProgress('buy_first_vehicle', 1, true);
    }
  }

  function getMissions() {
    return MISSION_DEFS.map((def) => {
      const entry = state[def.id] || { progress: 0, completed: false, claimed: false };
      return {
        ...def,
        progress: entry.progress,
        completed: entry.completed,
        claimed: entry.claimed
      };
    });
  }

  function getCompletedCount() {
    return MISSION_DEFS.reduce((acc, def) => acc + (state[def.id]?.completed ? 1 : 0), 0);
  }

  function renderPanel() {
    if (!panel) return;
    const list = getMissions();
    const rows = list.map((m) => {
      const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
      const badge = m.completed
        ? '<span style="color:#4ade80;font-weight:700">DONE</span>'
        : `<span style="color:#fde68a">${m.progress}/${m.target}</span>`;
      return `<div style="padding:7px 0;border-bottom:1px solid rgba(148,163,184,0.2)">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong style="font-size:12px;color:${m.completed ? '#bbf7d0' : '#f8fafc'}">${m.title}</strong>
          ${badge}
        </div>
        <div style="font-size:11px;color:#cbd5e1;margin:2px 0">${m.objective} · Reward: $${m.rewards.money}, +${m.rewards.xp} XP, +${m.rewards.rep} Rep</div>
        <div style="height:5px;border-radius:99px;background:#1e293b;overflow:hidden">
          <div style="height:100%;width:${pct}%;background:${m.completed ? '#22c55e' : '#f59e0b'}"></div>
        </div>
      </div>`;
    }).join('');

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <strong style="font-size:13px">Missions (${getCompletedCount()}/${MISSION_DEFS.length})</strong>
        <button id="ztl-missions-close" style="padding:3px 8px;border-radius:6px;border:0;background:#334155;color:#fff;font-size:11px">Close</button>
      </div>
      <div style="max-height:54vh;overflow-y:auto">${rows}</div>
    `;
    panel.querySelector('#ztl-missions-close')?.addEventListener('click', () => {
      panelOpen = false;
      panel.style.display = 'none';
    });
  }

  if (typeof document !== 'undefined' && document.body) {
    btn = document.createElement('button');
    btn.id = 'ztl-missions-btn';
    btn.type = 'button';
    btn.textContent = 'Missions';
    btn.style.cssText = [
      'position:fixed',
      'left:156px',
      'top:8px',
      'z-index:20',
      'padding:7px 12px',
      'border-radius:999px',
      'border:1px solid #f59e0b',
      'background:rgba(15,23,42,0.9)',
      'color:#f8fafc',
      'font:600 12px/1 system-ui,-apple-system,sans-serif'
    ].join(';');
    btn.addEventListener('click', () => {
      syncFromStorageAndState();
      panelOpen = !panelOpen;
      if (panelOpen) renderPanel();
      panel.style.display = panelOpen ? 'block' : 'none';
    });
    document.body.appendChild(btn);

    panel = document.createElement('div');
    panel.id = 'ztl-missions-panel';
    panel.style.cssText = [
      'position:fixed',
      'top:48px',
      'left:10px',
      'right:10px',
      'max-width:360px',
      'z-index:36',
      'display:none',
      'padding:12px',
      'border-radius:12px',
      'border:1px solid #f59e0b',
      'background:rgba(15,23,42,0.96)',
      'color:#f8fafc',
      'font:500 12px/1.35 system-ui,-apple-system,sans-serif',
      'box-shadow:0 8px 24px rgba(0,0,0,0.45)'
    ].join(';');
    document.body.appendChild(panel);
  }

  // Event listeners for real-time objective tracking
  const onJobCompleted = () => {
    setProgress('first_job', 1, false);
  };
  const onMoneyChanged = (e) => {
    const balance = Number(e?.detail?.balance);
    const totalEarned = Number(e?.detail?.totalEarned);
    if (Number.isFinite(totalEarned)) setProgress('earn_first_money', totalEarned, true);
    if (Number.isFinite(balance)) setProgress('save_money', balance, true);
  };
  const onNpcHelped = () => {
    setProgress('help_a_citizen', 1, false);
  };
  const onRepChanged = (e) => {
    const rep = Number(e?.detail?.reputation);
    if (Number.isFinite(rep)) setProgress('higher_reputation', rep, true);
  };
  const onVehicleBought = () => {
    setProgress('buy_first_vehicle', 1, true);
  };
  const onPropertyBuilt = () => {
    setProgress('build_first_property', 1, true);
  };

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('ztl-job-completed', onJobCompleted);
    window.addEventListener('ztl-money-changed', onMoneyChanged);
    window.addEventListener('ztl-npc-helped', onNpcHelped);
    window.addEventListener('ztl-rep-changed', onRepChanged);
    window.addEventListener('ztl-vehicle-bought', onVehicleBought);
    window.addEventListener('ztl-property-built', onPropertyBuilt);
  }

  syncFromStorageAndState();

  function destroy() {
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('ztl-job-completed', onJobCompleted);
      window.removeEventListener('ztl-money-changed', onMoneyChanged);
      window.removeEventListener('ztl-npc-helped', onNpcHelped);
      window.removeEventListener('ztl-rep-changed', onRepChanged);
      window.removeEventListener('ztl-vehicle-bought', onVehicleBought);
      window.removeEventListener('ztl-property-built', onPropertyBuilt);
    }
    if (btn && btn.parentNode) btn.parentNode.removeChild(btn);
    if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
  }

  return {
    getMissions,
    getCompletedCount,
    setProgress,
    claimReward,
    sync: syncFromStorageAndState,
    destroy
  };
}