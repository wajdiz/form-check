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
- `python3 tests/e2e_ai.py` (server running; `RELAY=1` for relay mode): photos and AI feedback with the APIs faked

Photos in `img/` are from Unsplash (Unsplash License), credited in the app's Help page.

Not yet validated against real people or expert ratings.
