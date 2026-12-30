import { CCSprite } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_CHEER } from '../../util/AudioManager.js';
import { Player } from '../player/Player.js';
import { UIIngameAnimation } from './UIIngameAnimation.js';

export class ScoreComboAnimation extends UIIngameAnimation {
  constructor() {
    super();
    this.is_in = true;
    this.hold = false;
    this.pct = 1;
  }

  static cons_combo(combo) {
    return ScoreComboAnimation.node().cons_combo(combo);
  }

  cons_combo(combo) {
    const comboInt = Math.max(2, Math.min(5, Math.trunc(combo)));
    this.addChild(
      CCSprite.spriteWithTexture(
        Resource.get_tex(TEX_UI_INGAMEUI_SS),
        FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, `combo_${comboInt}`)
      )
    );

    this.csf_setScale(4);
    this.setOpacity(0);
    this.setPosition(Common.screen_pctwid(0.5, 0.7));
    Player.character_bark();
    AudioManager.playsfx(SFX_CHEER);
    this.ct = 1;
    this.pct = 1;
    this.is_in = true;
    this.hold = false;

    return this;
  }

  update() {
    const dtScale = Common.get_dt_Scale();
    if (this.is_in) {
      this.pct = Math.max(0, this.pct - 0.035 * dtScale);
      this.csf_setScale(this.pct * 3 + 1);
      this.setOpacity((1 - this.pct) * 255);
      if (this.pct <= 0) {
        this.is_in = false;
        this.hold = true;
        this.pct = 1;
      }
    } else if (this.hold) {
      this.pct -= 0.05 * dtScale;
      if (this.pct <= 0) {
        this.hold = false;
        this.pct = 1;
      }
    } else {
      this.pct = Math.max(0, this.pct - 0.1 * dtScale);
      this.setOpacity(this.pct * 255);
      if (this.pct <= 0) {
        this.ct = 0;
      }
    }
  }

  setOpacity(opacity) {
    super.setOpacity(opacity);
    for (let i = 0; i < this.children.length; i++) {
      const sprite = this.children[i];
      if (sprite && typeof sprite.setOpacity === 'function') {
        sprite.setOpacity(opacity);
      }
    }
  }
}
