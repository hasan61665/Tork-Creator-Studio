# Tork Creator Studio
GameTork Studios — Android 9+ offline creator suite. v0.1 experimental.
- Character: MakeHuman CC0 body mesh, source skeleton and weights, body scale, surface color clothes; no face morphs, separate garments, realistic skin or hair. Rig axis orientation simplified; animations need visual validation.
- Animation: procedural walk/run/jump/idle, bone rotation and single-pose clip; import and play embedded GLB clips; no arbitrary auto-rig/retargeting or full keyframe editor. Export GLB.
- Sound: local DSP effects, WAV import/decode, trim, rate/gain/echo, playback and PCM WAV export. No neural audio model or microphone recording/OGG export.
- Buildings: procedural meshes with windows, frames, doors, balconies and roof geometry, adjustable dimensions, material colors, GLB and geometry-only OBJ. No scanned textures or interiors.
- Scan: experimental orthographic visual hull from 3–12 evenly spaced, aligned silhouette photos with transparent or plain backgrounds. Vertex colors sampled from images. No camera capture, camera-pose solving, COLMAP, MosaicEarth or full photogrammetry. Voxel mesh is approximate.
- IndexedDB common asset library, Android document picker export, portrait home and landscape character/building/animation editors. No runtime internet permission. Simple black-green theme; reference renders are not included as interactive assets.
- MakeHuman base OBJ and rig assets are downloaded during CI from a pinned upstream commit (CC0, LICENSE.ASSETS.md). Only asset data reused, not AGPL program code. Three.js MIT. APK is a debug-signed prerelease. Tests cover sound and silhouette math, not Android performance or graphical correctness.
Build: npm install; npm test; python scripts/prepare_human.py; npm run build; gradle :app:assembleDebug. Java17/SDK35/Gradle8.9. CI creates GitHub release v0.1.0.

## v0.2 actual Jsfxr
The original Jsfxr engine (Unlicense, commit b7b6aa27d62f8f356db267276bf54b451555c49d) is fetched and bundled during CI. Eight selectable retro sound presets generate WAV with the upstream implementation; decoded audio can be edited, played, saved and exported in the existing tools. Local DSP environmental presets remain. Not neural or recorded sound. CI validates actual WAV output for every preset and packages the license. Other studios unchanged; true photogrammetry and advanced character assets remain outstanding. Local build requires the pinned vendor/jsfxr checkout before bundling.
