# Environment Assets

Place environment models in one of these folders:

- `nature/`
- `props/`
- `structures/`
- `terrain/`

The current nature pack uses `.gltf` models with external `.bin` and
texture files. Keep each model dependency beside the `.gltf` file,
and do not rename referenced files without updating the glTF JSON.

Asset placement is configured in:

`src/config/EnvironmentConfig.js`

Each group defines:

- `files`: model paths
- `areas`: allowed X/Z placement zones
- `targetHeight`: model height in world units
- `placementRadius`: minimum spacing from nearby assets
- `collisionRadius`: physical blocking radius, or `0` for decoration
- `maxTerrainSlope`: steepest allowed placement surface
- `yOffset`: optional vertical adjustment

The environment manager calculates Y from the terrain automatically.
Call `refreshTerrainPlacement()` after changing terrain geometry at runtime.
