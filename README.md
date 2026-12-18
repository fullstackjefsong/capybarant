# Capybarant

A fork of [Lofilorant](https://github.com/fullstackjefsong/lofilorant): the same Valorant-style movement and controls, but the enemies are super cute, very fat capybaras, and you fight with beans, pumpkins and an eggplant. Single-player, offline-capable PWA.

## Install on Windows 11

1. Download **Capybarant-Setup.exe** from the [latest release](https://github.com/fullstackjefsong/capybarant/releases/latest).
2. Run it. If SmartScreen appears, click **More info → Run anyway** (the exe isn't code-signed).
3. Click through the setup wizard. No admin rights needed. It installs to `%LOCALAPPDATA%\Programs\Capybarant` and adds Start menu and (optionally) desktop shortcuts.

Launching opens the game in its own window (Microsoft Edge app mode, falling back to Chrome or your default browser) served from a tiny local server (`127.0.0.1:41798`, no network access needed). Closing the game window (or browser tab, in the fallback case) quits the game within a few seconds; you can also right-click the tray icon → **Quit Capybarant**. In game, **Esc** pauses and frees the mouse; press **Esc** again to leave fullscreen. Uninstall from **Settings → Apps**.

## Develop

```
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build to dist/
npm run preview    # serve dist/ (PWA/service worker active)
npm run installer  # build + package release\Capybarant-Setup.exe (needs Inno Setup 6: winget install JRSoftware.InnoSetup)
```

Pushing a `v*` tag builds the installer on GitHub Actions and attaches it to a release.

## Controls (Valorant defaults, rebindable in Settings > Controls)

| Action | Key | Action | Key |
| --- | --- | --- | --- |
| Move | W A S D | Fire | Left Mouse |
| Walk (silent) | Left Shift | Alt fire | Right Mouse (Bean Blaster zoom / Eggplant heavy bonk) |
| Crouch | Left Ctrl | Reload | R |
| Jump | Space | Primary / Secondary / Melee | 1 / 2 / 3 |
| Scoreboard | Tab | Next / Prev weapon | Wheel Down / Wheel Up |
| Inspect | Y | Pause | Esc |

Play goes fullscreen with Keyboard Lock (Chromium) so Ctrl-combos like Ctrl+W can't close the tab mid-crouch. Mobile shows touch controls automatically.

## Features

- **Weapons:** **Bean Blaster** (auto, zoom; fires kidney, edamame, black and pinto beans; head 150 / body 40 / legs 30), **Pumpkin Cannon** (3 lobbed pumpkins per load; each splats for area damage: 160 at the impact falling off to 35 at 4.5 m, blocked by walls, can hit several capybaras at once), **Eggplant** (melee, fastest run speed). Switching plays a draw flair: launchers rise and get racked, the eggplant is flipped in hand.
- **Capybaras:** chibi, very fat, upright, each with a yuzu on its head; 5 by default (1–20 in Settings › Match). **Peaceful by default:** they never shoot — they run away or hide behind cover when you get close. Turn on **Attack Mode** in Settings › Match for real fights, with three personalities: *aggressors* hunt you and push while shooting, *hiders* hold cover behind obstacles and peek, *patrollers* roam.
- **Themes:** Gray Box (default, no textures), Desert Outpost, Neon City, Arctic Base, Jungle Ruins, or Random, in Settings › Video. Walls, floors and crates get procedural textures; the capybaras' scarf and backpack take the theme texture and the enemy highlight color.
- **Eggplant:** light bonk 50, heavy bonk 75. Damage doubles from behind or on an unaware capybara, so a heavy one = instant **SNEAKY BONK**. Eggplant kills heal +50 HP.
- **Stealth:** running footsteps (14 m), landings (10 m) and gunfire (40 m) alert bots, which go investigate. Shift-walk and crouch are silent.
- **Randomize:** each game generates a seeded, point-symmetric map with new palette and spawns (toggle off for the fixed Classic map).
- **Settings:** sensitivity, scoped multiplier, invert, hold/toggle walk & crouch, key binds, full Valorant crosshair editor with profile-code import/copy, enemy highlight color, tracers, render scale, FPS, volume, mode, attack mode, difficulty, bot count, match length.
- **SFX:** all synthesized: bean pops, pumpkin fwoomp + splat, eggplant bonk/boing, equip, footsteps, heartbeat, match beeps. Every knocked-out capybara cries a distinctive **"pui-pui… kyuuu~"** (pitch climbs with your streak) and vanishes in a pink poof. No music.
- **Title:** SONG Labs splash and a red/black title screen with a fat capybara hero.

Stack: Vite + TypeScript + Three.js + Rapier (kinematic character controllers) + vite-plugin-pwa. No UI framework.

| File | Role |
| --- | --- |
| `src/engine/input.ts` | action binds, pointer lock, fullscreen keyboard lock, touch |
| `src/engine/player.ts` | movement: accel, friction, counter-strafe, jump, crouch |
| `src/engine/weapons.ts` | Arsenal: Bean Blaster, Pumpkin Cannon (splash), Eggplant; recoil, spread, viewmodels |
| `src/engine/physics.ts` | Rapier world, character controller, raycasts |
| `src/engine/audio.ts` | synthesized SFX (no audio files) |
| `src/engine/fx.ts` | tracers, impacts, flying beans/pumpkins, splats |
| `src/game/capybara.ts` | fat capybara model (fur meshes = hitboxes) |
| `src/game/arena.ts` | Classic layout + seeded random maps, waypoints, cover spots, spawns |
| `src/game/themes.ts` | world themes with procedural canvas textures |
| `src/game/bots.ts` | steering-behavior bots: aggressor/hider/patroller, detect, burst-fire, respawn |
| `src/game/scoring.ts` | K/D, HS%, accuracy, streak |
| `src/ui/hud.ts` | in-game HUD, kill feed, scoreboard |
| `src/ui/menu.ts` | splash, title, pause, results, settings UI |
| `src/ui/settings.ts` | settings model, binds, crosshair codes |
| `src/ui/crosshair.ts` | Valorant-style crosshair renderer |
| `src/ui/title.ts` | 3D title-screen capybara |

Damage: head 150, body 40, legs 30 vs 150 HP. Capybaras fire beans as hit-chance rolls tuned per difficulty in `bots.ts`.
