import { CCScene, CCLayer, ccp, ccc3 } from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { AudioManager, BGM_GROUP_INTRO } from '../util/AudioManager.js';
import { IntroAnimFrame } from './IntroAnimFrame.js';
import { IntroAnimFrame1 } from './IntroAnimFrame1.js';
import { IntroAnimFrame2 } from './IntroAnimFrame2.js';
import { IntroAnimFrame3 } from './IntroAnimFrame3.js';
import { IntroAnimFrame4 } from './IntroAnimFrame4.js';
import { IntroAnimFrame5 } from './IntroAnimFrame5.js';
import { IntroAnimFrame6 } from './IntroAnimFrame6.js';

export { IntroAnimFrame };

let _onFinishCallback = null;

export class IntroAnim extends CCLayer {
  static set_on_finish(cb) {
    _onFinishCallback = cb;
  }

  static scene() {
    const rtv = CCScene.node();
    rtv.addChild(IntroAnim.node());
    const skiplabel = Common.cons_label_pos(
      Common.screen_pctwid(0.98, 0.02),
      ccc3(0, 0, 0),
      16,
      'Tap Anywhere To Skip...'
    );
    skiplabel.setAnchorPoint(ccp(1, 0));
    rtv.addChild(skiplabel);
    return rtv;
  }

  constructor() {
    super();
    this.frames = [];
    this.cur_frame = 0;
    this.transitioning_out = false;
    this.transitioning_in = false;
    this.force_end = false;
    this._exited = false;

    this.schedule(this.update);
    this.isTouchEnabled = true;

    this.cons_frames();

    for (let i = 0; i < this.frames.length; i++) {
      this.addChild(this.frames[i]);
      this.frames[i].setVisible(false);
    }
    if (this.frames.length > 0) {
      this.frames[this.cur_frame].setVisible(true);
    }

    AudioManager.playbgm_imm(BGM_GROUP_INTRO);
  }

  cons_frames() {
    this.frames.push(IntroAnimFrame1.cons());
    this.frames.push(IntroAnimFrame2.cons());
    this.frames.push(IntroAnimFrame3.cons());
    this.frames.push(IntroAnimFrame4.cons());
    this.frames.push(IntroAnimFrame5.cons());
    this.frames.push(IntroAnimFrame6.cons());
  }

  update(dt) {
    if (this._exited) return;
    Common.set_dt(dt);

    const animating_frame = this.frames[this.cur_frame];
    if (!animating_frame) {
      this.exit_to_menu();
      return;
    }

    if (!this.transitioning_out && !this.transitioning_in) {
      animating_frame.update();
      if (animating_frame.should_continue()) {
        animating_frame.set_recursive_opacity(255);
        this.transitioning_out = true;
      }
    } else if (this.transitioning_out) {
      const nextOp = Math.max(0, animating_frame.opacity - 15);
      animating_frame.set_recursive_opacity(nextOp);
      if (animating_frame.opacity <= 0) {
        animating_frame.setVisible(false);
        this.cur_frame++;
        if (this.cur_frame < this.frames.length && !this.force_end) {
          this.frames[this.cur_frame].setVisible(true);
          this.frames[this.cur_frame].set_recursive_opacity(0);
          this.transitioning_out = false;
          this.transitioning_in = true;
        } else {
          this.exit_to_menu();
          return;
        }
      }
    } else if (this.transitioning_in) {
      const nextOp = Math.min(255, animating_frame.opacity + 15);
      animating_frame.set_recursive_opacity(nextOp);
      if (animating_frame.opacity >= 255) {
        this.transitioning_in = false;
      }
    }
  }

  exit_to_menu() {
    if (this._exited) return;
    this._exited = true;
    this.unscheduleAllSelectors();
    Common.unset_dt();
    if (typeof _onFinishCallback === 'function') {
      _onFinishCallback();
      return;
    }
    import('../GameMain.js')
      .then((mod) => {
        if (mod && mod.GameMain && typeof mod.GameMain.start_menu === 'function') {
          mod.GameMain.start_menu();
        }
      })
      .catch((err) => {
        console.warn('IntroAnim: failed to transition to GameMain.start_menu', err);
      });
  }

  _triggerSkip() {
    if (this._exited) return;
    const frame = this.frames[this.cur_frame];
    if (frame) {
      frame.force_continue();
    }
    this.force_end = true;
    if (this.transitioning_in) {
      this.transitioning_in = false;
      this.transitioning_out = true;
    }
  }

  ccTouchesBegan(_touches, _event) {
    this._triggerSkip();
  }

  onKeyDown(e) {
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
      this._triggerSkip();
    }
  }
}
