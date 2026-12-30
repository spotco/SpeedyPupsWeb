import { CSF_CCSprite } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { GEventDispatcher, GEventType_UIANIM_TICK } from '../../util/GEventDispatcher.js';

export class UIAnim extends CSF_CCSprite {
  constructor() {
    super();
    this.anim_complete = null;
  }

  anim_finished() {
    this.removeAllChildrenWithCleanup(true);
    GEventDispatcher.remove_listener(this);
    Common.run_callback(this.anim_complete);
    if (this.parent) {
      this.parent.removeChild(this, true);
    }
  }

  update() {}

  dispatch_event(e) {
    if (e.type === GEventType_UIANIM_TICK) {
      this.update();
    }
  }
}
