import {
  CCScene,
  CCLayerColor,
  CCSprite,
  CSF_CCSprite,
  CCSpriteFrame,
  CCTextureCache,
  CCLabelBMFont,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  ccc4,
} from '../cocos/index.js';
import { Common, CGPointAdd } from '../util/Common.js';
import { FileCache } from '../util/FileCache.js';
import { AudioManager } from '../util/AudioManager.js';
import { Resource, TEX_SPOTCOS_LOGO_SS } from '../util/Resource.js';
import { GameItemCommon } from '../user/GameItemCommon.js';
import { MapLoader } from '../game/map/MapLoader.js';

const LOADING_ICON = 'load_icon.png';
const LOADING_IMG = 'loadinganim.png';
const LOADING_PLIST = 'loadinganim';
const SPOTCOS_LOGO_IMG = 'spotcos_logo_ss.png';

class OrigPtCCSpr extends CSF_CCSprite {
  constructor() {
    super();
    this.origpt = ccp(0, 0);
  }
}

export class LoadingScene extends CCScene {
  static cons() {
    return LoadingScene.node();
  }

  constructor() {
    super();
    this.finished_loading = false;
    this.on_finish = null;
    this.loading_letters = [];
    this.letters_tex = null;
    this.paw_tex = null;
    this.bg_tex = null;
    this.spotcos_logo_ss = null;
    this.goober = null;
    this.bg = null;
    this.arr_anim_i = 0;
    this.anim_ct = 0;
    this._disposed = false;
    this._initScene();
  }

  get_splashtex_str() {
    if (CC_CONTENT_SCALE_FACTOR() > 1.05) {
      return 'Default@2x.png';
    }
    return 'Default.png';
  }

  _fitSplashBg() {
    if (!this.bg || !this.bg_tex || !this.bg_tex.loaded) return;
    this.bg.setScale(1);
    const bb = this.bg.boundingBox();
    if (bb.size.height > 0 && bb.size.width > 0) {
      this.bg.setScaleX(Common.SCREEN().height / bb.size.height);
      this.bg.setScaleY(Common.SCREEN().width / bb.size.width);
    }
  }

  _initScene() {
    // Subtle fallback color behind splash while Default@2x.png decodes
    this.addChild(CCLayerColor.layerWithColor(ccc4(216, 166, 122, 255)), -1);

    const texCache = CCTextureCache.sharedTextureCache();
    const splashtex_str = this.get_splashtex_str();
    this.bg_tex = texCache.addImage(splashtex_str);
    this.spotcos_logo_ss = texCache.addImage(SPOTCOS_LOGO_IMG);

    this.bg = CCSprite.spriteWithTexture(this.bg_tex);
    this.bg.setPosition(Common.screen_pctwid(0.5, 0.5));
    this.bg.setRotation(90);
    if (this.bg_tex && this.bg_tex.loaded) {
      this._fitSplashBg();
    } else if (this.bg_tex) {
      this.bg_tex.onLoad(() => this._fitSplashBg());
    }
    this.addChild(this.bg);

    this.paw_tex = texCache.addImage(LOADING_ICON);
    this.letters_tex = texCache.addImage(LOADING_IMG);

    const wordanchor = ccp(Common.SCREEN().width - 190 - 40, Common.SCREEN().height - 40);

    const icon = CSF_CCSprite.spriteWithTexture(this.paw_tex);
    icon.setAnchorPoint(ccp(0, 0));
    icon.setPosition(CGPointAdd(wordanchor, ccp(-20, -20)));
    this.addChild(icon);

    this.goober = CSF_CCSprite.node();
    this.goober.setAnchorPoint(ccp(0, 0));
    this.goober.setPosition(ccp(10 * CC_CONTENT_SCALE_FACTOR(), 12 * CC_CONTENT_SCALE_FACTOR()));
    this.goober.csf_setScale(0.5);
    this.addChild(this.goober);

    // Load tiny splash plists & textures so letters and goober animate immediately
    this._setupLettersAndGoober(wordanchor);
  }

