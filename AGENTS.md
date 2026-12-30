# AGENTS.md - Speedy Pups HTML5 / WebGL2 Port

## Project Overview

This is a direct, faithful HTML5 port of the original iOS Cocos2D 2.x Objective-C game
[Speedy Pups](https://github.com/spotco/SpeedyPups_Release) (`SpeedyPups RC4.11 - October 2014`).

Original read-only source reference:
`/home/spotco/dev/SpeedyPupsWeb/_source/speedypups_ccv2/`

---

## Core Architectural Decisions

1. **Zero-Build Static HTML5 + Vanilla JS ES Modules**:
   - Served via `python3 -m http.server 8103` (`./run.sh`).
   - Zero bundler, zero npm dependencies.

2. **Cocos2D-Faithful WebGL2 Engine (`src/cocos/`)**:
   - Why custom WebGL2 instead of Phaser 3:
     - Speedy Pups uses Cocos2D's bottom-left Y-up coordinate system (`480x320` logical points, `CC_CONTENT_SCALE_FACTOR = 2` -> `960x640` Retina WebGL2 backing canvas), clockwise degrees rotation, and heavy `GLRenderObject` / `BatchDraw` textured polygon rendering with `GL_REPEAT` UV mapping (islands, caves, bridges, labs, water, vines, breakable walls, electric walls).
     - WebGL2 natively supports `gl.REPEAT` on non-power-of-two (NPOT) textures and matches Cocos2D's exact bottom-left orthographic projection (`ortho(0, 480, 0, 320)`), enabling 1-to-1 porting of Objective-C physics, rendering, camera, UI, and plist atlases with zero Y-flip or angle-inversion bugs.
   - `CC_CONTENT_SCALE_FACTOR = 2`:
     - Logical screen: `480 x 320` points (`Common.SCREEN()`).
     - Backing WebGL2 canvas: `960 x 640` pixels.
     - `CCTexture2D`: `pixelsWide = img.width`, `pixelsHigh = img.height`, `contentSize = { width: img.width / 2, height: img.height / 2 }`.
     - `FileCache.get_cgrect_from_plist`: parses original `.plist` XML `textureRect` in pixels and divides by `CC_CONTENT_SCALE_FACTOR` (matching `CC_RECT_PIXELS_TO_POINTS`), so `CSF_CCSprite` (`scale * 2`), non-CSF Retina sprites (`logo_base_retina`), and `1 / CC_CONTENT_SCALE_FACTOR` child labels match original iPhone Retina layout pixel-for-pixel.
     - `CCLabelTTF`: renders crisp 2x text using `'Carton Six'` font on an offscreen 2D canvas uploaded as a WebGL texture.
     - `CCLabelBMFont`: parses original `carton_six_13.fnt` / `carton_six_30.fnt` and renders bitmap glyph quads from `carton_six_*.png`.

3. **Desktop + Mobile Controls**:
   - Full Mouse & Touch support (tap/click to jump/hold-float, drag/swipe to air-dash, menus, popups, scroll lists, wheel spinner).
   - Full Desktop Keyboard support:
     - `Space` / `ArrowUp` / `KeyW` / `KeyZ`: Jump / Double & Triple Jump / Hold to Jump Higher & Float / Rocket Thrust / Cape Fly Up / Fire Cannon / Detach SwingVine
     - `ArrowRight` / `KeyD` / `KeyX` / `ShiftLeft` / `ShiftRight`: Air Dash (hold `ArrowUp`/`ArrowDown` with dash key for angled dash)
     - `KeyE` / `KeyC` / `Enter`: Use Equipped Item (hold for Clock slow-motion)
     - `Escape` / `KeyP`: Pause / Resume (also skips Intro animation)

4. **Assets (`assets/`)**:
   - `assets/img/` — all runtime PNGs (excluding iOS app icons & fps debug sheet)
   - `assets/plist/` — original Cocos2D `.plist` sprite atlases (parsed at runtime)
   - `assets/levels/` — all 117 original `.map` JSON level files
   - `assets/sfx/` — all 54 original `.wav` sound effects
   - `assets/music/` — all 13 original `.mp3` music tracks (supporting day/night dual-track crossfading & invincible jingle)
   - `assets/fonts/` — `Carton_Six.ttf`, `carton_six_13.fnt`, `carton_six_30.fnt`

5. **Persistence & Non-Gameplay SDK Stubs**:
   - `DataStore.js` persists all keys in `localStorage` under `speedypups_v1_`.
   - AdColony, iAds, Fiksu, ApportableFacebookSDK, Twitter, iRate, IAP store, and remote PHP tracking/daily-login server calls are cleanly no-op'd or replaced with offline browser-safe behavior (`DailyLoginPrizeManager` awards local daily prizes based on local calendar date without showing a dead "Connecting..." dialog; IAP coin purchases are hidden/disabled offline).

6. **Debug Handle (`window.__GAME_DEBUG__`)**:
   - Exposes scene inspection, player position/state, score/bones/coins/lives, challenge/world helpers, direct scene launchers (`startMenu`, `startFreeRun`, `startChallenge`, `startCapeGame`, `startFreePups`, `unlockAll`, `addBones`, `addCoins`, `triggerBoss`, etc.) for deterministic Playwright QA.

---

## Directory Structure

```text
SpeedyPupsWeb/
|- index.html
|- run.sh                      # Serves on port 8103
|- AGENTS.md
|- PLAN.md
|- assets/
|  |- img/
|  |- plist/
|  |- levels/
|  |- sfx/
|  |- music/
|  '- fonts/
'- src/
   |- Main.js                  # Entry point & window.__GAME_DEBUG__
   |- GameMain.js              # Maps Classes/GameMain.m
   |- cocos/                   # Cocos2D 2.x WebGL2 runtime
   |  |- GLRenderer.js
   |  |- CCDirector.js
   |  |- CCNode.js
   |  |- CCSprite.js
   |  |- CCAction.js
   |  |- CCLabel.js
   |  |- CCMenu.js
   |  |- CCTexture.js
   |  '- BatchDraw.js
   |- util/                    # Maps Classes/util/
   |- user/                    # Maps Classes/user/
   |- loading/                 # Maps Classes/loading/
   |- intro/                   # Maps Classes/intro/
   |- menu/                    # Maps Classes/menu/
   '- game/
      |- core/                 # Maps Classes/game/core/
      |- bglayer/              # Maps Classes/game/bglayer/
      |- island/               # Maps Classes/game/island/
      |- map/                  # Maps Classes/game/map/
      |- player/               # Maps Classes/game/player/
      |- playereffect/         # Maps Classes/game/playereffect/
      |- gameobject/           # Maps Classes/game/gameobject/
      |- particle/             # Maps Classes/game/particle/
      |- tutorial/             # Maps Classes/game/tutorial/
      |- uilayer/              # Maps Classes/game/uilayer/
      |- capegame/             # Maps Classes/game/capegame/
      '- freepups/             # Maps Classes/game/freepups/
```

---

## Coding Conventions

- Always inspect the matching Objective-C `.h`/`.m` file in `_source/speedypups_ccv2/Classes/` before porting.
- Preserve original class names, method semantics, physics constants, hitboxes, z-orders, sound keys, and event types (`GEventType_*`).
- Never use build steps, TypeScript, or third-party packages.
- Always run `node --check` on modified JS files.
