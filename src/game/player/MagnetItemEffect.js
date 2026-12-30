import { CSF_CCSprite, ccp, CGPointZero } from '../../cocos/index.js';
import { CGPointAdd } from '../../util/Common.js';
import { Resource, TEX_ITEM_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { GEventDispatcher, GEventType_ITEM_DURATION_PCT } from '../../util/GEventDispatcher.js';
import { Item_Magnet, Item_Heart, Item_Clock } from '../../user/GameItemCommon.js';
import { GameObject } from '../gameobject/GameObject.js';
import { GameRenderImplementation } from '../core/GameRenderImplementation.js';
import { GameControlImplementation } from '../core/GameControlImplementation.js';

export class MagnetItemEffectParticle extends CSF_CCSprite {
    constructor() {
        super();
        this.center = ccp(0, 0);
        this.radius = 0;
        this.ctheta = 0;
    }

    static cons_center(center, radius, phase) {
        return MagnetItemEffectParticle.spriteWithTexture(
            Resource.get_tex(TEX_ITEM_SS),
            FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'magnet')
        ).cons_center(center, radius, phase);
    }

    cons_center(tcenter, tradius, tphase) {
        this.csf_setScale(0.5);
        this.center = ccp(tcenter.x, tcenter.y);
        this.radius = tradius;
        this.ctheta = tphase;
        this.update();
        return this;
    }

    update() {
        this.ctheta += 0.1;
        this.setPosition(
            CGPointAdd(
                this.center,
                ccp(this.radius * Math.cos(this.ctheta), this.radius * Math.sin(this.ctheta))
            )
        );
    }
}

export class MagnetItemEffect extends GameObject {
    constructor() {
        super();
        this.setScale(1);
        this.kill = false;
        this.particles = [];
        GEventDispatcher.add_listener(this);

        for (let i = 0; i < Math.PI * 2 - 0.001; i += Math.PI / 2) {
            this.particles.push(this.conspt_center(CGPointZero, 60, i));
        }

        for (let i = 0; i < this.particles.length; i++) {
            this.addChild(this.particles[i]);
        }
        this.active = true;
    }

    static cons() {
        return MagnetItemEffect.node();
    }

    conspt_center(center, radius, phase) {
        return MagnetItemEffectParticle.cons_center(center, radius, phase);
    }

    check_should_render(_g) {
        this.do_render = true;
    }

    update(player, g) {
        if (this.kill) {
            GEventDispatcher.remove_listener(this);
            g.remove_gameobject(this);
            return;
        }

        this.setPosition(player.get_center());
        for (let i = 0; i < this.particles.length; i++) {
            this.particles[i].update();
        }
    }

    dispatch_event(e) {
        if (e.type === GEventType_ITEM_DURATION_PCT && e.f1 === 0 && e.i1 === Item_Magnet) {
            this.kill = true;
        }
    }

    get_render_ord() {
        return GameRenderImplementation.GET_RENDER_ABOVE_FG_ORD();
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        super.onExit();
    }
}

class HeartItemEffectParticle extends MagnetItemEffectParticle {
    static cons_center(center, radius, phase) {
        return HeartItemEffectParticle.spriteWithTexture(
            Resource.get_tex(TEX_ITEM_SS),
            FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'heart')
        ).cons_center(center, radius, phase);
    }
}

export class HeartItemEffect extends MagnetItemEffect {
    static cons() {
        return HeartItemEffect.node();
    }

    conspt_center(center, radius, phase) {
        return HeartItemEffectParticle.cons_center(center, radius, phase);
    }

    dispatch_event(e) {
        if (e.type === GEventType_ITEM_DURATION_PCT && e.f1 === 0 && e.i1 === Item_Heart) {
            this.kill = true;
        }
    }
}

class ClockItemEffectParticle extends MagnetItemEffectParticle {
    static cons_center(center, radius, phase) {
        return ClockItemEffectParticle.spriteWithTexture(
            Resource.get_tex(TEX_ITEM_SS),
            FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'item_clock')
        ).cons_center(center, radius, phase);
    }
}

export class ClockItemEffect extends MagnetItemEffect {
    static cons() {
        return ClockItemEffect.node();
    }

    conspt_center(center, radius, phase) {
        return ClockItemEffectParticle.cons_center(center, radius, phase);
    }

    dispatch_event(e) {
        if (e.type === GEventType_ITEM_DURATION_PCT && e.f1 === 0 && e.i1 === Item_Clock) {
            this.kill = true;
        }
    }

    update(player, g) {
        super.update(player, g);
        this.setVisible(GameControlImplementation.get_clockbutton_hold());
    }
}
