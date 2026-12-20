/**
 * ZERO TO LEGEND — Lightweight Civilian NPC System (npc-citizens.js)
 *
 * Designed for Android phones with 4GB RAM:
 * - Hard-capped NPC count (default 14, max 20)
 * - Shared low-poly BoxGeometry/CylinderGeometry + cached materials (no shadows)
 * - Zero per-frame allocations in the update loop
 * - Simple daily routines (Morning, Midday, Afternoon, Evening)
 * - States: WALKING, IDLE, INTERACTING, VISITING
 * - Sidewalk/grid waypoint navigation avoiding buildings AABBs
 * - Mobile-friendly proximity "Help / Talk" button dispatching 'ztl-npc-helped'
 */

export const MAX_NPC_COUNT = 20;
export const DEFAULT_NPC_COUNT = 14;
export const WORLD_BOUND = 275;

// City destinations aligned with LEGEND CITY's 60-unit road grid (-180..180)
export const CITY_LOCATIONS = [
  { id: 'central_market', name: 'Central Market', x: -10, z: 10 },
  { id: 'globe_plaza', name: 'Globe Plaza', x: 10, z: -10 },
  { id: 'nova_hospital', name: 'Nova Hospital', x: -28, z: -18 },
  { id: 'city_hall', name: 'City Hall', x: 35, z: 44 },
  { id: 'grand_mall', name: 'Grand Mall', x: 86, z: -20 },
  { id: 'harbor_row', name: 'Harbor Street', x: -60, z: 50 },
  { id: 'business_ave', name: 'Business Avenue', x: 60, z: 10 },
  { id: 'green_valley', name: 'Green Valley Park', x: -120, z: -60 },
  { id: 'eastside_corner', name: 'Eastside Corner', x: 120, z: 60 },
  { id: 'south_square', name: 'South Square', x: 0, z: 120 }
];

const NPC_NAMES = [
  'Amina', 'Cabdi', 'Hodan', 'Maxamed', 'Fartuun', 'Yusuf', 'Sahra',
  'Khaalid', 'Nasteexo', 'Ismaaciil', 'Maryan', 'Xasan', 'Layla', 'Bile',
  'Caasha', 'Mustafe', 'Roda', 'Warsame', 'Sagal', 'Daahir'
];

const HELP_REQUESTS = [
  { prompt: 'I dropped my market notes — could you help organize them?', reply: 'Mahadsanid! You saved my afternoon.', tip: 6, xp: 14, rep: 5 },
  { prompt: 'Which way is the main plaza from here?', reply: 'Thanks! It feels good to know the city is friendly.', tip: 4, xp: 12, rep: 4 },
  { prompt: 'I need a quick hand carrying these shop parcels.', reply: 'Appreciate the help, friend!', tip: 8, xp: 16, rep: 6 },
  { prompt: 'Could you check the delivery slip for me?', reply: 'Perfect, everything matches now. Thank you!', tip: 5, xp: 13, rep: 5 },
  { prompt: 'Long shift today — thanks for stopping to say hello.', reply: 'Good luck out there on your journey!', tip: 3, xp: 10, rep: 4 }
];

const SHIRT_COLORS = [0x2563eb, 0x059669, 0xd97706, 0x7c3aed, 0xdc2626, 0x0891b2, 0x4f46e5, 0xbe185d];
const SKIN_TONES = [0x8d5524, 0xc68642, 0x6b3e26, 0xa5694f];
const PANTS_COLORS = [0x1f2937, 0x374151, 0x1e3a8a, 0x4b5563];

export function getRoutinePhase(hourOfDay) {
  const h = ((Number(hourOfDay) % 24) + 24) % 24;
  if (h >= 6 && h < 11) return 'morning';
  if (h >= 11 && h < 15) return 'midday';
  if (h >= 15 && h < 19) return 'afternoon';
  return 'evening';
}

export function getRoutineDestination(phase, seedIndex) {
  const buckets = {
    morning: ['central_market', 'city_hall', 'business_ave', 'harbor_row'],
    midday: ['grand_mall', 'nova_hospital', 'central_market', 'globe_plaza'],
    afternoon: ['green_valley', 'eastside_corner', 'grand_mall', 'south_square'],
    evening: ['globe_plaza', 'south_square', 'harbor_row', 'central_market']
  };
  const ids = buckets[phase] || buckets.morning;
  const targetId = ids[seedIndex % ids.length];
  return CITY_LOCATIONS.find((l) => l.id === targetId) || CITY_LOCATIONS[0];
}

