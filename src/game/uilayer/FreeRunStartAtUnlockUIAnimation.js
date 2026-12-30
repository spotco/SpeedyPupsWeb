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
import {
  ChallengeInfoTitleCardAnimation,
  TitleCardMode_DOWN,
} from './ChallengeInfoTitleCardAnimation.js';

const DEFAULT_TRANS_LEN = 20;
const DEFAULT_STAY_LEN = 175;
const XPOS = 0.5;

export class FreeRunStartAtUnlockUIAnimation extends ChallengeInfoTitleCardAnimation {
  static cons_for_unlocking(startat) {
    return new FreeRunStartAtUnlockUIAnimation().cons_for_unlocking(startat);
  }

  cons_for_unlocking(startat) {
    FreeRunStartAtManager.set_starting_loc(startat);
    this.TRANS_LEN = DEFAULT_TRANS_LEN;
    this.STAY_LEN = DEFAULT_STAY_LEN;
    this.YPOS_START = -0.3;
    this.YPOS_END = 0.125;

    this.setScale(1);

    this.base = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'challengeintrocard')
    );
    this.base.setPosition(Common.screen_pctwid(XPOS, this.YPOS_START));
    this.addChild(this.base);

    const text_disp = Common.cons_label_pos(
      Common.pct_of_obj(this.base, 0.15, 0.5),
      ccc3(0, 0, 0),
      16,
      `Unlocked: ${FreeRunStartAtManager.name_for_loc(startat)}!`
    )
      .anchor_pt(ccp(0, 0.5))
      .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
    this.base.addChild(text_disp);

    const tr = FreeRunStartAtManager.get_icon_for_loc(startat);
    if (tr) {
      const iconpt = ccp(
        text_disp.position.x + text_disp.boundingBox().size.width + tr.rect.size.width * 0.5,
        text_disp.position.y
      );
      this.base.addChild(CCSprite.spriteWithTexture(tr.tex, tr.rect).pos(iconpt));
    }

    this.ct = 1;
    this.mode = TitleCardMode_DOWN;
    this.animct = this.TRANS_LEN;

    return this;
  }
}

export class FreePupsUIAnimation extends FreeRunStartAtUnlockUIAnimation {
  static cons() {
    return FreePupsUIAnimation.node();
  }

  constructor() {
    super();
    this.TRANS_LEN = DEFAULT_TRANS_LEN;
    this.STAY_LEN = DEFAULT_STAY_LEN;
    this.YPOS_START = -0.3;
    this.YPOS_END = 0.125;

    this.setScale(1);

    this.base = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'challengeintrocard')
    );
    this.base.setPosition(Common.screen_pctwid(XPOS, this.YPOS_START));
    this.addChild(this.base);

    this.ct = 1;
    this.mode = TitleCardMode_DOWN;
    this.animct = this.TRANS_LEN;

    const csf = CC_CONTENT_SCALE_FACTOR();
    this.base.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(this.base, 0.5, 0.65),
        ccc3(0, 0, 0),
        18,
        'You freed the pups!'
      ).set_scale(1 / csf)
    );
    this.base.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(this.base, 0.5, 0.3),
        ccc3(40, 40, 40),
        11,
        '(But there are still more to free!)'
      ).set_scale(1 / csf)
    );
  }
}
