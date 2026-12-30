import { ccp } from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { GEventDispatcher } from '../util/GEventDispatcher.js';
import { BasePopup } from './BasePopup.js';
import { CharSelAnim } from './details/CharSelAnim.js';

export class ConnectingPopup extends BasePopup {
    constructor() {
        super();
        this.player = null;
    }

    static cons() {
        return ConnectingPopup.node().cons();
    }

    cons() {
        super.cons();
        this.player = CharSelAnim.cons_pos(Common.pct_of_obj(this, 0.1, 0.36), 0.05);
        this.addChild(this.player);
        return this;
    }

    update() {
        if (!this.player) return;
        let x = this.player.position.x + 4;
        if (x > Common.pct_of_obj(this, 0.9, 0).x) {
            x = Common.pct_of_obj(this, 0.1, 0).x;
        }
        this.player.setPosition(ccp(x, this.player.position.y));
    }

    onExit() {
        if (this.player) {
            GEventDispatcher.remove_listener(this.player);
        }
        super.onExit();
    }

    dealloc() {
        this.removeAllChildrenWithCleanup(true);
        if (this.player) {
            GEventDispatcher.remove_listener(this.player);
        }
    }
}
