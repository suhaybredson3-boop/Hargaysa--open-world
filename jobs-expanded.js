/**
 * ZERO TO LEGEND — Expanded Civilian Jobs (jobs-expanded.js)
 *
 * Adds 10 new civilian jobs alongside the 11 existing jobs in world-life.js
 * (21 total jobs without modifying world-life.js or main.js).
 *
 * Features:
 * - Restaurant worker, Shop assistant, Taxi driver, Hotel receptionist,
 *   Mechanic, Construction worker, Airport worker, Farmer,
 *   Delivery business owner (optional self-directed dispatch, NO forced courier loop),
 *   Office worker
 * - Balanced pay, XP, Reputation, duration, and Level requirements
 * - Mastery rank bonus (+10% pay per rank, ranks 1..5)
 * - Dispatches 'ztl-waypoint', 'ztl-earn-money', and 'ztl-job-completed'
 * - Mobile-friendly job board button positioned cleanly away from existing HUD
 */

export const EXPANDED_JOBS = [
  {
    id: 'restaurant_worker',
    district: 'Downtown',
    name: 'Legend City Bistro',
    role: 'Restaurant worker',
    task: 'Prepare orders and serve lunch tables.',
    pay: 18,
    xp: 26,
    rep: 5,
    duration: 45000,
    minLevel: 1
  },
  {
    id: 'shop_assistant',
    district: 'Green Valley',
    name: 'Corner Retail Shop',
    role: 'Shop assistant',
    task: 'Restock shelves, label items, and help shoppers.',
    pay: 16,
    xp: 22,
    rep: 4,
    duration: 40000,
    minLevel: 1
  },
  {
    id: 'farmer',
    district: 'Green Valley',
    name: 'Valley Fresh Farm',
    role: 'Farmer',
    task: 'Water crops and crate fresh produce for market.',
    pay: 20,
    xp: 28,
    rep: 6,
    duration: 50000,
    minLevel: 1
  },
  {
    id: 'hotel_receptionist',
    district: 'Business District',
    name: 'Grand Hotel Desk',
    role: 'Hotel receptionist',
    task: 'Check in guests and organize room schedules.',
    pay: 24,
    xp: 34,
    rep: 7,
    duration: 55000,
    minLevel: 2
  },
  {
    id: 'taxi_driver',
    district: 'Downtown',
    name: 'City Taxi Stand',
    role: 'Taxi driver',
    task: 'Inspect the cab and coordinate local passenger rides.',
    pay: 28,
    xp: 38,
    rep: 8,
    duration: 60000,
    minLevel: 2
  },
  {
    id: 'office_worker',
    district: 'Old Town',
    name: 'Legend Business Center',
    role: 'Office worker',
    task: 'Process invoices and update city records.',
    pay: 26,
    xp: 36,
    rep: 7,
    duration: 55000,
    minLevel: 2
  },
  {
    id: 'construction_worker',
    district: 'Eastside',
    name: 'New Heights Site',
    role: 'Construction worker',
    task: 'Sort lumber, check safety gear, and prep foundation.',
    pay: 32,
    xp: 44,
    rep: 9,
    duration: 65000,
    minLevel: 3
  },
  {
    id: 'mechanic',
    district: 'Motor District',
    name: 'Rapid Auto Garage',
    role: 'Mechanic',
    task: 'Diagnose engine issues, change oil, and tune brakes.',
    pay: 35,
    xp: 48,
    rep: 10,
    duration: 65000,
    minLevel: 3
  },
  {
    id: 'airport_worker',
    district: 'Airport District',
    name: 'Skyline Cargo Terminal',
    role: 'Airport worker',
    task: 'Tag baggage, inspect manifests, and guide ground crew.',
    pay: 40,
    xp: 55,
    rep: 12,
    duration: 70000,
    minLevel: 4
  },
  {
    id: 'delivery_business_owner',
    district: 'Harbor District',
    name: 'Legend Logistics Hub',
    role: 'Delivery business owner',
    task: 'Choose optional dispatch contracts and manage fleet orders.',
    pay: 52,
    xp: 70,
    rep: 16,
    duration: 75000,
    minLevel: 5
  }
];

