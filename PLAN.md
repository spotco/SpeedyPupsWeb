# PLAN.md - Speedy Pups HTML5 Port

## Milestone 1: Architecture, Assets & Core Runtime
- [x] Survey `_source/speedypups_ccv2/` (Classes, Resources, maps, plists, audio, fonts)
- [x] Extract runtime assets into `assets/{img,plist,levels,sfx,music,fonts}/`
- [x] Author `AGENTS.md`, `PLAN.md`, `run.sh` (port `8103`), `index.html`
- [ ] Core Cocos2D WebGL2 runtime (`src/cocos/`):
  - [ ] `GLRenderer.js` (WebGL2 orthographic Y-up renderer, sprite batching, `GL_REPEAT` polygon drawing, color tinting, alpha blending)
  - [ ] `CCTexture.js` (`CCTexture2D`, `CCTextureCache`, async image loader, `CC_CONTENT_SCALE_FACTOR=2`)
  - [ ] `CCNode.js` (`CCNode`, `CCScene`, `CCLayer`, `CCLayerColor`, transform hierarchy, `convertToNodeSpace`/`convertToWorldSpace`, `boundingBox`, scheduler)
  - [ ] `CCSprite.js` (`CCSprite`, `CSF_CCSprite`, `CCSpriteFrame`, `RepeatFillSprite`, `BatchSpriteManager`)
  - [ ] `CCAction.js` (`CCAnimation`, `CCAnimate`, `CCRepeatForever`, `CCSequence`, `CCCallFunc`, `CCDelayTime`, `CCMoveTo`, `CCScaleTo`, `CCFadeTo`, `CCRotateTo`, `CCEase*`)
  - [ ] `CCLabel.js` (`CCLabelTTF`, `CCLabelTTF_Pooled`, `CCLabelBMFont` with `.fnt` parser)
  - [ ] `CCMenu.js` (`CCMenu`, `CCMenuItem`, `CCMenuItemSprite`, `CCMenuItemImage`, `CCMenuItemLabel`)
  - [ ] `BatchDraw.js` (`GLRenderObject`, `BatchDraw` z-bucket triangle batcher)
  - [ ] `CCDirector.js` (scene stack, `runWithScene`/`replaceScene`/`pushScene`/`popScene`, 60fps loop, freeze_frame, framemodct, unified mouse/touch/keyboard input)
- [ ] Core Utilities & User Data (`src/util/`, `src/user/`):
  - [ ] `Vec3D.js`, `PolyLib.js`, `Common.js`, `DataStore.js`, `GEventDispatcher.js`, `ObjectPool.js`, `WeightedSorter.js`, `GameModeCallback.js`
  - [ ] `Resource.js`, `FileCache.js` (XML `.plist` parser), `AudioManager.js` (Web Audio SFX + dual-track day/night BGM crossfade + invincible BGM), `TouchTrackingLayer.js`
  - [ ] `UserInventory.js`, `FreeRunStartAtManager.js`, `GameItemCommon.js`, `ExtrasManager.js`, `DailyLoginPrizeManager.js` (offline local daily check), `ScoreManager.js`, `GameEngineStats.js`
  - [ ] `GameMain.js` & `Main.js` (with `window.__GAME_DEBUG__`)

## Milestone 2: Playable Vertical Slice (Boot -> Intro -> Menu -> World 1 Free Run)
- [ ] `src/loading/LoadingScene.js`
- [ ] `src/intro/` (`IntroAnim.js`, `IntroAnimFrame1..6.js`)
- [ ] Core Game Engine (`src/game/core/`):
  - [ ] `GameEngineLayer.js`, `GamePhysicsImplementation.js`, `GameControlImplementation.js` (mouse/touch + keyboard), `GameRenderImplementation.js`, `PhysicsEnabledObject.js`
- [ ] Islands (`src/game/island/`):
  - [ ] `Island.js`, `LineIsland.js`, `CaveLineIsland.js`, `BridgeIsland.js`, `LabLineIsland.js`
- [ ] Maps & AutoLevel (`src/game/map/`):
  - [ ] `MapLoader.js`, `MapSection.js`, `AutoLevel.js`, `AutoLevelState.js`, `AutoLevelState_World1.js`, `AutoLevelState_World2.js`, `AutoLevelState_World3.js`, `BossRushAutoLevel.js`
- [ ] Backgrounds (`src/game/bglayer/`):
  - [ ] `BGLayer.js`, `BackgroundObject.js`, `BGTimeManager.js`, `CloudGenerator.js`, `LabBGObject.js`, `World1BGLayerSet.js`, `World2BGLayerSet.js`, `World3BGLayerSet.js`, `Lab1BGLayerSet.js`, `Lab2BGLayerSet.js`, `Lab3BGLayerSet.js`
- [ ] Player & Effects (`src/game/player/`, `src/game/playereffect/`):
  - [ ] `Player.js`, `MagnetItemEffect.js`, `UsedItem.js`
  - [ ] `PlayerEffectParams.js`, `DashEffect.js`, `DogRocketEffect.js`, `FlashEffect.js`, `HitEffect.js`, `SplashEffect.js`, `BlockerEffect.js`
- [ ] Verify vertical slice in headless Chromium (Playwright)

