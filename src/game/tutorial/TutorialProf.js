import {
    CC_CONTENT_SCALE_FACTOR,
    CSF_CCSprite,
    CCSpriteFrame,
    ccp,
} from '../../cocos/index.js';
import { Common, CGPointAdd, CGPointDist, int_random } from '../../util/Common.js';
import { Resource, TEX_TUTORIAL_OBJ } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { GEventDispatcher, GEventType_END_TUTORIAL } from '../../util/GEventDispatcher.js';
import { AudioManager, SFX_BARK_MID, SFX_POWERDOWN } from '../../util/AudioManager.js';
import { GameObject } from '../gameobject/GameObject.js';
import { ObjectShadow } from '../gameobject/DogShadow.js';
import { TutorialAnim } from './TutorialAnim.js';

export const TutorialProf_FLYIN = 0;
export const TutorialProf_MESSAGE = 1;
export const TutorialProf_FLYOUT = 2;

export const TutorialProfState = {
    FLYIN: TutorialProf_FLYIN,
    MESSAGE: TutorialProf_MESSAGE,
    FLYOUT: TutorialProf_FLYOUT,
};

const FLYIN_SPEED = 10;
const MESSAGELENGTH = 330;

const _tmp_msglist = [
    'doublejump',
    'minionhit',
    'minionjump',
    'rockbreak',
    'rockethit',
    'rocketjump',
    'rockhit',
    'spikehit',
    'spikevine',
    'splash',
    'hover',
    'jump',
    'swingvine',
    'swipe_down',
    'swipe_straight',
    'shot',
];

const _tutorial_msglist = {
    doublejump: 'tap twice to double jump',
    minionhit: 'watch out for these guys',
    minionjump: 'jump off their heads',
    rockbreak: 'swipe in a direction to roll \nand break rocks',
    rockethit: "don't get hit by rockets",
    rocketjump: 'jump on the rockets',
    rockhit: "don't touch the rocks",
    spikehit: "don't touch the spikes",
    spikevine: "don't touch the spikes",
    splash: "don't fall in the water",
    hover: 'hold down to fall slower',
    jump: 'tap to jump',
    swingvine: 'swing on vines, tap to jump',
    swipe_down: 'swipe down to roll downwards',
    swipe_straight: 'swipe straight to roll straight',
    collectcoin: 'swipe in a direction to roll \nand grab bones',
    shot: 'tap to launch!',
};

export class ProfShadow extends ObjectShadow {
    static cons_tar(o) {
        return ProfShadow.node().cons_tar(o);
    }

    update_scale(v) {
        super.update_scale(v);
        this.setScale(this.scale * 4);
    }
}

export class TutorialProf extends GameObject {
    constructor() {
        super();
        this.body = null;
        this.messagebubble = null;
        this.messageanim = null;
        this.vibration = ccp(0, 0);
        this.START = ccp(0, 0);
        this.TAR = ccp(0, 0);
        this.curpos = ccp(0, 0);
        this.vibration_ct = 0;
        this.curstate = TutorialProf_FLYIN;
        this.shadow = null;
        this.ct = 0;
    }

    static cons_msg(msg, y) {
        const p = TutorialProf.node().cons_msg(msg, y);
        GEventDispatcher.add_listener(p);
        return p;
    }

    static msg_for_tutorial(tut) {
        const rtv = _tutorial_msglist[tut];
        return rtv == null ? 'message goes here' : rtv;
    }