  _setupLettersAndGoober(wordanchor) {
    const buildLetters = () => {
      if (this._disposed || this.loading_letters.length > 0) return;
      const defs = [
        ['L', ccp(55, 0)],
        ['O', ccp(72, 0)],
        ['A', ccp(90, 0)],
        ['D', ccp(110, 0)],
        ['I', ccp(124, 0)],
        ['N', ccp(138, 0)],
        ['G', ccp(155, 0)],
        ['dot', ccp(169, -10)],
        ['dot', ccp(175, -10)],
        ['dot', ccp(181, -10)],
      ];
      for (let i = 0; i < defs.length; i++) {
        const [name, offset] = defs[i];
        this.loading_letters.push(this.letter(name, CGPointAdd(offset, wordanchor)));
      }
    };

    const buildGoober = () => {
      if (this._disposed || !this.goober || !this.spotcos_logo_ss) return;
      const animFrames = [];
      const keys = ['goober1', 'goober2'];
      for (let i = 0; i < keys.length; i++) {
        const rect = FileCache.get_cgrect_from_plist(TEX_SPOTCOS_LOGO_SS, keys[i]);
        animFrames.push(CCSpriteFrame.frameWithTexture(this.spotcos_logo_ss, rect));
      }
      this.goober.runAction(Common.make_anim_frames(animFrames, 0.3));

      const spotcosRect = FileCache.get_cgrect_from_plist(TEX_SPOTCOS_LOGO_SS, 'spotcos');
      const spotcos_logo = CCSprite.spriteWithTexture(this.spotcos_logo_ss, spotcosRect);
      spotcos_logo.setScale(0.7);
      spotcos_logo.setPosition(ccp((spotcosRect.size.width / 2) * this.goober.csf_scale(), -7));
      this.goober.addChild(spotcos_logo);
    };

    if (FileCache.has_file(LOADING_PLIST)) {
      buildLetters();
    } else {
      FileCache.cache_file(LOADING_PLIST).then(() => buildLetters()).catch(() => {});
    }

    if (FileCache.has_file(TEX_SPOTCOS_LOGO_SS)) {
      buildGoober();
    } else {
      FileCache.cache_file(TEX_SPOTCOS_LOGO_SS).then(() => buildGoober()).catch(() => {});
    }
  }

  letter(letterName, pt) {
    const l = OrigPtCCSpr.spriteWithTexture(
      this.letters_tex,
      FileCache.get_cgrect_from_plist(LOADING_PLIST, letterName)
    );
    l.setPosition(pt);
    l.origpt = ccp(pt.x, pt.y);
    this.addChild(l);
    return l;
  }

  load_with_callback(cb) {
    this.finished_loading = false;
    this.on_finish = cb;
    this.async_load();
    this.schedule(this.update);
  }

  async_load() {
    const fontsReady =
      typeof document !== 'undefined' && document.fonts && document.fonts.ready
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve();

    Promise.all([
      Promise.resolve().then(() => CCLabelBMFont.preloadFonts()).catch((e) => console.warn('BMFont preload:', e)),
      Promise.resolve().then(() => FileCache.precache_files()).catch((e) => console.warn('Plist preload:', e)),
      Promise.resolve().then(() => Resource.load_all()).catch((e) => console.warn('Resource preload:', e)),
      Promise.resolve().then(() => MapLoader.precache_all_maps()).catch((e) => console.warn('Map preload:', e)),
      Promise.resolve().then(() => AudioManager.begin_load()).catch((e) => console.warn('Audio preload:', e)),
      fontsReady,
    ]).then(() => {
      this.finished_loading = true;
    });
  }

  update() {
    if (this.finished_loading) {
      this._disposed = true;
      AudioManager.schedule_update();
      GameItemCommon.cons_after_textures_loaded();
      if (this.goober) {
        this.goober.stopAllActions();
      }
      this.unschedule(this.update);

      const cb = this.on_finish;
      this.on_finish = null;

      this.removeAllChildrenWithCleanup(true);
      const texCache = CCTextureCache.sharedTextureCache();
      if (this.letters_tex) texCache.removeTexture(this.letters_tex);
      if (this.paw_tex) texCache.removeTexture(this.paw_tex);
      texCache.removeTextureForKey(this.get_splashtex_str());
      if (this.spotcos_logo_ss && this.spotcos_logo_ss !== Resource.get_tex(TEX_SPOTCOS_LOGO_SS)) {
        texCache.removeTexture(this.spotcos_logo_ss);
      }
      this.letters_tex = null;
      this.paw_tex = null;
      this.bg_tex = null;
      this.spotcos_logo_ss = null;

      Common.run_callback(cb);
      return;
    }

    if (this.loading_letters.length === 0) return;

    this.anim_ct--;
    if (this.anim_ct <= 0) {
      if (this.arr_anim_i < this.loading_letters.length) {
        const letter = this.loading_letters[this.arr_anim_i];
        letter.setPosition(CGPointAdd(letter.origpt, ccp(0, 20)));
        this.arr_anim_i++;
      } else {
        this.arr_anim_i = 0;
      }
      this.anim_ct = 4;
    }

    for (let i = 0; i < this.loading_letters.length; i++) {
      const letter = this.loading_letters[i];
      letter.setPosition(
        ccp(
          letter.position.x + (letter.origpt.x - letter.position.x) / 4.0,
          letter.position.y + (letter.origpt.y - letter.position.y) / 4.0
        )
      );
    }
  }
}
