import { CCSpriteFrame, ccp } from '../../cocos/index.js';
import { Common, CGPointAdd, float_random, int_random } from '../../util/Common.js';
import { Resource, TEX_GOAL_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_GOAL } from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_CHALLENGE_COMPLETE,
} from '../../util/GEventDispatcher.js';
import {
    ChallengeType_COLLECT_BONES,
    ChallengeType_FIND_SECRET,
    ChallengeType_TIMED,
    parse_gameengine_time,
} from '../challenge/Challenge.js';
import { FireworksParticleA, FireworksGroundFlower } from '../particle/FireworksParticleA.js';
import { GameObject } from './GameObject.js';

export class ChallengeEnd extends GameObject {
    constructor() {
        super();
        this.info = null;
        this.procced = false;
        this.particlect = 0;

        this.setAnchorPoint(ccp(0.5, 0));
        this.runAction(this.make_anim());
        this.setVisible(false);
    }

    static cons_pt(pt) {
        const c = ChallengeEnd.node();
        c.setPosition(pt);
        return c;
    }

    make_anim() {
        const texture = Resource.get_tex(TEX_GOAL_SS);
        const animFrames = [
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_GOAL_SS, 'goal0')
            ),
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_GOAL_SS, 'goal1')
            ),
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_GOAL_SS, 'goal2')
            ),
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_GOAL_SS, 'goal3')
            ),
        ];
        return Common.make_anim_frames(animFrames, 0.2);
    }

    get_hit_rect() {
        return Common.hitrect_cons_wh(this.position.x, this.position.y, 100, 1000);
    }

    notify_challenge_mode(c) {
        this.active = true;
        this.setVisible(true);
        this.info = c;
    }

    update(player, g) {
        super.update(player, g);
        if (
            this.active &&
            !this.procced &&
            Common.hitrect_touch(this.get_hit_rect(), player.get_hit_rect())
        ) {
            this.procced = true;
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_CHALLENGE_COMPLETE)
                    .add_i1(this.did_complete_challenge(g) ? 1 : 0, 0)
                    .add_key('challenge', this.info)
            );
            AudioManager.playsfx(SFX_GOAL);
        }

        if (this.procced) {
            if (this.particlect % 40 === 0) {
                const center = CGPointAdd(this.position, ccp(float_random(-30, 30), 0));
                for (let i = 0; i < 5; i++) {
                    g.add_particle(
                        FireworksParticleA.cons_x(
                            center.x,
                            center.y,
                            float_random(-3, 3),
                            float_random(9, 14),
                            int_random(0, 25) + 15
                        )
                    );
                }
            }

            if (this.particlect % 3 === 0) {
                g.add_particle(
                    FireworksGroundFlower.cons_pt(CGPointAdd(this.position, ccp(200, 0)))
                );
                g.add_particle(
                    FireworksGroundFlower.cons_pt(CGPointAdd(this.position, ccp(320, 0)))
                );
            }
            this.particlect++;
        }
    }

    did_complete_challenge(g) {
        if (!this.info) return false;
        if (this.info.type === ChallengeType_COLLECT_BONES) {
            return g.get_num_bones() >= this.info.ct;
        } else if (this.info.type === ChallengeType_FIND_SECRET) {
            return g.get_num_secrets() >= this.info.ct;
        } else if (this.info.type === ChallengeType_TIMED) {
            if (g.get_time() <= this.info.ct) {
                return true;
            } else if (parse_gameengine_time(g.get_time()) === parse_gameengine_time(this.info.ct)) {
                return true;
            } else {
                return false;
            }
        }
        return false;
    }

    reset() {
        this.procced = false;
    }
}