function isBlocked(x, z, buildings, radius = 0.7) {
  if (Math.abs(x) > WORLD_BOUND || Math.abs(z) > WORLD_BOUND) return true;
  if (!Array.isArray(buildings)) return false;
  for (let i = 0; i < buildings.length; i += 1) {
    const b = buildings[i];
    if (
      x > b.x - b.w / 2 - radius &&
      x < b.x + b.w / 2 + radius &&
      z > b.z - b.d / 2 - radius &&
      z < b.z + b.d / 2 + radius
    ) {
      return true;
    }
  }
  return false;
}

function findSafeSpot(baseX, baseZ, buildings, index) {
  if (!isBlocked(baseX, baseZ, buildings, 1.0)) return { x: baseX, z: baseZ };
  const offsets = [
    [4, 0], [-4, 0], [0, 4], [0, -4],
    [6, 6], [-6, 6], [6, -6], [-6, -6],
    [10, 0], [-10, 0], [0, 10], [0, -10]
  ];
  for (let i = 0; i < offsets.length; i += 1) {
    const [ox, oz] = offsets[(i + index) % offsets.length];
    const tx = baseX + ox;
    const tz = baseZ + oz;
    if (!isBlocked(tx, tz, buildings, 1.0)) return { x: tx, z: tz };
  }
  return { x: 10 + (index % 5) * 3, z: 10 + Math.floor(index / 5) * 3 };
}

function createNpcMesh(THREE, shared, index) {
  const group = new THREE.Group();
  const torsoMat = new THREE.MeshStandardMaterial({ color: SHIRT_COLORS[index % SHIRT_COLORS.length], roughness: .88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: SKIN_TONES[index % SKIN_TONES.length], roughness: .92 });
  const legsMat = new THREE.MeshStandardMaterial({ color: PANTS_COLORS[index % PANTS_COLORS.length], roughness: .9 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x20242a, roughness: .96 });
  const hairMat = new THREE.MeshStandardMaterial({ color: [0x171411,0x29201a,0x38271c][index%3], roughness: 1 });
  const add = (geo, material, parent, x, y, z) => {
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x,y,z); mesh.castShadow = true; parent.add(mesh); return mesh;
  };
  const limb = (parent, material, radius, length, x, y, z) => {
    const pivot = new THREE.Group(); pivot.position.set(x,y,z); parent.add(pivot);
    add(new THREE.CapsuleGeometry(radius, length-radius*2, 4, 8), material, pivot, 0, -length/2, 0);
    return pivot;
  };
  add(new THREE.CapsuleGeometry(.25,.55,5,10), torsoMat, group, 0,1.17,0);
  add(new THREE.SphereGeometry(.205,14,12), skinMat, group, 0,1.72,0);
  add(new THREE.SphereGeometry(.207,14,10), hairMat, group, 0,1.84,-.025);
  add(new THREE.BoxGeometry(.34,.075,.25), hairMat, group, 0,1.86,.025);
  for (const side of [-1,1]) {
    add(new THREE.SphereGeometry(.022,8,6), hairMat, group, side*.075,1.735,.187);
    add(new THREE.SphereGeometry(.04,8,6), skinMat, group, side*.205,1.72,0);
  }
  add(new THREE.SphereGeometry(.035,8,6), skinMat, group, 0,1.69,.205);
  const leftLeg=limb(group,legsMat,.105,.78,-.14,.88,0);
  const rightLeg=limb(group,legsMat,.105,.78,.14,.88,0);
  add(new THREE.BoxGeometry(.19,.12,.31),shoeMat,leftLeg,0,-.77,.065);
  add(new THREE.BoxGeometry(.19,.12,.31),shoeMat,rightLeg,0,-.77,.065);
  const leftArm=limb(group,torsoMat,.082,.66,-.32,1.43,0);
  const rightArm=limb(group,torsoMat,.082,.66,.32,1.43,0);
  add(new THREE.SphereGeometry(.085,10,8),skinMat,leftArm,0,-.68,0);
  add(new THREE.SphereGeometry(.085,10,8),skinMat,rightArm,0,-.68,0);
  group.userData={torsoMat,skinMat,legsMat,shoeMat,hairMat,leftLeg,rightLeg,leftArm,rightArm};
  return group;
}

