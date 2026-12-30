# PLAN.md - Speedy Pups HTML5 Port

## Milestone 1: Architecture, Assets & Core Runtime
- [x] Survey `_source/speedypups_ccv2/` (Classes, Resources, maps, plists, audio, fonts)
- [x] Extract runtime assets into `assets/{img,plist,levels,sfx,music,fonts}/`
- [x] Author `AGENTS.md`, `PLAN.md`, `run.sh` (port `8103`), `index.html`
- [x] Core Cocos2D WebGL2 runtime (`src/cocos/`):
  - [x] `GLRenderer.js` (WebGL2 orthographic Y-up renderer, sprite batching, `GL_REPEAT` polygon drawing, color tinting, alpha blending)
  - [x] `CCTexture.js` (`CCTexture2D`, `CCTextureCache`, async image loader, `CC_CONTENT_SCALE_FACTOR=2`)
  - [x] `CCNode.js` (`CCNode`, `CCScene`, `CCLayer`, `CCLayerColor`, transform hierarchy, `convertToNodeSpace`/`convertToWorldSpace`, `boundingBox`, scheduler)
  - [x] `CCSprite.js` (`CCSprite`, `CSF_CCSprite`, `CCSpriteFrame`, `RepeatFillSprite`, `BatchSpriteManager`)
  - [x] `CCAction.js` (`CCAnimation`, `CCAnimate`, `CCRepeatForever`, `CCSequence`, `CCCallFunc`, `CCDelayTime`, `CCMoveTo`, `CCScaleTo`, `CCFadeTo`, `CCRotateTo`, `CCEase*`)
  - [x] `CCLabel.js` (`CCLabelTTF`, `CCLabelTTF_Pooled`, `CCLabelBMFont` with `.fnt` parser)
  - [x] `CCMenu.js` (`CCMenu`, `CCMenuItem`, `CCMenuItemSprite`, `CCMenuItemImage`, `CCMenuItemLabel`)
  - [x] `BatchDraw.js` (`GLRenderObject`, `BatchDraw` z-bucket triangle batcher)
  - [x] `CCDirector.js` (scene stack, `runWithScene`/`replaceScene`/`pushScene`/`popScene`, 60fps loop, freeze_frame, framemodct, unified mouse/touch/keyboard input)
- [x] Core Utilities & User Data (`src/util/`, `src/user/`):
  - [x] `Vec3D.js`, `PolyLib.js`, `Common.js`, `DataStore.js`, `GEventDispatcher.js`, `ObjectPool.js`, `WeightedSorter.js`, `GameModeCallback.js`
  - [x] `Resource.js`, `FileCache.js` (XML `.plist` parser), `AudioManager.js` (Web Audio SFX + dual-track day/night BGM crossfade + invincible BGM), `TouchTrackingLayer.js`
  - [x] `UserInventory.js`, `FreeRunStartAtManager.js`, `GameItemCommon.js`, `ExtrasManager.js`, `DailyLoginPrizeManager.js` (offline local daily check), `ScoreManager.js`, `GameEngineStats.js`
  - [x] `GameMain.js` & `Main.js` (with `window.__GAME_DEBUG__`)

## Milestone 2: Playable Vertical Slice (Boot -> Intro -> Menu -> World 1 Free Run)
- [x] `src/loading/LoadingScene.js`
- [x] `src/intro/` (`IntroAnim.js`, `IntroAnimFrame1..6.js`)
- [x] Core Game Engine (`src/game/core/`):
  - [x] `GameEngineLayer.js`, `GamePhysicsImplementation.js`, `GameControlImplementation.js` (mouse/touch + keyboard), `GameRenderImplementation.js`, `PhysicsEnabledObject.js`
- [x] Islands (`src/game/island/`):
  - [x] `Island.js`, `LineIsland.js`, `CaveLineIsland.js`, `BridgeIsland.js`, `LabLineIsland.js`
- [x] Maps & AutoLevel (`src/game/map/`):
  - [x] `MapLoader.js`, `MapSection.js`, `AutoLevel.js`, `AutoLevelState.js`, `AutoLevelState_World1.js`, `AutoLevelState_World2.js`, `AutoLevelState_World3.js`, `BossRushAutoLevel.js`
- [x] Backgrounds (`src/game/bglayer/`):
  - [x] `BGLayer.js`, `BackgroundObject.js`, `BGTimeManager.js`, `CloudGenerator.js`, `LabBGObject.js`, `World1BGLayerSet.js`, `World2BGLayerSet.js`, `World3BGLayerSet.js`, `Lab1BGLayerSet.js`, `Lab2BGLayerSet.js`, `Lab3BGLayerSet.js`
- [x] Player & Effects (`src/game/player/`, `src/game/playereffect/`):
  - [x] `Player.js`, `MagnetItemEffect.js`, `UsedItem.js`
  - [x] `PlayerEffectParams.js`, `DashEffect.js`, `DogRocketEffect.js`, `FlashEffect.js`, `HitEffect.js`, `SplashEffect.js`, `BlockerEffect.js`
- [x] Verify vertical slice in headless Chromium (Playwright)