    cons_msg(msg, y) {
        this.setScale(1);
        this.body = CSF_CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_TUTORIAL_OBJ),
            FileCache.get_cgrect_from_plist(TEX_TUTORIAL_OBJ, 'professor')
        );
        this.body.csf_setScale(0.75);
        this.addChild(this.body);

        this.messagebubble = CSF_CCSprite.node();
        this.messagebubble.runAction(
            this.cons_anim_tar(TEX_TUTORIAL_OBJ, ['cloud0', 'cloud1'], 0.5)
        );
        this.messagebubble.setPosition(ccp(-250, 75));
        this.addChild(this.messagebubble);

        this.messageanim =
            msg === 'random'
                ? TutorialAnim.cons_msg(this._tmp_msg_random())
                : TutorialAnim.cons_msg(msg);

        this.messageanim.setPosition(
            ccp(180 / CC_CONTENT_SCALE_FACTOR(), 100 / CC_CONTENT_SCALE_FACTOR())
        );
        this.messagebubble.addChild(this.messageanim);

        this.TAR = ccp(420, y); // x is relative, y is not
        this.START = ccp(720, y + 450);
        this.curpos = ccp(this.START.x, this.START.y);

        this.curstate = TutorialProf_FLYIN;
        return this;
    }

    update(player, g) {
        super.update(player, g);
        if (this.shadow == null) {
            this.shadow = ProfShadow.cons_tar(this);
            g.add_gameobject(this.shadow);
        }

        this.update_vibration();

        if (this.curstate === TutorialProf_FLYIN) {
            this.messagebubble.setVisible(false);
            if (CGPointDist(this.curpos, this.TAR) > 10) {
                const delta = ccp(
                    (this.TAR.x - this.curpos.x) / FLYIN_SPEED,
                    (this.TAR.y - this.curpos.y) / FLYIN_SPEED
                );
                this.curpos = CGPointAdd(this.curpos, delta);
                this.setPosition(
                    ccp(
                        player.position.x + this.curpos.x + this.vibration.x,
                        this.curpos.y + this.vibration.y
                    )
                );
            } else {
                this.curstate = TutorialProf_MESSAGE;
                this.ct = MESSAGELENGTH;
                this.setPosition(
                    ccp(
                        player.position.x + this.curpos.x + this.vibration.x,
                        this.curpos.y + this.vibration.y
                    )
                );
                AudioManager.playsfx(SFX_BARK_MID);
            }
        } else if (this.curstate === TutorialProf_MESSAGE) {
            this.messagebubble.setVisible(true);
            this.messageanim.update();
            this.ct--;
            if (this.ct <= 0) {
                this.curstate = TutorialProf_FLYOUT;
                AudioManager.playsfx(SFX_POWERDOWN);
            }

            this.setPosition(
                ccp(
                    player.position.x + this.curpos.x + this.vibration.x,
                    this.curpos.y + this.vibration.y
                )
            );
        } else if (this.curstate === TutorialProf_FLYOUT) {
            this.messagebubble.setVisible(false);
            if (CGPointDist(this.curpos, this.START) > 10) {
                const delta = ccp(
                    (this.START.x - this.curpos.x) / FLYIN_SPEED,
                    (this.START.y - this.curpos.y) / FLYIN_SPEED
                );
                this.curpos = CGPointAdd(this.curpos, delta);
                this.setPosition(
                    ccp(
                        player.position.x + this.curpos.x + this.vibration.x,
                        this.curpos.y + this.vibration.y
                    )
                );
            } else {
                this.remove();
                return;
            }
        }
    }

    check_should_render(_g) {
        this.do_render = true;
    }

    update_vibration() {
        this.vibration_ct += 0.1;
        this.vibration.y = 2.5 * Math.sin(this.vibration_ct);
    }

    dispatch_event(e) {
        if (e.type === GEventType_END_TUTORIAL) {
            this.curstate = TutorialProf_FLYOUT;
            AudioManager.playsfx(SFX_POWERDOWN);
        }
    }

    remove() {
        const parentLayer = this.parent;
        if (parentLayer && typeof parentLayer.remove_gameobject === 'function') {
            if (this.shadow != null) {
                parentLayer.remove_gameobject(this.shadow);
            }
            parentLayer.remove_gameobject(this);
        }
        GEventDispatcher.remove_listener(this);
        this.shadow = null;
    }

    reset() {
        super.reset();
        this.remove();
    }

    onExit() {
        GEventDispatcher.remove_listener(this);
        super.onExit();
    }

    cons_anim_tar(tar, a, speed) {
        const texture = Resource.get_tex(tar);
        const animFrames = [];
        for (let i = 0; i < a.length; i++) {
            animFrames.push(
                CCSpriteFrame.frameWithTexture(
                    texture,
                    FileCache.get_cgrect_from_plist(tar, a[i])
                )
            );
        }
        return Common.make_anim_frames(animFrames, speed);
    }

    _tmp_msg_random() {
        return _tmp_msglist[int_random(0, _tmp_msglist.length)];
    }
}
