# Hargeisa 3D Open World

A mobile-friendly browser game prototype made with Three.js.

## Run on Android (Acode)
1. Open or download this repository in Acode.
2. Open `index.html`.
3. Start Acode's preview / local server (do not open the file as plain text).
4. Browser preview currently loads Three.js from jsDelivr, so it needs internet. The Android APK build bundles Three.js locally for offline play.

You can also deploy the repository with GitHub Pages or Vercel.

## Controls
- Mobile joystick: walk / steer.
- Drag on the game screen: rotate the camera.
- DRIVE button: enter the car when standing close to it, or leave it.
- CAMERA: switch camera distance.
- Hold SPRINT to run faster; tap JUMP to jump.
- RESET: return to the starting position.
- Keyboard: WASD / arrow keys; Shift to sprint; Space to jump; E to interact with a nearby car or building.

## MiG-17 War Memorial landmark

The Hargeisa MiG-17 War Memorial is now added as a procedural Three.js landmark whose geometry is generated locally at runtime in `mig-monument.js`. It includes a detailed low-poly aircraft assembly (fuselage, swept wings, tail, cockpit, intake/exhaust, landing gear and markings), a stepped concrete plinth, plaque, small plaza details, waypoint, proximity collision and a three-step sightseeing mission. The mission reward is credited to the existing world money balance.

- Approach the landmark and follow the on-screen sightseeing objectives.
- Use WAYPOINT to show the landmark on the minimap.
- READ HISTORY opens the information plaque when nearby.
- PHOTO MODE uses the existing orbit camera; PHOTO saves a PNG screenshot from the game canvas.
- DAY / NIGHT switches the scene lighting and sky.
- All landmark geometry is generated locally in JavaScript; no external 3D model or texture download is required. The existing game still imports Three.js from jsDelivr, so the full game is not yet fully offline; that pre-existing library dependency must be vendored locally in a separate step.

The model is a proportioned procedural game recreation informed by public photographs, not a photogrammetry scan or surveyed 1:1 replica. The reference images establish the monument identity and MiG-17 type; fine surface markings and exact site measurements remain approximate.

## Current build
- Procedural 3D city blocks, asphalt roads, sidewalks and road markings.
- Several building styles, glass windows, a central globe monument and trees.
- Third-person player movement with basic building collision.
- A drivable demo car with basic steering and building collision.
- Mobile joystick, touch camera, camera-distance toggle and reset.

## Important accuracy note
This is a playable **Hargeisa-inspired prototype**, not a surveyed 1:1 copy of Hargeisa. The current buildings and street grid are generated for the prototype. Accurate street geometry, real landmarks, local signage, detailed building models, traffic and pedestrians are future development phases.

## Performance
The scene uses lightweight procedural geometry and capped pixel ratio for mobile browsers. Performance still depends on the phone and browser.
