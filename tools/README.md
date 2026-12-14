# Pumas build tools

Used by Claude after each game (on the "full time" signal):

1. Export the match tracker data (matches/, events/ JSON) to a folder, e.g. `trk/`.
2. Results video: `python3 tools/results-video/build_data.py trk res.js` → feeds the Motion full-time film.
3. Website: `python3 tools/site/build_site.py trk tools/site/index.template.html index.html`, then commit and push `index.html`.

## Stand-in scorer (another parent)
`scorer.html` (https://danbrown51.github.io/Pumas/scorer.html) is a copy of the tracker that saves on the parent's phone only.
Parents can't create matches: the page only offers the match in the `FIXTURE` constant near the top of the script. Each week, set `FIXTURE` (id `YYYY-MM-DD-opponent`, opp, date, venue Home/Away, ko, place, halfLen) and push.
At full time they tap "Send to Dan", which sends a WhatsApp message ending in a `PUMAS-DATA {...}` line.
Import: save the message to a file, `python3 tools/scorer_import.py msg.txt writes.json`, then write those docs to the tracker db (ArtifactData batch), then run the normal full-time routine.

## Results video template (tools/results-video/src-latest)
Copy these modules into each new result film, refresh `window.RES` in shared.js, and set GT/KF/WIN (scene-score.js) and EV/win (score.js) from the goal minutes.
- Hat-trick stamp: automatic when a Pumas player scores three.
- Clean sheet (opposition scored 0): "Clean sheet!" stamp over their 0 at full time (automatic), plus list `keeper` (scene-keeper.js, 3.84s) in scenes.json after the award cards. If Zac already has an award card, skip `keeper` and add " · clean sheet" to his award label.
- Territory (when the match has `terr` switches): `python3 tools/results-video/build_terr.py trk <match id>` prints `window.TERR`; append it to shared.js and list `territory` (scene-territory.js, 5.76s) straight after `score`, before `stats`. score.js times the award cards from T.award1, so it fits with or without it.

## Shots and shot spots (from 13 Dec 2026)
- Tracker events can now have stat `son` (shot on target) and `soff` (shot off target); goals stay `g`. Shots = g + son + soff; on target = g + son.
- Goals, shots and saves can carry a spot: `x` (0–1 across), `y` (0–1 from the goal line being attacked/defended), `szone`, `xg`.
- build_site.py adds `sh`/`ot` to player totals (Sht column shows once any shot is logged) and, per match, `shots` {n, ot, xg, pts} and `sv` (save spots) for the Shots / Saves maps in the match pop-out.
- The involvement strip (`tl`) and the video data only use g/a/w/s.
- Shots & saves video scene: `python3 tools/results-video/build_shots.py <trackerdir> <match id>` prints window.SHOTS (append to shared.js); list `shots` (5.76s) after score/territory and before stats. Only when the game has shot/save spots.
- Momentum (site, ball wins or territory) and the video territory columns use 3-minute spells: 9 per half, the last (24') running on through added time.
