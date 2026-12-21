# Hargeysa Open World

A mobile-friendly, Hargeisa-inspired browser 3D open-world life-simulation prototype made with Three.js.

## Run on Android (Acode)
1. Open this repository in Acode.
2. Open `index.html`.
3. Start Acode's preview / local server (do not open the file as plain text).
4. Browser preview currently loads Three.js from jsDelivr, so it needs internet. The Android APK build bundles Three.js locally for offline play.

You can also deploy the repository with GitHub Pages or Vercel.

## Controls
- Four-way mobile movement pad: walk / steer.
- Drag on the game screen: rotate the camera.
- DRIVE button: enter the car when standing close to it, or leave it.
- CAMERA: switch camera distance.
- Hold SPRINT to run faster; tap JUMP to jump.
- RESET: return to the starting position.
- Keyboard: WASD / arrow keys; Shift to sprint; Space to jump; E to interact with a nearby car or building.

## Hargeisa MiG-17 War Memorial
The Hargeisa MiG-17 War Memorial is included as a procedural Three.js landmark. Its aircraft geometry is generated locally at runtime in `mig-monument.js`, with a stepped plinth, plaque, plaza details, waypoint and sightseeing mission.

The model is a proportioned game recreation informed by public photographs, not a photogrammetry scan or surveyed 1:1 replica.

## Current prototype
- Procedural 3D city blocks, asphalt roads, sidewalks and road markings.
- Several building styles, glass windows, a central globe monument and trees.
- Third-person player movement with basic building collision.
- A drivable demo car with basic steering and building collision.
- Mobile movement pad, touch camera, camera-distance toggle and reset.
- Three enterable demo interiors (hospital, city hall and mall).
- Basic jobs, money, construction, missions and NPC systems are present in separate modules.

## Accuracy note
This is a Hargeisa-inspired prototype, not yet a surveyed 1:1 copy of Hargeisa. Accurate street geometry, recognizable local buildings, local signage, detailed assets, traffic and pedestrians still need dedicated development and testing.

## Performance
The scene uses lightweight procedural geometry and capped pixel ratio for mobile browsers. Performance depends on the phone and browser.