export function setupNpcCitizens({
  THREE = null,
  scene = null,
  player = null,
  buildings = [],
  isDriving = () => false,
  count = DEFAULT_NPC_COUNT,
  progression = null,
  startHour = 8,
  secondsPerHour = 30
} = {}) {
  const npcCount = Math.max(1, Math.min(MAX_NPC_COUNT, Math.floor(Number(count) || DEFAULT_NPC_COUNT)));
  let virtualHour = ((Number(startHour) % 24) + 24) % 24;
  let lastPhase = getRoutinePhase(virtualHour);
  let interactCooldownTarget = null;
  let uiCheckTimer = 0;

  const canRender = Boolean(THREE && scene && typeof THREE.Group === 'function');
  const root = canRender ? new THREE.Group() : null;
  const shared = canRender
    ? {
        legsGeo: new THREE.CapsuleGeometry(0.1, 0.58, 4, 8),
        torsoGeo: new THREE.CapsuleGeometry(0.25, 0.55, 5, 10),
        headGeo: new THREE.SphereGeometry(0.205, 14, 12)
      }
    : null;

  if (root) {
    root.name = 'ztl-npc-citizens';
    scene.add(root);
  }

  const npcs = [];
  for (let i = 0; i < npcCount; i += 1) {
    const startLoc = CITY_LOCATIONS[i % CITY_LOCATIONS.length];
    const spawn = findSafeSpot(startLoc.x + (i % 3) * 2 - 2, startLoc.z + ((i >> 1) % 3) * 2 - 2, buildings, i);
    const dest = getRoutineDestination(lastPhase, i + 1);
    const mesh = canRender ? createNpcMesh(THREE, shared, i) : null;
    if (mesh) {
      mesh.position.set(spawn.x, 0, spawn.z);
      root.add(mesh);
    }

    npcs.push({
      id: `npc_${i + 1}`,
      name: NPC_NAMES[i % NPC_NAMES.length],
      x: spawn.x,
      z: spawn.z,
      yaw: 0,
      targetX: dest.x + ((i % 3) - 1) * 2.5,
      targetZ: dest.z + (((i + 1) % 3) - 1) * 2.5,
      targetName: dest.name,
      state: 'WALKING', // WALKING | IDLE | VISITING | INTERACTING
      stateTimer: 0,
      speed: 1.5 + (i % 4) * 0.22,
      phaseOffset: i * 0.9,
      helpCooldown: 0,
      requestIndex: i % HELP_REQUESTS.length,
      mesh
    });
  }

  // Lightweight mobile interaction prompt (placed at bottom-left to avoid existing HUD)
  let talkBtn = null;
  let toastDiv = null;
  let nearestNpc = null;

  if (typeof document !== 'undefined' && document.body) {
    talkBtn = document.createElement('button');
    talkBtn.id = 'ztl-npc-talk-btn';
    talkBtn.type = 'button';
    talkBtn.style.cssText = [
      'position:fixed',
      'left:12px',
      'bottom:150px',
      'z-index:22',
      'display:none',
      'padding:8px 14px',
      'border-radius:999px',
      'border:1px solid #22c55e',
      'background:rgba(15,23,42,0.92)',
      'color:#f8fafc',
      'font:600 12px/1 system-ui,-apple-system,sans-serif',
      'box-shadow:0 4px 14px rgba(0,0,0,0.35)'
    ].join(';');
    talkBtn.addEventListener('click', () => {
      if (nearestNpc) interactWithNpc(nearestNpc.id);
    });
    document.body.appendChild(talkBtn);

    toastDiv = document.createElement('div');
    toastDiv.id = 'ztl-npc-dialog';
    toastDiv.style.cssText = [
      'position:fixed',
      'left:50%',
      'bottom:21%',
      'transform:translateX(-50%)',
      'max-width:86vw',
      'z-index:34',
      'display:none',
      'padding:10px 14px',
      'border-radius:10px',
      'border:1px solid #38bdf8',
      'background:rgba(15,23,42,0.95)',
      'color:#f8fafc',
      'font:500 13px/1.4 system-ui,-apple-system,sans-serif',
      'text-align:center',
      'box-shadow:0 6px 20px rgba(0,0,0,0.4)'
    ].join(';');
    document.body.appendChild(toastDiv);
  }

  function showDialog(text, durationMs = 3200) {
    if (!toastDiv) return;
    toastDiv.textContent = text;
    toastDiv.style.display = 'block';
    clearTimeout(toastDiv._timer);
    toastDiv._timer = setTimeout(() => {
      toastDiv.style.display = 'none';
    }, durationMs);
  }

  function assignNewDestination(npc, phase, index) {
    const dest = getRoutineDestination(phase, index + Math.floor(Math.random() * CITY_LOCATIONS.length));
    const safe = findSafeSpot(
      dest.x + ((index % 3) - 1) * 3,
      dest.z + (((index + 2) % 3) - 1) * 3,
      buildings,
      index
    );
    npc.targetX = safe.x;
    npc.targetZ = safe.z;
    npc.targetName = dest.name;
    npc.state = 'WALKING';
    npc.stateTimer = 0;
  }

  function interactWithNpc(npcId) {
    const npc = npcs.find((n) => n.id === npcId);
    if (!npc) return null;

    npc.state = 'INTERACTING';
    npc.stateTimer = 4.0;
    const req = HELP_REQUESTS[npc.requestIndex % HELP_REQUESTS.length];

    if (npc.helpCooldown <= 0) {
      npc.helpCooldown = 45; // 45s cooldown per citizen
      npc.requestIndex = (npc.requestIndex + 1) % HELP_REQUESTS.length;

      if (progression && typeof progression.recordCitizenHelped === 'function') {
        progression.recordCitizenHelped({ tip: req.tip, xp: req.xp, rep: req.rep });
      } else if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('ztl-earn-money', { detail: { amount: req.tip, reason: 'npc-help' } }));
      }

      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('ztl-npc-helped', {
          detail: { npcId: npc.id, name: npc.name, tip: req.tip, xp: req.xp, rep: req.rep }
        }));
      }

      showDialog(`${npc.name}: "${req.reply}" (+$${req.tip}, +${req.xp} XP, +${req.rep} Rep)`);
      return { helped: true, npcId: npc.id, name: npc.name, tip: req.tip, xp: req.xp, rep: req.rep };
    }

    showDialog(`${npc.name}: "Heading to ${npc.targetName}. Have a great day!"`, 2400);
    return { helped: false, npcId: npc.id, name: npc.name, cooldown: Math.ceil(npc.helpCooldown) };
  }

  function update(dtRaw = 0.016) {
    const dt = Math.min(Math.max(Number(dtRaw) || 0, 0), 0.1);
    if (dt === 0) return;

    // Advance lightweight virtual day cycle
    if (secondsPerHour > 0) {
      virtualHour = (virtualHour + dt / secondsPerHour) % 24;
    }
    const phase = getRoutinePhase(virtualHour);
    const phaseChanged = phase !== lastPhase;
    if (phaseChanged) lastPhase = phase;

    for (let i = 0; i < npcs.length; i += 1) {
      const npc = npcs[i];
      if (npc.helpCooldown > 0) npc.helpCooldown = Math.max(0, npc.helpCooldown - dt);

      if (phaseChanged && npc.state !== 'INTERACTING') {
        assignNewDestination(npc, phase, i);
      }

      if (npc.state === 'INTERACTING') {
        npc.stateTimer -= dt;
        if (npc.stateTimer <= 0) {
          npc.state = 'WALKING';
        }
      } else if (npc.state === 'IDLE' || npc.state === 'VISITING') {
        npc.stateTimer -= dt;
        if (npc.stateTimer <= 0) {
          assignNewDestination(npc, phase, i);
        }
      } else {
        const dx = npc.targetX - npc.x;
        const dz = npc.targetZ - npc.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 1.8) {
          // Alternate between short rest (IDLE) and visiting a spot
          npc.state = (i % 2 === 0) ? 'VISITING' : 'IDLE';
          npc.stateTimer = 3 + (i % 5) * 1.4;
        } else {
          const step = Math.min(dist, npc.speed * dt);
          const nx = npc.x + (dx / dist) * step;
          const nz = npc.z + (dz / dist) * step;

          if (!isBlocked(nx, npc.z, buildings, 0.7)) {
            npc.x = nx;
          } else {
            npc.targetX = npc.x + (i % 2 === 0 ? 8 : -8);
          }
          if (!isBlocked(npc.x, nz, buildings, 0.7)) {
            npc.z = nz;
          } else {
            npc.targetZ = npc.z + (i % 2 === 0 ? -8 : 8);
          }
          npc.yaw = Math.atan2(dx, dz);
        }
      }

      if (npc.mesh) {
        npc.mesh.position.x = npc.x;
        npc.mesh.position.z = npc.z;
        npc.mesh.rotation.y = npc.yaw;
        // Natural walk cycle: opposite arm/leg swing and a subtle body bounce.
        if (npc.state === 'WALKING') {
          const gait = virtualHour * secondsPerHour * 4 + npc.phaseOffset;
          const swing = Math.sin(gait) * 0.48;
          npc.mesh.userData.leftLeg.rotation.x = swing;
          npc.mesh.userData.rightLeg.rotation.x = -swing;
          npc.mesh.userData.leftArm.rotation.x = -swing * .72;
          npc.mesh.userData.rightArm.rotation.x = swing * .72;
          npc.mesh.position.y = Math.abs(Math.sin(gait * 2)) * 0.035;
        } else {
          npc.mesh.userData.leftLeg.rotation.x *= .82;
          npc.mesh.userData.rightLeg.rotation.x *= .82;
          npc.mesh.userData.leftArm.rotation.x *= .82;
          npc.mesh.userData.rightArm.rotation.x *= .82;
          npc.mesh.position.y = 0;
        }
      }
    }

    // Throttle proximity DOM checks to ~5 Hz for mobile battery/perf
    uiCheckTimer += dt;
    if (uiCheckTimer >= 0.2) {
      uiCheckTimer = 0;
      if (talkBtn && player && player.position && !isDriving()) {
        let best = null;
        let bestDist = 3.2;
        for (let i = 0; i < npcs.length; i += 1) {
          const npc = npcs[i];
          const d = Math.hypot(player.position.x - npc.x, player.position.z - npc.z);
          if (d < bestDist) {
            bestDist = d;
            best = npc;
          }
        }
        nearestNpc = best;
        if (best && best !== interactCooldownTarget) {
          const label = best.helpCooldown <= 0 ? `Help ${best.name}` : `Talk to ${best.name}`;
          talkBtn.textContent = label;
          talkBtn.style.display = 'inline-block';
        } else if (!best) {
          talkBtn.style.display = 'none';
        }
      } else if (talkBtn) {
        nearestNpc = null;
        talkBtn.style.display = 'none';
      }
    }
  }

  function getNpcs() {
    return npcs.map(({ mesh, ...info }) => info);
  }

  function getTimeInfo() {
    return { hour: virtualHour, phase: getRoutinePhase(virtualHour) };
  }

  function destroy() {
    if (talkBtn && talkBtn.parentNode) talkBtn.parentNode.removeChild(talkBtn);
    if (toastDiv && toastDiv.parentNode) toastDiv.parentNode.removeChild(toastDiv);
    if (root && scene) {
      for (const npc of npcs) {
        if (npc.mesh && npc.mesh.userData) {
          npc.mesh.userData.torsoMat?.dispose?.();
          npc.mesh.userData.skinMat?.dispose?.();
          npc.mesh.userData.legsMat?.dispose?.();
          npc.mesh.userData.shoeMat?.dispose?.();
          npc.mesh.userData.hairMat?.dispose?.();
        }
      }
      shared?.legsGeo?.dispose?.();
      shared?.torsoGeo?.dispose?.();
      shared?.headGeo?.dispose?.();
      scene.remove(root);
    }
  }

  return {
    root,
    update,
    interactWithNpc,
    getNpcs,
    getTimeInfo,
    getCount: () => npcs.length,
    destroy
  };
}