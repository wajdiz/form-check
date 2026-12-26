# Bundled third-party files

| Folder | Project | Version | Licence |
|---|---|---|---|
| tasks-vision/ | MediaPipe Tasks Vision (Google) | 0.10.14 | Apache License 2.0, https://www.apache.org/licenses/LICENSE-2.0 |
| models/pose_landmarker_lite.task | MediaPipe Pose Landmarker (lite) model (Google) | float16/1 | Apache License 2.0 |
| face-api/ | @vladmandic/face-api, code and models | 1.7.15 | MIT, see face-api/LICENSE |
| qrcode.js | qrcode-generator (Kazuhiko Arase) | 1.4.4 | MIT, notice at the top of the file |
| fonts/ | Barlow and Barlow Condensed (Jeremy Tribby), via Fontsource | 5.3.1 | SIL Open Font License 1.1, see fonts/LICENSE-OFL.txt |
| talktofit/player.js | TalktoFit 3D exercise player (Mustafa Cihat Aykaş) bundled with three.js | commit f28f0b3, three 0.188.0 | MIT, see talktofit/LICENSE-talktofit and talktofit/LICENSE-three |
| ../3d/ | TalktoFit 3D exercise data: 680 clips, bodies, skins, equipment | commit f28f0b3 | MIT, see talktofit/LICENSE-talktofit |

Copies are unchanged except that source-map comments were removed.

The TalktoFit player is the upstream web/src/player folder, bundled into one file with esbuild. The 3D data is the upstream data folder, unchanged; 3d/library.json is made from it by tools/library3d.py.
