# The Phrase Architect — Fleur de Dance
**Musicality Lab • Interactive Phrasing, Hit-Hunting & Partner Math PWA**

- **Live App (GitHub Pages):** https://fleurdedance.github.io/the-phrase-architect/

An offline-ready, zero-dependency static Progressive Web App (PWA) designed for **West Coast Swing** and partner dance musicality—built for solo practice, private lessons, partner labs, and studio projector workshops.

---

## Core Modes

1. **Phrase Pulse:** Learn to feel the 4×8 (32-beat) musical architecture (*Establish → Develop → Contrast/Peak → Build & Resolve*). Tap any beat cell on the grid to pin custom accents, freezes, melts, or pauses—or load a curated studio warm-up. Supports `16`, `32`, `48`, `64` beats and `24` (3/4 Waltz).
2. **Hit Hunter:** Live improvisation & musicality game. Deals 1–4 surprise musical events per phrase with a 10-ft-readable **Lookahead Teleprompter**, shuffle-bag variety, **Guided / Studio / Improviser** difficulty tiers, Partner Conversation prompts, and an optional **✦ Elemental Deck Crossover** toggle (*Earth / Water / Fire / Air / Aether* shifts on phrase changes).
3. **Bridge to 1:** Partner pattern-to-phrase math lab. Visualize how 6-count and 8-count patterns cross 8-beat barlines and solve live gaps to land cleanly on **Major 1** (`6 + 8 + 6 = 20 / 32 → 12 beats left!`), complete with style-specific pattern and extension blocks and live playhead tracking.
4. **Track Lab:** Practice to real music! Load any local MP3/WAV/M4A directly in the browser, drop studio/Suno tracks into `audio/tracks.json`, or switch to **Room Music Sync** (`Tap BPM` + `Snap to 1` + `±40ms Nudge`) for live Spotify/DJ music. Tap **`M`** to record real **Song Hit Markers** and export/import Song Maps as JSON.

---

## Partner Style Lenses
Defaults to **West Coast Swing (WCS)**, with instant switching to:
- **Ballroom Smooth / Standard**
- **Latin / Rhythm**
- **Country / Nightclub (NC2S)**
- **All Partner Styles**

---

## Audio Engine & Studio Ergonomics
- **Drift-Free Web Audio Lookahead Scheduler** with 5 built-in offline practice grooves (*WCS Pocket*, *Slow Blues*, *Upbeat Pop*, *Latin Clave*, *Studio Metronome*) plus *Silent Visual Only*.
- **Bar 4 Musical Lift** (toggleable turnaround build on the final 4 beats before Major 1) and **Swing Feel** toggle.
- **Event Sound Signatures & Voice Callouts** (Web Speech API).
- **10-Foot Studio Projector Mode (`P`)** & **Runway View** for dim dance floors, plus a **Light Mode** toggle for bright rooms.

### Keyboard Shortcuts
| Key | Action |
| :--- | :--- |
| `Space` | Play / Pause |
| `T` | Tap BPM |
| `1` | Snap to Major 1 / Set Track Downbeat |
| `R` | Deal New Phrase (Hit Hunter) |
| `P` | Toggle Studio Projector Mode |
| `M` | Mark Hit Now (Track Lab) |
| `←` / `→` | Fine Sync Nudge (`±40ms`) |
| `Esc` | Close Modal / Drawer / Projector Mode |

---

## Run Locally & Deploy to GitHub Pages
```bash
cd "The Phrase Architect"
./start_app.sh
```
Or open `index.html` directly in any browser. To host on **GitHub Pages**, push this folder to a repository and enable **Settings → Pages → Deploy from a branch (`main` / root)**.
