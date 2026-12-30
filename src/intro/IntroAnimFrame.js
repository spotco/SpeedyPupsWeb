import { CCSprite, clampf } from '../cocos/index.js';

export class IntroAnimFrame extends CCSprite {
  update() {}

  should_continue() {
    return true;
  }

  force_continue() {}

  static set_opacity_tar(tar, val) {
    const clamped = Math.round(clampf(val, 0, 255));
    if (tar instanceof CCSprite) {
      tar.setOpacity(clamped);
    }
    const kids = tar.children || [];
    for (let i = 0; i < kids.length; i++) {
      const chld = kids[i];
      if (chld instanceof CCSprite) {
        chld.setOpacity(clamped);
      }
      IntroAnimFrame.set_opacity_tar(chld, clamped);
    }
  }

  set_recursive_opacity(opacity) {
    IntroAnimFrame.set_opacity_tar(this, opacity);
  }
}
