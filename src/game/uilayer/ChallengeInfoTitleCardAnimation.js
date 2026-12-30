import {
  CCSprite,
  CSF_CCSprite,
  CCLabelTTF,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  ccc3,
  CGSizeMake,
  UITextAlignmentCenter,
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { GEventDispatcher, GEventType_END_TUTORIAL } from '../../util/GEventDispatcher.js';
import { ChallengeRecord } from '../challenge/Challenge.js';
import { UIIngameAnimation } from './UIIngameAnimation.js';

export const TitleCardMode_DOWN = 0;
export const TitleCardMode_STAY = 1;
export const TitleCardMode_UP = 2;

export const TitleCardMode = {
  DOWN: TitleCardMode_DOWN,
  STAY: TitleCardMode_STAY,
  UP: TitleCardMode_UP,
};

const DEFAULT_TRANS_LEN = 20;
const DEFAULT_STAY_LEN = 175;
const XPOS = 0.5;
const DEFAULT_YPOS_START = 1.3;
const DEFAULT_YPOS_END = 0.875;

export class ChallengeInfoTitleCardAnimation extends UIIngameAnimation {
  constructor() {
    super();
    this.base = null;
    this.animct = 0;
    this.mode = TitleCardMode_DOWN;
    this.TRANS_LEN = DEFAULT_TRANS_LEN;
    this.STAY_LEN = DEFAULT_STAY_LEN;
    this.YPOS_START = DEFAULT_YPOS_START;
    this.YPOS_END = DEFAULT_YPOS_END;
  }

  static cons_g(g) {
    return new ChallengeInfoTitleCardAnimation().cons_g(g);
  }

  cons_g(g) {
    this.TRANS_LEN = DEFAULT_TRANS_LEN;
    this.STAY_LEN = DEFAULT_STAY_LEN;
    this.YPOS_START = DEFAULT_YPOS_START;
    this.YPOS_END = DEFAULT_YPOS_END;
    this.setScale(1);

    const info = g && typeof g.get_challenge === 'function' ? g.get_challenge() : null;
    this.base = CSF_CCSprite.spriteWithTexture(
      Resource.get_tex(TEX_UI_INGAMEUI_SS),
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'challengeintrocard')
    );
    this.base.setPosition(Common.screen_pctwid(XPOS, this.YPOS_START));
    this.addChild(this.base);

    this.ct = 1;
    this.mode = TitleCardMode_DOWN;
    this.animct = this.TRANS_LEN;

    if (info == null) {
      console.warn('ChallengeInfoTitleCardAnimation: null challenge');
      return this;
    }

    const csf = CC_CONTENT_SCALE_FACTOR();
    const title = Common.cons_label_pos(
      Common.pct_of_obj(this.base, 0.31, 0.67),
      ccc3(20, 20, 20),
      29,
      `Challenge ${ChallengeRecord.get_number_for_challenge(info) + 1}`
    ).set_scale(1 / csf);
    title.setAnchorPoint(ccp(0, 0.5));
    this.base.addChild(title);

    this.base.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(this.base, 0.5, 0.28),
        ccc3(20, 20, 20),
        12,
        info.to_string()
      ).set_scale(1 / csf)
    );

    const tr = ChallengeRecord.get_for(info.type);
    this.base.addChild(
      CCSprite.spriteWithTexture(tr.tex, tr.rect).pos(Common.pct_of_obj(this.base, 0.2, 0.65))
    );

    return this;
  }

  update() {
    const dtScale = Common.get_dt_Scale();
    if (this.mode === TitleCardMode_DOWN) {
      this.base.setPosition(
        Common.screen_pctwid(
          XPOS,
          this.YPOS_END + (this.animct / this.TRANS_LEN) * (this.YPOS_START - this.YPOS_END)
        )
      );
      this.animct -= dtScale;
      if (this.animct <= 0) {
        this.mode = TitleCardMode_STAY;
        this.animct = this.STAY_LEN;
      }
    } else if (this.mode === TitleCardMode_STAY) {
      this.base.setPosition(Common.screen_pctwid(XPOS, this.YPOS_END));
      this.animct -= dtScale;
      if (this.animct <= 0) {
        this.mode = TitleCardMode_UP;
        this.animct = this.TRANS_LEN;
      }
    } else if (this.mode === TitleCardMode_UP) {
      this.base.setPosition(
        Common.screen_pctwid(
          XPOS,
          this.YPOS_END + (1 - this.animct / this.TRANS_LEN) * (this.YPOS_START - this.YPOS_END)
        )
      );
      this.animct -= dtScale;
      if (this.animct <= 0) {
        this.ct = 0;
      }
    }

    if (this.ct === 0) {
      this.on_remove();
    }
  }

  on_remove() {
    if (this.parent) {
      this.parent.removeChild(this, true);
    }
  }
}

