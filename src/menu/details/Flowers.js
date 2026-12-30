import { CSF_CCSprite, CCSpriteFrame } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_NMENU_ITEMS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';

export class Flowers extends CSF_CCSprite {
    static cons_pt(pt) {
        const f = Flowers.node();
        f.setPosition(pt);
        return f;
    }

    constructor() {
        super();
        this.runAction(
            this.cons_anim(['nmenu_flower_3', 'nmenu_flower_2', 'nmenu_flower_1', 'nmenu_flower_2'], 0.5)
        );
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
