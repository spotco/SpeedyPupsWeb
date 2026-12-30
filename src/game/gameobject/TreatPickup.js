import { CCSprite, ccp } from '../../cocos/index.js';
import { Common, CGPointDist, float_random } from '../../util/Common.js';
import { Resource, TEX_ITEM_SS, TEX_PARTICLES } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_POWERUP } from '../../util/AudioManager.js';
import { GEventDispatcher, GEvent, GEventType_GET_TREAT } from '../../util/GEventDispatcher.js';
import { RotateFadeOutParticle } from '../particle/RotateFadeOutParticle.js';
import { DogBone } from './DogBone.js';

export class TreatPickup extends DogBone {
    constructor() {
        super();
        this.ct = 0;
    }

    static cons_pt(pt) {
        return TreatPickup.node().init_pt(pt);
    }

    init_pt(pt) {
        this.setPosition(pt);
        this.active = true;
        this.img = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_ITEM_SS),
            FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'treat')
        );
        this.img.setScale(1.2);
        this.addChild(this.img);
        return this;
    }

    update(player, g) {
        super.update(player, g);
        this.ct += Common.get_dt_Scale();
        if (this.ct >= 2 && this.active) {
            if (CGPointDist(this.position, player.position) < 5000) {
                g.add_particle(
                    RotateFadeOutParticle.cons_tex(
                        Resource.get_tex(TEX_PARTICLES),
                        FileCache.get_cgrect_from_plist(TEX_PARTICLES, 'star')
                    )
                        .set_vr(float_random(-15, 15))
                        .set_ctmax(30)
                        .pos(
                            ccp(
                                this.position.x + float_random(-60, 60),
                                this.position.y + float_random(-60, 60)
                            )
                        )
                );
            }
            this.ct = 0;
        }
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x - 15, this.position.y - 15, 30, 30);
    }

    hit() {
        AudioManager.playsfx(SFX_POWERUP);
        GEventDispatcher.push_event(GEvent.cons_type(GEventType_GET_TREAT));
        this.active = false;
    }
}
