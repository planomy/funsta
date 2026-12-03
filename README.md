# Class Arena — classroom multiplayer prototype

Two live games, with a host-controlled shared room, live player cards and a leaderboard. This is a standalone application, not part of TUIT.

## Run locally
Install Node.js 22 or newer. Open a terminal in this directory:

```
npm test
npm start
```

Visit http://localhost:8080. Host a classroom game in one browser tab, then join the room using first names or nicknames in two separate browser tabs/windows. (Each tab has its own session.) No npm dependencies to install.

## Deploy on Railway
1. Create a new private GitHub repository (e.g. `class-arena`). Upload the contents of this directory, including the `public` folder, not the ZIP itself. Alternatively use Git locally to commit the files and push to that repository.
2. In Railway, create a **new project/service** from that GitHub repository. Do not deploy it over the existing TUIT service.
3. Deploy. The Dockerfile runs Node 22 as a non-root user. The service binds to `0.0.0.0` and Railway's `PORT` variable. `/health` reports availability.
4. In service Settings > Networking, generate a public domain. Use that same URL to host or join games. Keep one replica; room state is local to the process.

## Games
- Word Hunt: shared randomly generated 12×12 board, 12 hidden words per topic, first valid claim earns 10 points and highlights the cells for everyone. Drag or tap first/last cells; keyboard users can select endpoints with Enter/Space.
- Word Forge: make words of at least 3 letters using only the available letter counts. First-to-find or individual race. One point per letter. Three curated letter challenges; word lists are deliberately limited for the prototype, so some valid English words will be rejected. A broader school-appropriate Australian-English dictionary is a future improvement.
- Host chooses topic and duration, starts and ends rounds. Each round starts scores from zero. Scores and moves are validated on the server.

## Limits and privacy
Prototype: no permanent student accounts, analytics or assessment record; room data is in memory, lost on restart/deployment, and inactive rooms expire after 6 hours. Only one server replica. Up to 40 players per room. Host and participant sessions use random credentials; a six-digit room code is the join mechanism. Anyone with the public URL may create a room, and anyone with its code can attempt to join. Use aliases or first names only and supervised testing; not approved for production school use yet. For deployment with actual students, check school privacy/security requirements, and add teacher access control and room locking as needed. No production cost estimate has been measured. No AI calls occur during play.

## Tests
`npm test` runs puzzle-generation, dictionary and multiplayer integration tests. The integration test connects 30 simulated players plus a host, checks simultaneous claims, scoring, live state propagation and private individual-race words. Visual/touch testing on real devices and Railway deployment remain to be done.

## Word Forge dictionaries
The server uses `dictionary-en-au` and `dictionary-en-gb` (Hunspell dictionaries derived from SCOWL) with `nspell`, plus exact-word high-confidence classroom filtering using `cuss` and a small additional blocklist. No external dictionary service is contacted during play. Third-party dictionary licences are included in their installed packages. This is a spelling dictionary, not a guarantee of exhaustive or age-appropriate vocabulary. Run `npm install` before `npm test` locally.

## Pickle Panic
25×25 real-time frenzy battle. Five private pickles (2,2,3,3,4); 10-second deployment, then no turn timer. Players select row and column and press FIRE. Grid taps only move fleets during deployment. Each accepted shot immediately strikes every other surviving board; no self damage and no automatic shots. The server enforces a 250 ms anti-spam interval. Both coordinate selectors reset after a successful shot. Late arrivals spectate; last survivor wins; exhausted legal targets share victory. Private fleet positions remain private. The teacher can stop the battle or remove players. All state is in memory.

## Pixel Party
Private 32×32 art studio with a custom teacher prompt, standard drawing duration, pen, fill, erase, undo and independent horizontal/vertical symmetry. Art is automatically saved to the room and revealed only after drawing ends; blank entries excluded. Anonymous shuffled gallery, up to three distinct votes per student, no self voting, 60-second voting or teacher close. Only positive-vote podium tiers reveal names/counts; tied entries share a place. Other artwork remains anonymous. Late arrivals spectate.

Session totals persist across rounds and games in the current room, separately from game-specific scores. Pixel Party podium awards 30/20/10 session points. Pickle Panic uses a square board sized by min(25, max(10, ceil(sqrt(30 × connected players)))) at start, with typed coordinates or row/column selectors. Sketch artists can clear the canvas or undo an entire stroke; undo is broadcast to all guessers.

## Kaboot!
Host imports or pastes quiz JSON (title, questions with question, four options, zero-based correct, seconds, optional explanation). Copy AI prompt, open/save JSON, validate and preview, or use sample quiz. Red, blue, green and purple answers with distinct symbols. Server locks responses, reveals after all participants answer or time expires, awards 10 correct + 0–10 speed points and credits session totals once. Host advances after each reveal; players see response time, rank, quiz score and correct count. Late joiners spectate.

Rejoining a room with the same case-insensitive name restores the existing player ID and game/session state. The browser remembers a room/name-specific token; a disconnected player may also be reclaimed by name, rotating the token. Active players without their original token are protected against accidental takeover. This is a private-room convenience mechanism, not identity authentication.
