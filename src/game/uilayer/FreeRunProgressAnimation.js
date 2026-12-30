import {
  CCSprite,
  CSF_CCSprite,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  ccc3,
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { FreeRunStartAtManager } from '../../user/FreeRunStartAtManager.js';
import { Player } from '../player/Player.js';
import {
  ChallengeInfoTitleCardAnimation,
  TitleCardMode_DOWN,
  TitleCardMode_STAY,
} from './ChallengeInfoTitleCardAnimation.js';

const DEFAULT_TRANS_LEN = 20;
const DEFAULT_STAY_LEN = 175;
const XPOS = 0.5;
const DEFAULT_YPOS_START = 1.3;
const DEFAULT_YPOS_END = 0.875;

export class FreeRunProgressAnimation extends ChallengeInfoTitleCardAnimation {
  constructor() {
    super();
    this._last_mode = TitleCardMode_DOWN;
  }

  static cons_at(pos) {
    return FreeRunProgressAnimation.node().cons_at(pos);
  }

  cons_at(pos) {
    this.TRANS_LEN = DEFAULT_TRANS_LEN;
    this.STAY_LEN = DEFAULT_STAY_LEN;
    this.YPOS_START = DEFAULT_YPOS_START;
    this.YPOS_END = DEFAULT_YPOS_END;

    this.setScale(1);

    this.base = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'progresspanel')
    );
    this.base.setPosition(Common.screen_pctwid(XPOS, this.YPOS_START));
    this.addChild(this.base);

    this.ct = 1;
    this.mode = TitleCardMode_DOWN;
    this._last_mode = TitleCardMode_DOWN;
    this.animct = this.TRANS_LEN;

    const csf = CC_CONTENT_SCALE_FACTOR();
    this.base.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(this.base, 0.025, 0.8),
        ccc3(200, 30, 30),
        14,
        'Now Entering...'
      )
        .anchor_pt(ccp(0, 0.5))
        .set_scale(1 / csf)
    );

    this.base.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(this.base, 0.2, 0.4),
        ccc3(0, 0, 0),
        28,
        FreeRunStartAtManager.name_for_loc(pos)
      )
        .anchor_pt(ccp(0, 0.5))
        .set_scale(1 / csf)
    );

    const tr = FreeRunStartAtManager.get_icon_for_loc(pos);
    if (tr) {
      this.base.addChild(
        CCSprite.spriteWithTexture(tr.tex, tr.rect).pos(Common.pct_of_obj(this.base, 0.75, 0.45))
      );
    }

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
