import {
  CCSprite,
  CSF_CCSprite,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  ccc3,
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import {
  Resource,
  TEX_UI_INGAMEUI_SS,
  TEX_FREERUNSTARTICONS,
  TEX_NMENU_ITEMS,
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { FreeRunStartAtManager } from '../../user/FreeRunStartAtManager.js';
import { Player } from '../player/Player.js';
import {
  ChallengeInfoTitleCardAnimation,
  TitleCardMode_DOWN,
  TitleCardMode_STAY,
} from './ChallengeInfoTitleCardAnimation.js';

export const FillerProgressUIAnimation_ONE = 0;
export const FillerProgressUIAnimation_TWO = 1;
export const FillerProgressUIAnimation_THREE = 2;

export const FillerProgressUIAnimationPct = {
  ONE: FillerProgressUIAnimation_ONE,
  TWO: FillerProgressUIAnimation_TWO,
  THREE: FillerProgressUIAnimation_THREE,
};

const DEFAULT_TRANS_LEN = 20;
const DEFAULT_STAY_LEN = 175;
const XPOS = 0.5;
const DEFAULT_YPOS_START = 1.3;
const DEFAULT_YPOS_END = 0.875;

export class FillerProgressUIAnimation extends ChallengeInfoTitleCardAnimation {
  constructor() {
    super();
    this._last_mode = TitleCardMode_DOWN;
  }

  static cons_at(pos, pct) {
    return FillerProgressUIAnimation.node().cons_at(pos, pct);
  }

  cons_at(pos, pct) {
    this.TRANS_LEN = DEFAULT_TRANS_LEN;
    this.STAY_LEN = DEFAULT_STAY_LEN;
    this.YPOS_START = DEFAULT_YPOS_START;
    this.YPOS_END = DEFAULT_YPOS_END;

    this.setScale(1);

    const uiTex = Resource.get_tex(TEX_UI_INGAMEUI_SS);
    this.base = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'progresspanel')
    );
    this.base.setPosition(Common.screen_pctwid(XPOS, this.YPOS_START));
    this.addChild(this.base);

    this.ct = 1;
    this.mode = TitleCardMode_DOWN;
    this._last_mode = TitleCardMode_DOWN;
    this.animct = this.TRANS_LEN;

    this.base.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(this.base, 0.5, 0.84),
        ccc3(20, 20, 20),
        14,
        'Progress'
      )
        .anchor_pt(ccp(0.5, 0.5))
        .set_scale(1 / CC_CONTENT_SCALE_FACTOR())
    );

    this.base.addChild(
      CCSprite.spriteWithTexture(
        uiTex,
        FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'fillerprogressline')
      ).pos(Common.pct_of_obj(this.base, 0.54, 0.24))
    );

    const tr1 = FreeRunStartAtManager.get_icon_for_loc(pos);
    if (tr1) {
      this.base.addChild(
        CCSprite.spriteWithTexture(tr1.tex, tr1.rect)
          .pos(Common.pct_of_obj(this.base, 0.16, 0.285))
          .set_scale(0.6)
      );
    }

    this.base.addChild(
      CCSprite.spriteWithTexture(
        Resource.get_tex(TEX_FREERUNSTARTICONS),
        FileCache.get_cgrect_from_plist(TEX_FREERUNSTARTICONS, 'icon_question')
      )
        .pos(Common.pct_of_obj(this.base, 0.88, 0.285))
        .set_scale(0.6)
    );

    const dogicon = CCSprite.node();
    dogicon.runAction(Common.cons_anim(['dog_selector_0', 'dog_selector_1'], 0.2, TEX_NMENU_ITEMS));
    const dogXPct =
      pct === FillerProgressUIAnimation_ONE
        ? 0.45
        : pct === FillerProgressUIAnimation_TWO
          ? 0.6
          : 0.75;
    dogicon.setPosition(Common.pct_of_obj(this.base, dogXPct, 0.475));
    dogicon.setScale(0.6);
    this.base.addChild(dogicon);

    return this;
  }

  update() {
    super.update();
    if (this._last_mode === TitleCardMode_DOWN && this.mode === TitleCardMode_STAY) {
      Player.character_bark();
    }
    this._last_mode = this.mode;
  }
}