function overlapsBuildings(x, z, buildings, margin = 7) {
  if (!Array.isArray(buildings)) return false;
  for (let i = 0; i < buildings.length; i += 1) {
    const b = buildings[i];
    if (
      Math.abs(x - b.x) < b.w / 2 + margin &&
      Math.abs(z - b.z) < b.d / 2 + margin
    ) {
      return true;
    }
  }
  return false;
}

function findJobPositions(count, buildings) {
  const spots = [];
  for (let n = 0; n < 484 && spots.length < count; n += 1) {
    const x = -220 + (n % 22) * 20;
    const z = -220 + Math.floor(n / 22) * 20;
    // Skip main road lanes (every 60 units)
    if (Math.abs(x % 60) < 12 || Math.abs(z % 60) < 12) continue;
    if (overlapsBuildings(x, z, buildings, 7)) continue;
    if (spots.some((s) => Math.hypot(s.x - x, s.z - z) < 22)) continue;
    spots.push({ x, z });
  }
  // Fallback grid positions if scene is unusually dense
  while (spots.length < count) {
    const i = spots.length;
    spots.push({ x: -160 + (i % 5) * 40, z: 140 + Math.floor(i / 5) * 28 });
  }
  return spots;
}

export function calculateJobPay(basePay, rank = 1) {
  const safeRank = Math.max(1, Math.min(5, Math.floor(Number(rank) || 1)));
  return Math.round(basePay * (1 + (safeRank - 1) * 0.1));
}

