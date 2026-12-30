import {
    CC_CONTENT_SCALE_FACTOR,
    CSF_CCSprite,
    CCSpriteFrame,
    ccp
} from '../../cocos/index.js';
import { Common, CGPointAdd } from '../../util/Common.js';
import { Resource, TEX_ENEMY_ROCKET, TEX_CANNONTRAIL } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { Particle } from './Particle.js';

export class BGSubBossRocketParticle extends Particle {
    static cons_pt(pt) {
        const p = BGSubBossRocketParticle.spriteWithTexture(Resource.get_tex(TEX_ENEMY_ROCKET));
        return p.cons_pt(pt);
    }

    cons_anim(a, speed) {
        const texture = Resource.get_tex(TEX_CANNONTRAIL);
        const animFrames = [];
        for (let i = 0; i < a.length; i++) {
            animFrames.push(
                CCSpriteFrame.frameWithTexture(texture, FileCache.get_cgrect_from_plist(TEX_CANNONTRAIL, a[i]))
            );
        }
        return Common.make_anim_frames(animFrames, speed);
    }

    cons_pt(pt) {
        this.setRotation(90);
        this.setPosition(pt);
        this.csf_setScale(0.25);

        const trail = CSF_CCSprite.node();
        trail.csf_setScale(0.75);
        trail.setPosition(ccp(115 / CC_CONTENT_SCALE_FACTOR(), 29 / CC_CONTENT_SCALE_FACTOR()));
        trail.runAction(this.cons_anim(['1', '2', '3', '4'], 0.1));
        this.addChild(trail, 1);

        return this;
    }

    update(_g) {
        this.setPosition(CGPointAdd(this.position, ccp(0, 4 * Common.get_dt_Scale())));
    }

    should_remove() {
        return this.position.y > Common.SCREEN().height + 100;
    }
}
