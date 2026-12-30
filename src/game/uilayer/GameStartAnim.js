import { CCSprite } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_READY, SFX_GO } from '../../util/AudioManager.js';
import { GEventDispatcher } from '../../util/GEventDispatcher.js';
import { Player } from '../player/Player.js';
import { UIAnim } from './UIAnim.js';

export class GameStartAnim extends UIAnim {
  constructor() {
    super();
    this.readyimg = null;
    this.goimg = null;
    this.played_ready = false;
    this.played_go = false;
    this.anim_length = 75.0;
    this.ct = 0;
  }

  static cons_with_callback(cb) {
    const n = GameStartAnim.node();
    n.anim_complete = cb;
    n.cons_anim();
    GEventDispatcher.add_listener(n);
    return n;
  }

  cons_anim() {
    const tex = Resource.get_tex(TEX_UI_INGAMEUI_SS);
    this.readyimg = CCSprite.spriteWithTexture(
      tex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'READY')
    );
    this.goimg = CCSprite.spriteWithTexture(
      tex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'GO')
    );

    this.addChild(this.readyimg);
    this.addChild(this.goimg);
    this.setPosition(Common.screen_pctwid(0.5, 0.5));

    this.readyimg.setOpacity(0);
    this.goimg.setOpacity(0);

    this.anim_length = 75.0 / Common.get_dt_Scale();
    this.ct = Math.trunc(this.anim_length);
  }

  update() {
    this.ct--;
    if (this.ct <= 0) {
      this.anim_finished();
      return;
    }

    const half = this.anim_length / 2;
    if (this.ct > half) {
      let o = this.ct - half;
      o = (o / half) * 200 + 55;

      this.goimg.setOpacity(0);
      this.readyimg.setOpacity(Math.trunc(o));

      if (!this.played_ready) {
        AudioManager.playsfx(SFX_READY);
        this.played_ready = true;
      }
    } else {
      let o = this.ct;
      o = (o / half) * 200 + 55;

      this.readyimg.setOpacity(0);
      this.goimg.setOpacity(Math.trunc(o));

      if (!this.played_go) {
        AudioManager.playsfx(SFX_GO);
        Player.character_bark();
        this.played_go = true;
      }
    }
  }
}
