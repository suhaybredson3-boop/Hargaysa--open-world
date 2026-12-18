# Hargeisa 3D Open World

A mobile-friendly browser game prototype made with Three.js.

## Run on Android (Acode)
1. Open or download this repository in Acode.
2. Open `index.html`.
3. Start Acode's preview / local server (do not open the file as plain text).
4. Keep an internet connection so the Three.js library can load from jsDelivr.

You can also deploy the repository with GitHub Pages or Vercel.

## Controls
- Mobile joystick: walk / steer.
- Drag on the game screen: rotate the camera.
- DRIVE button: enter the car when standing close to it, or leave it.
- CAMERA: switch camera distance.
- RESET: return to the starting position.
- Keyboard: WASD / arrow keys; E to enter or leave the nearby car.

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
