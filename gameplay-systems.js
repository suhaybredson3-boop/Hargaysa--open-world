/**
 * ZERO TO LEGEND — Gameplay Systems Orchestrator (gameplay-systems.js)
 *
 * Single drop-in entry point for main.js (requires only 2 lines in main.js):
 *
 *   import { setupGameplaySystems } from './gameplay-systems.js';
 *   const gameplay = setupGameplaySystems({ THREE, scene, player, buildings, isDriving: () => driving });
 *   // Inside animate():
 *   gameplay.update(dt);
 *
 * Keeps all gameplay systems modular and isolated so the city developer's
 * files (main.js, construction.js, mig-monument.js, index.html) stay conflict-free.
 */

import { setupProgression } from './progression.js';
import { setupNpcCitizens } from './npc-citizens.js';
import { setupExpandedJobs } from './jobs-expanded.js';
import { setupMissions } from './missions.js';
import { setupPlayerProfile } from './player-profile.js';

export function setupGameplaySystems({
  THREE = null,
  scene = null,
  player = null,
  buildings = [],
  isDriving = () => false,
  npcCount = 14
} = {}) {
  const progression = setupProgression();

  const npcs = setupNpcCitizens({
    THREE,
    scene,
    player,
    buildings,
    isDriving,
    count: npcCount,
    progression
  });

  const jobs = setupExpandedJobs({
    THREE,
    scene,
    player,
    buildings,
    isDriving,
    progression
  });

  const missions = setupMissions({ progression });

  const profile = setupPlayerProfile({ progression, missions });

  function update(dt) {
    npcs.update(dt);
    jobs.update(dt);
  }

  function destroy() {
    profile.destroy();
    missions.destroy();
    jobs.destroy();
    npcs.destroy();
    progression.destroy();
  }

  return {
    progression,
    npcs,
    jobs,
    missions,
    profile,
    update,
    destroy
  };
}