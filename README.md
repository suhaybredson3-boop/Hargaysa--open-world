# OPEN FRONTIER — Open-World Life Simulation

A freely explorable 3D world prototype built with Three.js. This is not a recreation of Hargeisa or any single real city.

## World direction
The intended world is a large, continuous-feeling frontier with distinct natural regions: forests, mountains, deserts, rivers, lakes, grasslands, villages and settlements. Exploration, discovery, building, farming, trade and everyday life are core pillars.

## Current prototype status
The repository currently contains a Three.js browser prototype and existing gameplay modules. Some systems are standalone modules and are not necessarily connected to the playable scene yet. The current city environment is still an early procedural test environment; it is not yet a seamless, fully explorable planet or finished open world.

## Controls
- Mobile movement pad: walk / steer.
- Drag on the game screen: rotate the camera.
- DRIVE: enter a nearby vehicle or exit it.
- CAMERA: switch camera distance.
- Hold SPRINT to run; tap JUMP to jump.
- RESET: return to the starting position.
- Keyboard: WASD / arrows; Shift to sprint; Space to jump; E to interact.

## Technical notes
- Three.js browser game, not a Godot project at present.
- Existing GLB character asset is in `assets/model.glb`.
- Mobile optimization is important; target devices have limited memory and graphics performance.
- No claim of completed Android APK or tested mobile performance is made until actually built and tested.

## Next development priorities
1. Replace the fixed city test area with a scalable explorable terrain/world foundation.
2. Create distinct natural biomes and transitions between them.
3. Connect exploration/discovery, player progression, NPC life and building systems.
4. Integrate and test the supplied GLB character and animations.
5. Optimize the scene for Android touch controls and stable performance.

## Legend City environment (`city/`)
`main.js` calls `setupCity()` once and `city.update()` each frame. Edit `city/layout.js` to move roads, bridges, piers or map limits. The play area is 1180 x 1180 m, bounded by mountains (north), ocean (south) and the map edge.
