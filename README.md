# HTML5 Game Starter Kit

A modular third-person Three.js starter project for desktop and mobile.

## Features

- Fixed timestep game loop
- Scene lifecycle system
- Third-person camera
- Keyboard, mouse, pointer lock, and touch input
- Virtual joystick and mobile action buttons
- Player movement and animation state machine
- GLTF, GLB, and FBX loading
- Procedural terrain
- Terrain-aware environment placement
- Static environment collision with player sliding response
- Audio, save, event bus, and utility modules

## Run

The project uses JavaScript modules and must be served through HTTP.

Example:

```text
python -m http.server 4173
```

Then open:

```text
http://127.0.0.1:4173
```

## Main Structure

```text
src/
  assets/
  audio/
  camera/
  config/
  core/
  input/
  loaders/
  player/
  scenes/
  ui/
  utils/
  world/
```

## Player Model

Player model paths and animation names are configured in:

```text
src/config/GameConfig.js
```

Update `PLAYER_ASSET_CONFIG.modelPaths` to replace the character.

The world respawn height is configured with:

```text
WORLD_CONFIG.respawnBelowY
```

When the player falls below this Y value, the player returns to the
terrain spawn position and the camera snaps back immediately.

## Terrain

Terrain dimensions and course boundaries are configured in:

```text
src/config/TerrainConfig.js
```

Terrain generation is implemented in:

```text
src/world/Terrain.js
```

The center lane contains a flat spawn area, a climbable ramp, a high
platform, a large drop, rolling hills, rough ground, and low steps.

## Environment Models

Environment models belong in:

```text
src/assets/models/environment/
```

Asset groups and placement zones are configured in:

```text
src/config/EnvironmentConfig.js
```

The environment manager:

- Loads assets in small batches
- Loads external glTF buffers and textures relative to each model
- Normalizes model size to world units
- Distributes assets deterministically
- Avoids overly steep terrain
- Calculates model Y from the terrain surface
- Supports re-grounding after terrain changes

After changing terrain geometry at runtime, call:

```js
scene.environment.refreshTerrainPlacement();
```

See `src/assets/models/environment/README.md` for asset folder details.

## Controls

- Move: `WASD` or arrow keys
- Sprint: `Shift`
- Jump: `Space`
- Attack: `F`
- Pointer lock: `M`
- Camera: mouse drag, pointer lock, or touch look

## Audio

Place gameplay audio files in:

```text
src/assets/audio/
```

Expected file names:

```text
footstep.mp3
jump.mp3
land.mp3
attack.mp3
hit.mp3
death.mp3
roll.mp3
```

Paths, volume, playback variation, voice pools, and footstep timing are configured in:

```text
src/config/AudioConfig.js
```

The browser unlocks audio after the first pointer or keyboard interaction.

## License

Commercial use allowed.
