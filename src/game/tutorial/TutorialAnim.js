import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    ccp,
    CGRectMake,
} from '../../cocos/index.js';
import { CGPointAdd } from '../../util/Common.js';
import {
    Resource,
    TEX_TUTORIAL_OBJ,
    TEX_TUTORIAL_ANIM_1,
    TEX_TUTORIAL_ANIM_2,
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';

const NOSHOW = ccp(0.1, 0.1);

function _ptEq(a, b) {
    return a.x === b.x && a.y === b.y;
}

function _getRectOrEmpty(tar, name) {
    if (!name) return CGRectMake(0, 0, 0, 0);
    return FileCache.get_cgrect_from_plist(tar, name);
}

export class TutorialAnim extends CCSprite {
    constructor() {
        super();
        this.body = null;
        this.hand = null;
        this.effect = null;
        this.nosign = null;
        this.frames = [];
        this.effectframes = [];
        this.handposframes = [];
        this.nosignframes = [];
        this.defaulthandpos = ccp(0, 0);
        this.animlen = 0;
        this.curframe = 0;
        this.animspeed = 10;
        this.animdelayct = 0;
    }

    static cons_msg(msg) {
        return TutorialAnim.node().cons(msg);
    }

    cons(msg) {
        this.body = CCSprite.node();
        this.hand = CCSprite.node();
        this.effect = CCSprite.node();
        this.nosign = CCSprite.node();

        if (msg === 'doublejump') {
            const tbodyframes = ['', '', '', 'dbljump0', 'dbljump2', 'dbljump3', 'dbljump4', 'dbljump5', 'dbljump6', 'dbljump7', 'dbljump8', 'dbljump9', 'dbljump10'];
            const teffectframes = ['', '', '', '', 'jump', 'jump', '', '', 'jump', 'jump', '', '', ''];
            const handframes = [ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(-6, 0), ccp(-12, 0), ccp(-6, 0), ccp(0, 0), ccp(-6, 0), ccp(-12, 0), ccp(-6, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0)];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];

            this.body.setPosition(ccp(0, 15));
            this.effect.setPosition(ccp(50, -50));
            this.defaulthandpos = ccp(100, -100);
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_1);
        } else if (msg === 'minionhit') {
            const tbodyframes = ['', '', '', 'minionhit0', 'minionhit1', 'minionhit2', 'minionhit3', 'minionhit4', 'minionhit5', 'minionhit6', 'minionhit7', 'minionhit7', 'minionhit7', 'minionhit7'];
            const teffectframes = ['', '', '', '', '', '', '', '', '', '', '', '', '', ''];
            const handframes = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, ccp(0, 0), ccp(0, 0), ccp(0, 0)];

            this.body.setPosition(ccp(-20, -10));
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_1);
        } else if (msg === 'minionjump') {
            const tbodyframes = ['', '', '', 'minionjump0', 'minionjump1', 'minionjump2', 'minionjump3', 'minionjump4', 'minionjump5', 'minionjump6', 'minionjump7', 'minionjump8'];
            const teffectframes = ['', '', '', '', '', '', 'jump', 'jump', '', '', '', ''];
            const handframes = [ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(-6, 0), ccp(-12, 0), ccp(-6, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0)];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];

            this.effect.setPosition(ccp(50, -50));
            this.body.setPosition(ccp(-20, -10));
            this.defaulthandpos = ccp(100, -100);
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_1);
        } else if (msg === 'rockbreak') {
            const tbodyframes = ['', '', '', 'rockbreak0', 'rockbreak1', 'rockbreak2', 'rockbreak3', 'rockbreak4', 'rockbreak5', 'rockbreak6', 'rockbreak7'];
            const teffectframes = ['', '', '', '', '', 'swipestraight', 'swipestraight', 'swipestraight', 'swipestraight', '', ''];
            const handframes = [ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(20, 0), ccp(50, 0), ccp(90, 0), ccp(160, 0), ccp(0, 0), ccp(0, 0)];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];

            this.effect.setPosition(ccp(50, -50));
            this.body.setPosition(ccp(-20, -10));
            this.defaulthandpos = ccp(0, -100);
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_1);
        } else if (msg === 'rockhit') {
            const tbodyframes = ['', '', '', 'rockhit0', 'rockhit1', 'rockhit2', 'rockhit3', 'rockhit4', 'rockhit5', 'rockhit6', 'rockhit7', 'rockhit7', 'rockhit7', 'rockhit7'];
            const teffectframes = ['', '', '', '', '', '', '', '', '', '', '', '', '', ''];
            const handframes = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, ccp(0, 0), ccp(0, 0), ccp(0, 0)];

            this.body.setPosition(ccp(-20, -10));
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_1);
        } else if (msg === 'spikehit') {
            const tbodyframes = ['', '', '', 'spikehit0', 'spikehit1', 'spikehit2', 'spikehit3', 'spikehit4', 'spikehit5', 'spikehit6', 'spikehit7', 'spikehit7', 'spikehit7', 'spikehit7'];
            const teffectframes = ['', '', '', '', '', '', '', '', '', '', '', '', '', ''];
            const handframes = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, ccp(0, 0), ccp(0, 0), ccp(0, 0)];

            this.body.setPosition(ccp(-20, -10));
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_1);
        } else if (msg === 'spikevine') {
            const tbodyframes = ['', '', '', 'spikevine0', 'spikevine1', 'spikevine2', 'spikevine3', 'spikevine4', 'spikevine5', 'spikevine6', 'spikevine7', 'spikevine7', 'spikevine7', 'spikevine7'];
            const teffectframes = ['', '', '', '', '', '', '', '', '', '', '', '', '', ''];
            const handframes = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, ccp(0, 0), ccp(0, 0), ccp(0, 0)];

            this.body.setPosition(ccp(-20, -10));
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_1);
        } else if (msg === 'hover') {
            const tbodyframes = ['', '', '', 'hover0', 'hover1', 'hover2', 'hover3', 'hover4', 'hover5', 'hover6', 'hover7', 'hover8', 'hover9', 'hover10', 'hover11'];
            const teffectframes = ['', '', '', '', '', 'jump', 'hold', 'hold', 'hold', 'hold', 'hold', 'hold', 'hold', 'hold', ''];
            const handframes = [ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(-6, 0), ccp(-12, 0), ccp(-12, 0), ccp(-12, 0), ccp(-12, 0), ccp(-12, 0), ccp(-12, 0), ccp(-12, 0), ccp(-12, 0), ccp(-12, 0), ccp(-12, 0)];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];

            this.body.setPosition(ccp(0, 15));
            this.effect.setPosition(ccp(50, -50));
            this.defaulthandpos = ccp(100, -100);
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_2);
        } else if (msg === 'jump') {
            const tbodyframes = ['', '', '', 'jump0', 'jump1', 'jump2', 'jump3', 'jump4', 'jump5', 'jump6', 'jump7', 'jump8', 'jump9'];
            const teffectframes = ['', '', '', '', '', '', '', 'jump', 'jump', '', '', '', ''];
            const handframes = [ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(-6, 0), ccp(-12, 0), ccp(-6, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0)];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];

            this.body.setPosition(ccp(0, 15));
            this.effect.setPosition(ccp(50, -50));
            this.defaulthandpos = ccp(100, -100);
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_2);
        } else if (msg === 'swingvine') {
            const tbodyframes = ['', '', '', 'swingvine0', 'swingvine1', 'swingvine2', 'swingvine3', 'swingvine5', 'swingvine6', 'swingvine7', 'swingvine8', 'swingvine9', 'swingvine10'];
            const teffectframes = ['', '', '', '', 'jump', 'jump', '', '', 'jump', 'jump', '', '', ''];
            const handframes = [ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(-6, 0), ccp(-12, 0), ccp(-6, 0), ccp(0, 0), ccp(-6, 0), ccp(-12, 0), ccp(-6, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0)];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];

            this.body.setPosition(ccp(0, 15));
            this.effect.setPosition(ccp(50, -50));
            this.defaulthandpos = ccp(100, -100);
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_2);
        } else if (msg === 'swipe_straight') {
            const tbodyframes = ['', '', '', 'swipe_straight0', 'swipe_straight1', 'swipe_straight2', 'swipe_straight3', 'swipe_straight4', 'swipe_straight5', 'swipe_straight6', 'swipe_straight7', 'swipe_straight8'];
            const teffectframes = ['', '', '', '', '', 'swipestraight', 'swipestraight', 'swipestraight', 'swipestraight', '', '', ''];
            const handframes = [ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(20, 0), ccp(50, 0), ccp(90, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0)];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];

            this.effect.setPosition(ccp(50, -55));
            this.body.setPosition(ccp(-20, 15));
            this.defaulthandpos = ccp(0, -100);
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_2);
        } else if (msg === 'collectcoin') {
            const tbodyframes = ['', '', '', 'collectcoin0', 'collectcoin1', 'collectcoin2', 'collectcoin3', 'collectcoin4', 'collectcoin5', 'collectcoin6', 'collectcoin7', 'collectcoin8'];
            const teffectframes = ['', '', '', '', '', 'swipestraight', 'swipestraight', 'swipestraight', 'swipestraight', '', '', ''];
            const handframes = [ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(20, 0), ccp(50, 0), ccp(90, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0)];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];

            this.effect.setPosition(ccp(50, -55));
            this.body.setPosition(ccp(-20, 15));
            this.defaulthandpos = ccp(0, -100);
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_1);
        } else if (msg === 'shot') {
            const tbodyframes = ['shot7', 'shot7', 'shot7', 'shot0', 'shot1', 'shot2', 'shot3', 'shot4', 'shot5', 'shot6', 'shot7', 'shot7', 'shot7'];
            const teffectframes = ['', '', '', '', '', '', '', 'jump', 'jump', '', '', '', ''];
            const handframes = [ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0), ccp(-6, 0), ccp(-12, 0), ccp(-6, 0), ccp(-6, 0), ccp(0, 0), ccp(0, 0), ccp(0, 0)];
            const nosignfr = [NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW, NOSHOW];

            this.body.setPosition(ccp(0, 15));
            this.effect.setPosition(ccp(50, -50));
            this.defaulthandpos = ccp(100, -100);
            this.make_anim_body(tbodyframes, teffectframes, handframes, nosignfr, TEX_TUTORIAL_ANIM_1);
        } else {
            console.warn('ERROR TUTORIAL NOT FOUND:', msg);
        }

        this.effect.setPosition(
            ccp(
                this.effect.position.x / CC_CONTENT_SCALE_FACTOR(),
                this.effect.position.y / CC_CONTENT_SCALE_FACTOR()
            )
        );
        return this;
    }

    update() {
        if (this.animlen <= 0) return;
        this.animdelayct++;
        if (this.animdelayct >= this.animspeed) {
            this.curframe = this.curframe + 1 >= this.animlen ? 0 : this.curframe + 1;
            this.body.setTextureRect(this.frames[this.curframe]);
            this.effect.setTextureRect(this.effectframes[this.curframe]);

            const handOffset = this.handposframes[this.curframe];
            const tar_hand_pos = CGPointAdd(this.defaulthandpos, handOffset);
            tar_hand_pos.x /= CC_CONTENT_SCALE_FACTOR();
            tar_hand_pos.y /= CC_CONTENT_SCALE_FACTOR();
            this.hand.setPosition(tar_hand_pos);
            this.hand.setVisible(!_ptEq(handOffset, NOSHOW));

            const nosignPos = this.nosignframes[this.curframe];
            this.nosign.setPosition(nosignPos);
            this.nosign.setVisible(!_ptEq(nosignPos, NOSHOW));

            this.animdelayct = 0;
        } else {
            this.animdelayct++;
        }
    }

    make_anim_body(tbodyframes, teffectframes, handframes, nosignf, src) {
        this.cons_body_anim_tar(src, tbodyframes, 10);
        this.addChild(this.body);

        this.cons_effect_anim(TEX_TUTORIAL_OBJ, teffectframes);
        this.addChild(this.effect);

        this.cons_hand_anim(handframes);
        this.hand.setPosition(CGPointAdd(this.defaulthandpos, this.handposframes[this.curframe]));
        this.addChild(this.hand);

        this.cons_nosign_anim(nosignf);
        this.addChild(this.nosign);
    }

    cons_nosign_anim(poss) {
        this.nosign.setTexture(Resource.get_tex(TEX_TUTORIAL_OBJ));
        this.nosign.setTextureRect(
            FileCache.get_cgrect_from_plist(TEX_TUTORIAL_OBJ, 'nosign')
        );
        this.nosign.setScale(1);
        this.nosignframes = [];
        for (let i = 0; i < this.animlen; i++) {
            this.nosignframes.push(ccp(poss[i].x, poss[i].y));
        }
        this.nosign.setVisible(false);
    }

    cons_hand_anim(poss) {
        this.hand.setTexture(Resource.get_tex(TEX_TUTORIAL_OBJ));
        this.hand.setTextureRect(
            FileCache.get_cgrect_from_plist(TEX_TUTORIAL_OBJ, 'hand')
        );
        this.hand.setScale(0.75);
        this.handposframes = [];
        for (let i = 0; i < this.animlen; i++) {
            this.handposframes.push(ccp(poss[i].x, poss[i].y));
        }
        this.hand.setVisible(false);
    }

    cons_effect_anim(tar, a) {
        this.effectframes = [];
        for (let i = 0; i < this.animlen; i++) {
            this.effectframes.push(_getRectOrEmpty(tar, a[i]));
        }
        this.effect.setTexture(Resource.get_tex(tar));
        this.effect.setTextureRect(this.effectframes[this.curframe]);
    }

    cons_body_anim_tar(tar, a, speed) {
        this.frames = [];
        this.animlen = a.length;
        this.curframe = 0;
        this.animspeed = speed;

        for (let i = 0; i < a.length; i++) {
            this.frames.push(_getRectOrEmpty(tar, a[i]));
        }
        this.body.setTexture(Resource.get_tex(tar));
        this.body.setTextureRect(this.frames[this.curframe]);
    }
}