## Milestone 3: Full Game Content (All Objects, Enemies, 3 Bosses, Cape Game, Menus, UI, Challenges)
- [x] Particles (`src/game/particle/` — all 17 particle classes)
- [x] Game Objects & Obstacles (`src/game/gameobject/`):
  - [x] `GameObject.js`, `DogShadow.js`, `DogBone.js`, `Coin.js`, `OneUpObject.js`, `TreatPickup.js`, `ItemGen.js`, `DogCape.js`, `DogCapeEffect.js`, `CheckPoint.js`, `ChallengeEnd.js`, `GroundDetail.js`, `IslandFill.js`, `Water.js`, `FishGenerator.js`, `BirdFlock.js`, `World1ParticleGenerator.js`
  - [x] `Spike.js`, `SpikeVine.js`, `Blocker.js`, `JumpPad.js`, `SpeedUp.js`, `RocketWall.js`, `BreakableWall.js`, `CameraArea.js`, `SwingVine.js`, `ElectricWall.js`, `Cannon.js`, `LabEntrance.js`, `LabExit.js`, `LabWall.js`, `FadeOutLabWall.js`, `LabHandRail.js`, `FreeRunProgressDisplay.js`, `EnemyAlert.js`
- [x] Enemies & All Bosses (`src/game/gameobject/`):
  - [x] `MinionRobot.js`, `LauncherRobot.js`, `LauncherRocket.js`, `CopterRobot.js`, `CopterRobotLoader.js`, `EnemyBomb.js`
  - [x] `SubBoss.js`, `SubBossLoader.js`, `RobotBossLoader.js`
  - [x] `NRobotBoss.js` + `NRobotBossComponents.js` (World 1 Boss)
  - [x] `VolleyRobotBoss.js` + `VolleyRobotBossComponents.js` + `VolleyRobotBossFistProjectile.js` (World 2 Boss)
- [x] Tutorials (`src/game/tutorial/`): `TutorialLauncher.js`, `TutorialEnd.js`, `TutorialAnim.js`, `TutorialProf.js`
- [x] Cape Minigame, World 3 Boss & Credits (`src/game/capegame/`):
  - [x] `CapeGameEngineLayer.js`, `CapeGameEngineLayer_CreditsScene.js`, `CapeGamePlayer.js`, `CapeGameBone.js`, `CapeGameSpikeVine.js`, `CapeGameEnd.js`, `CapeTutorialLauncher.js`, `CapeGameUILayer.js`, `CapeGameBossCat.js`, `CapeGameBossBomb.js`, `CreditsFlybyObject.js`
- [x] Free Pups Cutscene (`src/game/freepups/FreePupsAnim.js`)
- [x] Challenges (`src/game/challenge/Challenge.js` — all 30 challenges)
- [x] In-Game UI & HUD (`src/game/uilayer/`):
  - [x] `UILayer.js`, `UICommon.js`, `IngameUI.js`, `PauseUI.js`, `GameOverUI.js`, `AskContinueUI.js`, `ChallengeEndUI.js`, `UIEnemyAlert.js`, `UIWaterAlert.js`
  - [x] `UIAnim.js`, `UIIngameAnimation.js`, `GameStartAnim.js`, `BoneCollectUIAnimation.js`, `CoinCollectUIAnimation.js`, `ItemUseUIAnimation.js`, `ScoreComboAnimation.js`, `ChallengeInfoTitleCardAnimation.js`, `FillerProgressUIAnimation.js`, `FreeRunProgressAnimation.js`, `FreeRunStartAtUnlockUIAnimation.js`
- [x] Full Main Menu, Shop, Char Select, World Select, Challenge Select & Inventory (`src/menu/`):
  - [x] `MainMenuLayer.js`, `MainMenuBGLayer.js`, `MenuCommon.js`, `BasePopup.js`, `DailyLoginPopup.js`, `ShopRecord.js`, `ShopListTouchButton.js`, `ShopTabTouchButton.js`, `SpinButton.js`, `ShopBuyBoneFlyoutParticle.js`, `ShopBuyFlyoffTextParticle.js`
  - [x] `details/CharSelAnim.js`, `details/Flowers.js`, `details/Shopkeeper.js`
  - [x] `nmenu_pages/NMenuPlayPage.js`, `nmenu_pages/NMenuCharSelectPage.js`, `nmenu_pages/NMenuWorldSelectPage.js`, `NMenuTabShopPage.js`
  - [x] `ChallengeModeSelect.js`
  - [x] `MainMenuInventoryLayer.js`, `InventoryLayerTab.js`, `inventory_tab_panes/InventoryLayerTabScrollList.js`, `InventoryTabPane_Inventory.js`, `InventoryTabPane_Upgrades.js`, `InventoryTabPane_Prizes.js`, `InventoryTabPane_Extras.js`, `InventoryTabPane_Settings.js`, `ExtrasArtPopup.js`, `ExtrasUnlockPopup.js`

## Milestone 4: Reviewer Independent QA & Sign-Off
- [x] Full Playwright headless Chromium test suite on port `8103` (zero 404s, zero console/page errors)
- [x] Visual inspection of 51 screenshots across Loading, Intro, Main Menu, Shop, Char Select, World Select, Challenge Select, Inventory/Wheel/Extras/Settings, World 1/2/3 & Lab gameplay, Boss fights, Cape Minigame, FreePups, Pause/Game Over/Continue
- [x] Fix all Reviewer-reported defects across 3 QA passes until clean PASS sign-off
- [x] Clean local git commits (no push)
