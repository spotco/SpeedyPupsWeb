import { CSF_CCSprite, CCSpriteFrame } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_NMENU_ITEMS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';

export class Shopkeeper extends CSF_CCSprite {
    static cons_pt(pt) {
        const s = Shopkeeper.node();
        s.setPosition(pt);
        return s;
    }

    constructor() {
        super();
        const a = [];
        for (let i = 0; i < 15; i++) {
            a.push('nmenu_shopkeeper');
        }
        a.push('nmenu_shopkeeper_blink');
        this.runAction(this.cons_anim(a, 0.25));
    }

    cons_anim(a, speed) {
        const texture = Resource.get_tex(TEX_NMENU_ITEMS);
        const animFrames = [];
        for (let i = 0; i < a.length; i++) {
            animFrames.push(
                CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, a[i]))
            );
        }
        return Common.make_anim_frames(animFrames, speed);
    }

    dealloc() {
        this.stopAllActions();
    }
}