export function setupExpandedJobs({
  THREE = null,
  scene = null,
  player = null,
  buildings = [],
  isDriving = () => false,
  progression = null
} = {}) {
  const positions = findJobPositions(EXPANDED_JOBS.length, buildings);
  const jobs = EXPANDED_JOBS.map((job, idx) => ({
    ...job,
    x: positions[idx].x,
    z: positions[idx].z
  }));

  const canRender = Boolean(THREE && scene && typeof THREE.Group === 'function');
  const root = canRender ? new THREE.Group() : null;
  const ringGeo = canRender ? new THREE.RingGeometry(1.5, 2.05, 20) : null;
  const ringMat = canRender
    ? new THREE.MeshBasicMaterial({ color: 0x14b8a6, side: THREE.DoubleSide })
    : null;
  const signGeo = canRender ? new THREE.BoxGeometry(2.6, 1.4, 0.25) : null;
  const signMat = canRender ? new THREE.MeshBasicMaterial({ color: 0x0f766e }) : null;

  if (root) {
    root.name = 'ztl-expanded-jobs';
    for (const j of jobs) {
      const marker = new THREE.Mesh(ringGeo, ringMat);
      marker.rotation.x = -Math.PI / 2;
      marker.position.set(j.x, 0.2, j.z + 4.5);
      root.add(marker);

      const post = new THREE.Mesh(signGeo, signMat);
      post.position.set(j.x, 1.6, j.z);
      root.add(post);

      // Register compact obstacle for collision & minimap
      if (Array.isArray(buildings)) {
        buildings.push({ x: j.x, z: j.z, w: 2.6, d: 0.6, h: 2.3 });
      }
    }
    scene.add(root);
  }

  let activeJob = null;
  let startedAt = 0;
  let checkTimer = 0;
  let boardOpen = false;

  // Compact UI controls (top-left below existing brand HUD, zero overlap with right-side buttons)
  let boardBtn = null;
  let boardPanel = null;
  let workPanel = null;

  function getPlayerLevel() {
    if (progression && typeof progression.getState === 'function') {
      return progression.getState().level;
    }
    return 1;
  }

  function startJob(jobId) {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return { ok: false, reason: 'not_found' };
    const level = getPlayerLevel();
    if (level < job.minLevel) {
      return { ok: false, reason: 'level_locked', requiredLevel: job.minLevel };
    }
    activeJob = job;
    startedAt = Date.now();
    renderWorkPanel();
    return { ok: true, job };
  }

  function completeJob(jobId) {
    const job = jobs.find((j) => j.id === jobId) || activeJob;
    if (!job) return null;

    const rank = progression && typeof progression.getJobRank === 'function'
      ? progression.getJobRank(job.id)
      : 1;
    const payout = calculateJobPay(job.pay, rank);

    if (progression && typeof progression.recordJobCompleted === 'function') {
      progression.recordJobCompleted({
        id: job.id,
        pay: payout,
        xp: job.xp,
        rep: job.rep
      });
    } else if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('ztl-earn-money', { detail: { amount: payout, reason: `job:${job.id}` } }));
    }

    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('ztl-job-completed', {
        detail: {
          id: job.id,
          role: job.role,
          district: job.district,
          pay: payout,
          xp: job.xp,
          rep: job.rep,
          rank
        }
      }));
    }

    activeJob = null;
    startedAt = 0;

    if (workPanel) {
      workPanel.innerHTML = `<strong>${job.role} complete!</strong><br>+$${payout} · +${job.xp} XP · +${job.rep} Rep`;
      workPanel.style.display = 'block';
      clearTimeout(workPanel._hideTimer);
      workPanel._hideTimer = setTimeout(() => {
        if (!activeJob) workPanel.style.display = 'none';
      }, 2800);
    }

    return { id: job.id, role: job.role, pay: payout, xp: job.xp, rep: job.rep, rank };
  }

  function setWaypoint(job) {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('ztl-waypoint', {
        detail: { x: job.x, z: job.z + 4.5, label: `${job.district} · ${job.role}` }
      }));
    }
  }

  function renderWorkPanel() {
    if (!workPanel || !activeJob) return;
    const elapsed = Date.now() - startedAt;
    const remaining = Math.max(0, Math.ceil((activeJob.duration - elapsed) / 1000));
    workPanel.innerHTML = `<strong>${activeJob.role}</strong> — ${activeJob.task}<br>Time left: ${remaining}s`;
    workPanel.style.display = 'block';
  }

  function renderBoard() {
    if (!boardPanel) return;
    const level = getPlayerLevel();
    const rows = jobs.map((j) => {
      const unlocked = level >= j.minLevel;
      const rank = progression && typeof progression.getJobRank === 'function' ? progression.getJobRank(j.id) : 1;
      const pay = calculateJobPay(j.pay, rank);
      return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid rgba(148,163,184,0.2)">
        <div style="text-align:left">
          <div style="font-weight:600;color:${unlocked ? '#f8fafc' : '#94a3b8'}">${j.role} <span style="font-weight:400;font-size:11px;color:#5eead4">R${rank}</span></div>
          <div style="font-size:11px;color:#cbd5e1">${j.district} · $${pay} · +${j.xp} XP · +${j.rep} Rep${unlocked ? '' : ` · Lvl ${j.minLevel}`}</div>
        </div>
        <button data-job-wp="${j.id}" style="padding:5px 9px;border-radius:7px;border:1px solid #14b8a6;background:#0f766e;color:#fff;font-size:11px">Go</button>
      </div>`;
    }).join('');

    boardPanel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <strong style="font-size:13px">Career Jobs (+10 New)</strong>
        <button id="ztl-jobs-close" style="padding:3px 8px;border-radius:6px;border:0;background:#334155;color:#fff;font-size:11px">Close</button>
      </div>
      <div style="max-height:52vh;overflow-y:auto">${rows}</div>
    `;

    boardPanel.querySelector('#ztl-jobs-close')?.addEventListener('click', () => {
      boardOpen = false;
      boardPanel.style.display = 'none';
    });

    boardPanel.querySelectorAll('[data-job-wp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const job = jobs.find((j) => j.id === btn.getAttribute('data-job-wp'));
        if (job) {
          setWaypoint(job);
          boardOpen = false;
          boardPanel.style.display = 'none';
        }
      });
    });
  }

  if (typeof document !== 'undefined' && document.body) {
    boardBtn = document.createElement('button');
    boardBtn.id = 'ztl-jobs-btn';
    boardBtn.type = 'button';
    boardBtn.textContent = 'Jobs';
    boardBtn.style.cssText = [
      'position:fixed',
      'left:94px',
      'top:8px',
      'z-index:20',
      'padding:7px 12px',
      'border-radius:999px',
      'border:1px solid #14b8a6',
      'background:rgba(15,23,42,0.9)',
      'color:#f8fafc',
      'font:600 12px/1 system-ui,-apple-system,sans-serif'
    ].join(';');
    boardBtn.addEventListener('click', () => {
      boardOpen = !boardOpen;
      if (boardOpen) renderBoard();
      boardPanel.style.display = boardOpen ? 'block' : 'none';
    });
    document.body.appendChild(boardBtn);

    boardPanel = document.createElement('div');
    boardPanel.id = 'ztl-jobs-panel';
    boardPanel.style.cssText = [
      'position:fixed',
      'top:48px',
      'left:10px',
      'right:10px',
      'max-width:360px',
      'z-index:36',
      'display:none',
      'padding:12px',
      'border-radius:12px',
      'border:1px solid #14b8a6',
      'background:rgba(15,23,42,0.96)',
      'color:#f8fafc',
      'font:500 12px/1.35 system-ui,-apple-system,sans-serif',
      'box-shadow:0 8px 24px rgba(0,0,0,0.45)'
    ].join(';');
    document.body.appendChild(boardPanel);

    workPanel = document.createElement('div');
    workPanel.id = 'ztl-jobs-work';
    workPanel.style.cssText = [
      'position:fixed',
      'left:50%',
      'bottom:28%',
      'transform:translateX(-50%)',
      'max-width:86vw',
      'z-index:33',
      'display:none',
      'padding:10px 14px',
      'border-radius:10px',
      'border:1px solid #14b8a6',
      'background:rgba(15,23,42,0.95)',
      'color:#f8fafc',
      'font:500 12px/1.4 system-ui,-apple-system,sans-serif',
      'text-align:center'
    ].join(';');
    document.body.appendChild(workPanel);
  }

  function update(dtRaw = 0.016) {
    const dt = Math.min(Math.max(Number(dtRaw) || 0, 0), 0.1);
    checkTimer += dt;
    if (checkTimer < 0.4) return;
    checkTimer = 0;

    if (activeJob) {
      if (Date.now() - startedAt >= activeJob.duration) {
        completeJob(activeJob.id);
      } else {
        renderWorkPanel();
      }
      return;
    }

    if (!player || !player.position || isDriving()) return;
    for (let i = 0; i < jobs.length; i += 1) {
      const j = jobs[i];
      const d = Math.hypot(player.position.x - j.x, player.position.z - (j.z + 4.5));
      if (d < 2.2) {
        const res = startJob(j.id);
        if (!res.ok && res.reason === 'level_locked' && workPanel) {
          workPanel.textContent = `${j.role} unlocks at Level ${res.requiredLevel}.`;
          workPanel.style.display = 'block';
        }
        break;
      }
    }
  }

  function getJobs() {
    return jobs.map((j) => ({ ...j }));
  }

  function destroy() {
    if (boardBtn && boardBtn.parentNode) boardBtn.parentNode.removeChild(boardBtn);
    if (boardPanel && boardPanel.parentNode) boardPanel.parentNode.removeChild(boardPanel);
    if (workPanel && workPanel.parentNode) workPanel.parentNode.removeChild(workPanel);
    if (root && scene) {
      ringGeo?.dispose?.();
      ringMat?.dispose?.();
      signGeo?.dispose?.();
      signMat?.dispose?.();
      scene.remove(root);
    }
  }

  return {
    root,
    update,
    getJobs,
    startJob,
    completeJob,
    setWaypoint,
    destroy
  };
}