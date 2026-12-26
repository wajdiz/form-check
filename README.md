# Form check

A camera coach for strength training that runs in the phone browser: https://wajdiz.github.io/form-check/

- Counts reps, including short ones, and corrects form out loud from a side or front view
- Scores only what the camera can see, and lists what it could not judge
- Per-rep report with replay, best and weakest rep, left/right comparison and tracking confidence
- Guided programs with set targets, rest timers and effort-based load advice
- Analysis of a recorded video, and a mode that guesses the movement pattern
- About 210 exercises. Variants share the checks of their base movement, and the app says which
- Links and QR codes for single exercises and whole workouts (for gyms and trainers)
- Several people can keep separate profiles on one phone
- Guided tours for every section, a Help page, and back navigation that follows the phone's back gesture
- AI coach: written feedback from Claude on a workout or on recent training, through a relay that keeps the API key on the server (`server/ai-relay`), or with a user's own key
- Optional: sign-in with an Atlas account, face check, voice commands, 3D joint angles

Video is analysed on the device and is never uploaded. The app is a training aid, not medical advice.

## 3D demos

Exercises with a close match show a 3D demo from the [TalktoFit 3D exercise library](https://github.com/cihataykas/talktofit-3d-exercises) (MIT licence) in place of the drawings: man or woman, normal or slow, and common mistakes next to good form. `MAP3D` in `js/data.js` links Form check exercises to clips; the 3D library page lists all 680 clips. The data lives in `3d/` and loads only when a demo opens. To update it, copy the upstream `data` folder into `3d/`, rebuild the player bundle (`web/src/player` with three.js, via esbuild, into `vendor/talktofit/player.js`) and run `python3 tools/library3d.py`.

## Reliability

- Everything the app needs (pose engine and model, face check, QR codes, fonts, photos) is served from this site, so it doesn't depend on other servers. Versions and licences are in `vendor/`.
- After the first visit with a workout, it works offline (`sw.js`), and it can be added to the home screen (`manifest.webmanifest`).
- Camera problems (blocked, busy, missing, no picture, lost mid-workout, playback blocked by Low Power Mode) each get a plain message, and a lost camera pauses the workout so it can be resumed.
- Downloads show progress and only give up when the connection stalls.
- Saved data is checked when read, so damaged data can't break the app. If the browser won't save, the app keeps working and says so.
- Backup, restore and delete-all are in Profile, and an error report can be copied from Help.
- A Content Security Policy lets only the site's own code run and limits where the page can send data.
- `tests/run_all.py` runs every browser test in Chrome, Firefox and WebKit (Safari's engine). GitHub Actions runs them on every push.

What is still not covered: tests on real phones and real bodies, and a check of the form judgements against a trainer's.

## Code

- `index.html`: page markup
- `css/app.css`: styles
- `js/data.js`: exercises, reference figures, programs, categories
- `js/pose.js`: pose maths, rep scoring and the movement guesser (pure functions)
- `js/app.js`: camera, workout engine, coaching, screens

No build step. Serve the folder with any static server.

## Tests

- `npm test`: unit tests for the data and the pose and scoring maths (Node 20 or later)
- `npm run serve`, then `npm run test:e2e` in another terminal: browser test with a fake camera and simulated poses (needs Python Playwright, Chrome and ffmpeg)
- `python3 tests/e2e_nav.py` (server running): navigation, Help and tours
- `python3 tests/e2e_fail.py`: breaks things on purpose (camera, downloads, damaged data, odd links)
- `python3 tests/e2e_offline.py`, `tests/e2e_csp.py`, `tests/a11y.py`: offline use, security policy, accessibility
- `python3 tests/run_all.py`: all of the above in all three browsers
- `python3 tests/e2e_ai.py` (server running; `RELAY=1` for relay mode): photos and AI feedback with the APIs faked

Photos in `img/` are from Unsplash (Unsplash License), credited in the app's Help page.

Not yet validated against real people or expert ratings.
