/**
 * ZERO TO LEGEND — Player Profile Module (player-profile.js)
 *
 * Displays a compact mobile-friendly player profile card showing:
 * - Player name (editable, saved in progression localStorage)
 * - Level
 * - XP (with visual progress bar)
 * - Money
 * - Reputation (score + rank tier)
 * - Completed jobs
 * - Completed missions
 *
 * Positioned at top-left ('Profile') so it never collides with existing
 * right-side HUD buttons (money, Meelaha Magaalada, waypoint label).
 */

export function setupPlayerProfile({ progression = null, missions = null } = {}) {
  let open = false;
  let btn = null;
  let modal = null;

  function getProfileData() {
    const snap = progression && typeof progression.getState === 'function'
      ? progression.getState()
      : {
          playerName: 'Citizen',
          level: 1,
          xp: 0,
          xpForNextLevel: 100,
          xpPercent: 0,
          money: 0,
          reputation: 0,
          reputationTier: 'Newcomer',
          completedJobs: 0,
          completedMissions: 0
        };

    const missionTotal = missions && typeof missions.getMissions === 'function'
      ? missions.getMissions().length
      : 7;
    const missionDone = missions && typeof missions.getCompletedCount === 'function'
      ? missions.getCompletedCount()
      : snap.completedMissions;

    return {
      name: snap.playerName,
      level: snap.level,
      xp: snap.xp,
      xpForNextLevel: snap.xpForNextLevel,
      xpPercent: snap.xpPercent,
      money: snap.money,
      reputation: snap.reputation,
      reputationTier: snap.reputationTier,
      completedJobs: snap.completedJobs,
      completedMissions: missionDone,
      totalMissions: missionTotal
    };
  }

  function render() {
    if (!modal) return;
    const p = getProfileData();
    modal.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <strong style="font-size:14px;color:#38bdf8">Player Profile</strong>
        <button id="ztl-profile-close" type="button" style="padding:3px 9px;border-radius:6px;border:0;background:#334155;color:#fff;font-size:11px">Close</button>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:10px">
        <input id="ztl-profile-name-input" type="text" maxlength="24" value="${escapeHtml(p.name)}" aria-label="Player name" style="flex:1;padding:6px 8px;border-radius:7px;border:1px solid #475569;background:#0f172a;color:#f8fafc;font-size:12px" />
        <button id="ztl-profile-name-save" type="button" style="padding:6px 10px;border-radius:7px;border:0;background:#0284c7;color:#fff;font-size:11px;font-weight:600">Save</button>
      </div>
      <div style="margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px">
          <span><strong>Level ${p.level}</strong></span>
          <span style="color:#94a3b8">${p.xp} / ${p.xpForNextLevel} XP</span>
        </div>
        <div style="height:7px;border-radius:99px;background:#1e293b;overflow:hidden">
          <div style="height:100%;width:${p.xpPercent}%;background:linear-gradient(90deg,#38bdf8,#22c55e)"></div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px">
        <div style="padding:8px;border-radius:8px;background:#1e293b">
          <div style="font-size:10px;color:#94a3b8">Money</div>
          <div style="font-size:14px;font-weight:700;color:#4ade80">$${p.money}</div>
        </div>
        <div style="padding:8px;border-radius:8px;background:#1e293b">
          <div style="font-size:10px;color:#94a3b8">Reputation</div>
          <div style="font-size:14px;font-weight:700;color:#fbbf24">${p.reputation} <span style="font-size:10px;font-weight:500;color:#fde68a">${escapeHtml(p.reputationTier)}</span></div>
        </div>
        <div style="padding:8px;border-radius:8px;background:#1e293b">
          <div style="font-size:10px;color:#94a3b8">Completed Jobs</div>
          <div style="font-size:14px;font-weight:700;color:#e2e8f0">${p.completedJobs}</div>
        </div>
        <div style="padding:8px;border-radius:8px;background:#1e293b">
          <div style="font-size:10px;color:#94a3b8">Completed Missions</div>
          <div style="font-size:14px;font-weight:700;color:#e2e8f0">${p.completedMissions} / ${p.totalMissions}</div>
        </div>
      </div>
    `;

    modal.querySelector('#ztl-profile-close')?.addEventListener('click', () => {
      open = false;
      modal.style.display = 'none';
    });

    modal.querySelector('#ztl-profile-name-save')?.addEventListener('click', () => {
      const input = modal.querySelector('#ztl-profile-name-input');
      if (input && progression && typeof progression.setPlayerName === 'function') {
        progression.setPlayerName(input.value);
        render();
      }
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  if (typeof document !== 'undefined' && document.body) {
    btn = document.createElement('button');
    btn.id = 'ztl-profile-btn';
    btn.type = 'button';
    btn.textContent = 'Profile';
    btn.style.cssText = [
      'position:fixed',
      'left:10px',
      'top:8px',
      'z-index:20',
      'padding:7px 12px',
      'border-radius:999px',
      'border:1px solid #38bdf8',
      'background:rgba(15,23,42,0.9)',
      'color:#f8fafc',
      'font:600 12px/1 system-ui,-apple-system,sans-serif'
    ].join(';');
    btn.addEventListener('click', () => {
      open = !open;
      if (open) render();
      modal.style.display = open ? 'block' : 'none';
    });
    document.body.appendChild(btn);

    modal = document.createElement('div');
    modal.id = 'ztl-profile-modal';
    modal.style.cssText = [
      'position:fixed',
      'top:48px',
      'left:10px',
      'right:10px',
      'max-width:340px',
      'z-index:38',
      'display:none',
      'padding:14px',
      'border-radius:12px',
      'border:1px solid #38bdf8',
      'background:rgba(15,23,42,0.97)',
      'color:#f8fafc',
      'font:500 12px/1.35 system-ui,-apple-system,sans-serif',
      'box-shadow:0 10px 28px rgba(0,0,0,0.5)'
    ].join(';');
    document.body.appendChild(modal);
  }

  const onRefresh = () => {
    if (open) render();
  };

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('ztl-progression-updated', onRefresh);
    window.addEventListener('ztl-mission-completed', onRefresh);
  }

  function destroy() {
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('ztl-progression-updated', onRefresh);
      window.removeEventListener('ztl-mission-completed', onRefresh);
    }
    if (btn && btn.parentNode) btn.parentNode.removeChild(btn);
    if (modal && modal.parentNode) modal.parentNode.removeChild(modal);
  }

  return {
    getProfileData,
    open: () => {
      open = true;
      render();
      if (modal) modal.style.display = 'block';
    },
    close: () => {
      open = false;
      if (modal) modal.style.display = 'none';
    },
    render,
    destroy
  };
}