## Milestone 3: Full Game Content (All Objects, Enemies, 3 Bosses, Cape Game, Menus, UI, Challenges)
- [ ] Particles (`src/game/particle/` — all 17 particle classes)
- [ ] Game Objects & Obstacles (`src/game/gameobject/`):
  - [ ] `GameObject.js`, `DogShadow.js`, `DogBone.js`, `Coin.js`, `OneUpObject.js`, `TreatPickup.js`, `ItemGen.js`, `DogCape.js`, `DogCapeEffect.js`, `CheckPoint.js`, `ChallengeEnd.js`, `GroundDetail.js`, `IslandFill.js`, `Water.js`, `FishGenerator.js`, `BirdFlock.js`, `World1ParticleGenerator.js`
  - [ ] `Spike.js`, `SpikeVine.js`, `Blocker.js`, `JumpPad.js`, `SpeedUp.js`, `RocketWall.js`, `BreakableWall.js`, `CameraArea.js`, `SwingVine.js`, `ElectricWall.js`, `Cannon.js`, `LabEntrance.js`, `LabExit.js`, `LabWall.js`, `FadeOutLabWall.js`, `LabHandRail.js`, `FreeRunProgressDisplay.js`, `EnemyAlert.js`
- [ ] Enemies & All Bosses (`src/game/gameobject/`):
  - [ ] `MinionRobot.js`, `LauncherRobot.js`, `LauncherRocket.js`, `CopterRobot.js`, `CopterRobotLoader.js`, `EnemyBomb.js`
  - [ ] `SubBoss.js`, `SubBossLoader.js`, `RobotBossLoader.js`
  - [ ] `NRobotBoss.js` + `NRobotBossComponents.js` (World 1 Boss)
  - [ ] `VolleyRobotBoss.js` + `VolleyRobotBossComponents.js` + `VolleyRobotBossFistProjectile.js` (World 2 Boss)
- [ ] Tutorials (`src/game/tutorial/`): `TutorialLauncher.js`, `TutorialEnd.js`, `TutorialAnim.js`, `TutorialProf.js`
- [ ] Cape Minigame, World 3 Boss & Credits (`src/game/capegame/`):
  - [ ] `CapeGameEngineLayer.js`, `CapeGameEngineLayer_CreditsScene.js`, `CapeGamePlayer.js`, `CapeGameBone.js`, `CapeGameSpikeVine.js`, `CapeGameEnd.js`, `CapeTutorialLauncher.js`, `CapeGameUILayer.js`, `CapeGameBossCat.js`, `CapeGameBossBomb.js`, `CreditsFlybyObject.js`
- [ ] Free Pups Cutscene (`src/game/freepups/FreePupsAnim.js`)
- [ ] Challenges (`src/game/challenge/Challenge.js` — all 30 challenges)
- [ ] In-Game UI & HUD (`src/game/uilayer/`):
  - [ ] `UILayer.js`, `UICommon.js`, `IngameUI.js`, `PauseUI.js`, `GameOverUI.js`, `AskContinueUI.js`, `ChallengeEndUI.js`, `UIEnemyAlert.js`, `UIWaterAlert.js`
  - [ ] `UIAnim.js`, `UIIngameAnimation.js`, `GameStartAnim.js`, `BoneCollectUIAnimation.js`, `CoinCollectUIAnimation.js`, `ItemUseUIAnimation.js`, `ScoreComboAnimation.js`, `ChallengeInfoTitleCardAnimation.js`, `FillerProgressUIAnimation.js`, `FreeRunProgressAnimation.js`, `FreeRunStartAtUnlockUIAnimation.js`
- [ ] Full Main Menu, Shop, Char Select, World Select, Challenge Select & Inventory (`src/menu/`):
  - [ ] `MainMenuLayer.js`, `MainMenuBGLayer.js`, `MenuCommon.js`, `BasePopup.js`, `DailyLoginPopup.js`, `ShopRecord.js`, `ShopListTouchButton.js`, `ShopTabTouchButton.js`, `SpinButton.js`, `ShopBuyBoneFlyoutParticle.js`, `ShopBuyFlyoffTextParticle.js`
  - [ ] `details/CharSelAnim.js`, `details/Flowers.js`, `details/Shopkeeper.js`
  - [ ] `nmenu_pages/NMenuPlayPage.js`, `NMenuCharSelectPage.js`, `NMenuWorldSelectPage.js`, `NMenuTabShopPage.js`
  - [ ] `ChallengeModeSelect.js`
  - [ ] `MainMenuInventoryLayer.js`, `InventoryLayerTab.js`, `inventory_tab_panes/InventoryLayerTabScrollList.js`, `InventoryTabPane_Inventory.js`, `InventoryTabPane_Upgrades.js`, `InventoryTabPane_Prizes.js`, `InventoryTabPane_Extras.js`, `InventoryTabPane_Settings.js`, `ExtrasArtPopup.js`, `ExtrasUnlockPopup.js`

## Milestone 4: Reviewer Independent QA & Sign-Off
- [ ] Full Playwright headless Chromium test suite on port `8103` (zero 404s, zero console/page errors)
- [ ] Visual inspection of screenshots across Loading, Intro, Main Menu, Shop, Char Select, World Select, Challenge Select, Inventory/Wheel/Extras, World 1/2/3 & Lab gameplay, Boss fights, Cape Minigame, Pause/Game Over/Challenge End
- [ ] Fix all Reviewer-reported defects until clean PASS sign-off
- [ ] Clean local git commits (no push)
