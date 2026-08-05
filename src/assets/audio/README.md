# Gameplay Audio

Place these files in this folder:

```text
src/assets/audio/
  footstep.mp3
  jump.mp3
  land.mp3
  attack.mp3
  hit.mp3
  death.mp3
  roll.mp3
```

Recommended settings:

- Use short MP3 files at 128-192 kbps.
- Remove silence at the beginning of action sounds.
- Keep footsteps below 0.5 seconds.
- Keep attack and hit sounds below 1.5 seconds.
- Use mono files for small gameplay effects.

To use OGG, WAV, different names, or different folders, update the paths in:

```text
src/config/AudioConfig.js
```

Volume, voice pool size, playback-rate variation, and footstep timing are also configured there.

Missing files do not stop the game. The related sound remains silent and a warning is printed in the browser console.