export class FreerunInfoTitleCardAnimation extends ChallengeInfoTitleCardAnimation {
  static cons_g(g) {
    return new FreerunInfoTitleCardAnimation().cons_g(g);
  }

  cons_g(_g) {
    this.TRANS_LEN = DEFAULT_TRANS_LEN;
    this.STAY_LEN = DEFAULT_STAY_LEN;
    this.YPOS_START = DEFAULT_YPOS_START;
    this.YPOS_END = DEFAULT_YPOS_END;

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
    const title = Common.cons_label_pos(
      Common.pct_of_obj(this.base, 0.5, 0.67),
      ccc3(20, 20, 20),
      29,
      'Freerun Mode'
    );
    title.setAnchorPoint(ccp(0.5, 0.5));
    title.setScale(1 / csf);
    this.base.addChild(title);

    this.base.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(this.base, 0.5, 0.28),
        ccc3(20, 20, 20),
        12,
        "Let's see how far you can go!"
      ).set_scale(1 / csf)
    );

    return this;
  }
}

export const FreeRunInfoTitleCardAnimation = FreerunInfoTitleCardAnimation;

export class TutorialInfoTitleCardAnimation extends ChallengeInfoTitleCardAnimation {
  constructor() {
    super();
    this.msg = '';
  }

  static cons_g(g, msg) {
    return new TutorialInfoTitleCardAnimation().cons_g(g, msg, true);
  }

  static cons_msg(msg) {
    return new TutorialInfoTitleCardAnimation().cons_g(null, msg, false);
  }

  cons_g(_g, tmsg, do_gevent = true) {
    this.TRANS_LEN = DEFAULT_TRANS_LEN;
    this.STAY_LEN = DEFAULT_STAY_LEN * 1.4;
    this.YPOS_START = -0.3;
    this.YPOS_END = 0.125;

    this.msg = tmsg;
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

    const actualSize = CGSizeMake(240, 50);
    const infodesc = CCLabelTTF.labelWithString(
      this.msg,
      actualSize,
      UITextAlignmentCenter,
      'Carton Six',
      18
    );
    infodesc.setColor(ccc3(20, 20, 20));
    infodesc.setAnchorPoint(ccp(0.5, 1));
    infodesc.setPosition(Common.pct_of_obj(this.base, 0.5, 0.85));
    this.base.addChild(infodesc);
    infodesc.setScale(1 / CC_CONTENT_SCALE_FACTOR());

    if (do_gevent) {
      GEventDispatcher.add_listener(this);
    }

    return this;
  }

  on_remove() {
    GEventDispatcher.remove_listener(this);
    if (this.parent) {
      this.parent.removeChild(this, true);
    }
  }

  cleanup() {
    GEventDispatcher.remove_listener(this);
    super.cleanup();
  }

  dispatch_event(e) {
    if (e.type === GEventType_END_TUTORIAL) {
      this.mode = TitleCardMode_UP;
      this.animct = DEFAULT_TRANS_LEN;
    }
  }
}

export class MessageTitleCardAnimation extends ChallengeInfoTitleCardAnimation {
  static cons_msg(msg) {
    return new MessageTitleCardAnimation().cons_msg(msg);
  }

  cons_msg(msg) {
    this.TRANS_LEN = DEFAULT_TRANS_LEN;
    this.STAY_LEN = DEFAULT_STAY_LEN;
    this.YPOS_START = DEFAULT_YPOS_START;
    this.YPOS_END = DEFAULT_YPOS_END;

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

    const actualSize = CGSizeMake(240, 50);
    const infodesc = CCLabelTTF.labelWithString(
      msg,
      actualSize,
      UITextAlignmentCenter,
      'Carton Six',
      18
    ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
    infodesc.setColor(ccc3(20, 20, 20));
    infodesc.setPosition(Common.pct_of_obj(this.base, 0.5, 0.5));
    this.base.addChild(infodesc);

    return this;
  }
}
