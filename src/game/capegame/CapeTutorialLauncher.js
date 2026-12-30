import { ccp } from '../../cocos/index.js';
import { CapeGameObject } from './CapeGameObject.js';

export class CapeTutorialLauncher extends CapeGameObject {
  static cons_x(x) {
    return CapeTutorialLauncher.node().cons_x(x);
  }

  constructor() {
    super();
    this.active = false;
  }

  cons_x(x) {
    this.setPosition(ccp(x, 0));
    this.active = true;
    return this;
  }

  update(g) {
    if (!this.active) return;
    if (g.player.position.x > this.position.x) {
      this.active = false;
      g.do_tutorial_anim();
    }
  }
}
