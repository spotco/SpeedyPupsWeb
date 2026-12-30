import { CSF_CCSprite, CCSpriteFrame } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { GEventDispatcher, GEventType_CHANGE_CURRENT_DOG } from '../../util/GEventDispatcher.js';
import { Player } from '../../game/player/Player.js';

export class CharSelAnim extends CSF_CCSprite {
    static cons_pos(pt, speed) {
        const a = CharSelAnim.node().cons(speed);
        a.setPosition(pt);
        GEventDispatcher.add_listener(a);
        return a;
    }

    cons(speed) {
        this.runAction(CharSelAnim.cons_run_anim(Player.get_character(), speed));
        this.setScale(0.65);
        return this;
    }

    dispatch_event(e) {
        if (e.type === GEventType_CHANGE_CURRENT_DOG) {
            this.stopAllActions();
            this.runAction(CharSelAnim.cons_run_anim(Player.get_character(), 0.2));
        }
    }

    static cons_run_anim(tar, speed) {
        const texture = Resource.get_tex(tar);
        const animFrames = [
            CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'run_0')),
            CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'run_1')),
            CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'run_2')),
            CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(tar, 'run_3')),
        ];
        return Common.make_anim_frames(animFrames, speed);
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        super.onExit();
    }
}
