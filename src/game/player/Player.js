import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CSF_CCSprite,
    CCSpriteFrame,
    CCAnimation,
    CCAnimate,
    ccp,
    CGRectMake,
} from '../../cocos/index.js';
import { Common, float_random, streq } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import {
    Resource,
    TEX_DOG_RUN_1,
    TEX_DOG_RUN_2,
    TEX_DOG_RUN_3,
    TEX_DOG_RUN_4,
    TEX_DOG_RUN_5,
    TEX_DOG_RUN_6,
    TEX_DOG_RUN_7,
    TEX_DOG_SPLASH,
    TEX_DOG_ARMORED,
    TEX_SWEATANIM_SS,
    TEX_DASHJUMPPARTICLES_SS,
    TEX_PARTICLES,
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { DataStore } from '../../util/DataStore.js';
import {
    AudioManager,
    SFX_BARK_HIGH,
    SFX_BARK_MID,
    SFX_BARK_LOW,
    SFX_POWERDOWN,
} from '../../util/AudioManager.js';
import {
    GEventDispatcher,
    GEvent,
    GEventType_ITEM_DURATION_PCT,
} from '../../util/GEventDispatcher.js';
import {
    GameItemCommon,
    Item_Magnet,
    Item_Heart,
    Item_Shield,
    Item_Clock,
} from '../../user/GameItemCommon.js';
import {
    PlayerEffectParams,
    player_anim_mode,
    player_anim_mode_RUN_SLOW,
    player_anim_mode_RUN_MED,
    player_anim_mode_RUN_FAST,
    player_anim_mode_RUN_NONE,
    player_anim_mode_CAPE,
    player_anim_mode_ROCKET,
    player_anim_mode_HIT,
    player_anim_mode_SPLASH,
    player_anim_mode_DASH,
    player_anim_mode_SWING,
    player_anim_mode_FLASH,
    player_anim_mode_FLIP,
    player_anim_mode_HEAD,
    CharacterPower,
    CharacterPower_DOUBLELIVES,
    CharacterPower_AUTOMAGNET,
    CharacterPower_HIGHERJUMP,
    CharacterPower_SLOWFALL,
    CharacterPower_TRIPLEJUMP,
    CharacterPower_LONGDASH,
    CharacterPower_DOUBLEDASH,
} from '../playereffect/PlayerEffectParams.js';
import { DashEffect } from '../playereffect/DashEffect.js';
import { DogRocketEffect } from '../playereffect/DogRocketEffect.js';
import { GameControlImplementation } from '../core/GameControlImplementation.js';
import {
    MagnetItemEffect,
    HeartItemEffect,
    ClockItemEffect,
} from './MagnetItemEffect.js';
import { ArmorBreakEffect } from '../particle/ArmorBreakEffect.js';
import { RocketParticle } from '../particle/RocketParticle.js';
import { RotateFadeOutParticle } from '../particle/RotateFadeOutParticle.js';
import { StreamParticle } from '../particle/StreamParticle.js';

export {
    player_anim_mode,
    player_anim_mode_RUN_SLOW,
    player_anim_mode_RUN_MED,
    player_anim_mode_RUN_FAST,
    player_anim_mode_RUN_NONE,
    player_anim_mode_CAPE,
    player_anim_mode_ROCKET,
    player_anim_mode_HIT,
    player_anim_mode_SPLASH,
    player_anim_mode_DASH,
    player_anim_mode_SWING,
    player_anim_mode_FLASH,
    player_anim_mode_FLIP,
    player_anim_mode_HEAD,
    CharacterPower,
    CharacterPower_DOUBLELIVES,
    CharacterPower_AUTOMAGNET,
    CharacterPower_HIGHERJUMP,
    CharacterPower_SLOWFALL,
    CharacterPower_TRIPLEJUMP,
    CharacterPower_LONGDASH,
    CharacterPower_DOUBLEDASH,
};

const IMGWID = 64;
const IMGHEI = 58;
const IMG_OFFSET_X = 0;
const IMG_OFFSET_Y = 0;

const DEFAULT_GRAVITY = -0.5;
const HITBOX_RESCALE = 0.7;

const TRAIL_MIN = 8;
const TRAIL_MAX = 15;

const DEFAULT_SPEED = 7;
const DEFAULT_DASH_MAGNET_RAD = 150;

const DATASTORE_KEY_CUR_CHARACTER = 'cur_character';

const ID_TO_NAME = {
    [TEX_DOG_RUN_1]: 'OG',
    [TEX_DOG_RUN_2]: 'Cate',
    [TEX_DOG_RUN_3]: 'Penny',
    [TEX_DOG_RUN_4]: 'Spot',
    [TEX_DOG_RUN_5]: 'Chubs',
    [TEX_DOG_RUN_6]: 'Dubs',
    [TEX_DOG_RUN_7]: 'Brock',
};

const ID_TO_FULLNAME = {
    [TEX_DOG_RUN_1]: 'OG the Mutt',
    [TEX_DOG_RUN_2]: 'Cate the Corgi',
    [TEX_DOG_RUN_3]: 'Penny the Poodle',
    [TEX_DOG_RUN_4]: 'Spot the Dalmation',
    [TEX_DOG_RUN_5]: 'Chubs the Pug',
    [TEX_DOG_RUN_6]: 'Dubs the Husky',
    [TEX_DOG_RUN_7]: 'Brock the Lab',
};

const ID_TO_POWERDESC = {
    [TEX_DOG_RUN_1]: 'None',
    [TEX_DOG_RUN_2]: 'double lives',
    [TEX_DOG_RUN_3]: 'higher jump',
    [TEX_DOG_RUN_4]: 'triple jump',
    [TEX_DOG_RUN_5]: 'auto magnet',
    [TEX_DOG_RUN_6]: 'longer dash',
    [TEX_DOG_RUN_7]: 'double dash',
};

let CURRENT_CHARACTER = null;

function _ensureCurrentCharacter() {
    if (CURRENT_CHARACTER == null) {
        const stored = DataStore.get_str_for_key(DATASTORE_KEY_CUR_CHARACTER);
        CURRENT_CHARACTER = stored || TEX_DOG_RUN_1;
    }
    return CURRENT_CHARACTER;
}

export class Player extends CSF_CCSprite {
    static character_bark() {
        const cur = _ensureCurrentCharacter();
        if (streq(cur, TEX_DOG_RUN_2) || streq(cur, TEX_DOG_RUN_3) || streq(cur, TEX_DOG_RUN_5)) {
            AudioManager.playsfx(SFX_BARK_HIGH);
        } else if (streq(cur, TEX_DOG_RUN_6) || streq(cur, TEX_DOG_RUN_7)) {
            AudioManager.playsfx(SFX_BARK_LOW);
        } else {
            AudioManager.playsfx(SFX_BARK_MID);
        }
    }

    static current_character_has_power(power) {
        const cur = _ensureCurrentCharacter();
        if (power === CharacterPower_DOUBLELIVES) {
            return streq(cur, TEX_DOG_RUN_2);
        } else if (power === CharacterPower_AUTOMAGNET) {
            return streq(cur, TEX_DOG_RUN_5);
        } else if (power === CharacterPower_HIGHERJUMP) {
            return streq(cur, TEX_DOG_RUN_3);
        } else if (power === CharacterPower_SLOWFALL) {
            return streq(cur, TEX_DOG_RUN_3);
        } else if (power === CharacterPower_TRIPLEJUMP) {
            return streq(cur, TEX_DOG_RUN_4);
        } else if (power === CharacterPower_LONGDASH) {
            return streq(cur, TEX_DOG_RUN_6);
        } else if (power === CharacterPower_DOUBLEDASH) {
            return streq(cur, TEX_DOG_RUN_7);
        }
        return false;
    }

    static set_character(tar) {
        CURRENT_CHARACTER = tar;
        DataStore.set_key_str(DATASTORE_KEY_CUR_CHARACTER, tar);
    }

    static get_character() {
        return _ensureCurrentCharacter();
    }

    static get_name(tar) {
        return ID_TO_NAME[tar] || '';
    }

    static get_full_name(tar) {
        return ID_TO_FULLNAME[tar] || '';
    }

    static get_power_desc(tar) {
        return ID_TO_POWERDESC[tar] || '';
    }

    static cons_at(pt) {
        const new_player = Player.node();
        new_player.reset_params();

        const player_img = CCSprite.node();
        new_player.player_img = player_img;
        new_player.last_ndir = 1;
        new_player.movedir = 1;
        new_player.current_island = null;

        player_img.setAnchorPoint(ccp(0.5, 0));
        player_img.setPosition(
            ccp(IMG_OFFSET_X * CC_CONTENT_SCALE_FACTOR(), IMG_OFFSET_Y * CC_CONTENT_SCALE_FACTOR())
        );

        new_player.up_vec = VecLib.cons_x(0, 1, 0);
        new_player.addChild(player_img);

        new_player.cons_anim();

        new_player.start_pt = ccp(pt.x, pt.y);
        new_player.setPosition(new_player.start_pt);

        return new_player;
    }

    constructor() {
        super();

        this.vx = 0;
        this.vy = 0;
        this.player_img = null;
        this.current_island = null;
        this.up_vec = VecLib.cons_x(0, 1, 0);
        this.start_pt = ccp(0, 0);
        this.last_ndir = 1;
        this.movedir = 1;
        this.floating = false;
        this.dashing = false;
        this.dead = false;
        this.current_swingvine = null;
        this.current_cannon = null;

        this.current_params = null;
        this.temp_params = null;
        this.particlectr = 0;

        this.prevndir = 1;
        this.flipctr = 0;
        this.cur_scy = 1;
        this.inair_ct = 0;
        this.lastswap = 0;
        this.armor_sparkle_ct = 0;

        this.game_engine_layer = null;

        this.new_spd = 0;
        this.new_spd_ct = 0;
        this.new_magnetrad = 0;
        this.new_magnetrad_ct = 0;
        this.armored_ct = 0;
        this.heart_ct = 0;
        this.clock_ct = 0;

        this.current_anim_action = null;
        this.normal_anims = new Map();
        this.armored_anims = new Map();
        this.anim_mode = -1;

        this.refresh_hitrect = true;
        this.cached_rect = Common.hitrect_cons_wh(0, 0, 0, 0);

        this.sweatanim = CCSprite.node();
        this.sweatanim.runAction(this.make_sweatanim());
        this.sweatanim.setPosition(
            ccp(-30 / CC_CONTENT_SCALE_FACTOR(), 45 / CC_CONTENT_SCALE_FACTOR())
        );
        this.sweatanim.setVisible(false);
        this.addChild(this.sweatanim, 10);

        this.dashlines = CCSprite.node();
        this.dashlines.runAction(this.make_dashlines_anim());
        this.dashlines.setPosition(ccp(0, 30 / CC_CONTENT_SCALE_FACTOR()));
        this.dashlines.setScale(1.4);
        this.dashlines.setVisible(false);
        this.addChild(this.dashlines);
    }

    make_dashlines_anim() {
        const texture = Resource.get_tex(TEX_DASHJUMPPARTICLES_SS);
        const animFrames = [
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_DASHJUMPPARTICLES_SS, 'dashline_1')
            ),
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_DASHJUMPPARTICLES_SS, 'dashline_2')
            ),
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_DASHJUMPPARTICLES_SS, 'dashline_3')
            ),
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_DASHJUMPPARTICLES_SS, 'dashline_2')
            ),
        ];
        return Common.make_anim_frames(animFrames, 0.1);
    }

    make_sweatanim() {
        const texture = Resource.get_tex(TEX_SWEATANIM_SS);
        const animFrames = [
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_SWEATANIM_SS, 'sweat0')
            ),
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_SWEATANIM_SS, 'sweat1')
            ),
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_SWEATANIM_SS, 'sweat2')
            ),
            CCSpriteFrame.frameWithTexture(
                texture,
                FileCache.get_cgrect_from_plist(TEX_SWEATANIM_SS, 'sweat3')
            ),
        ];
        return Common.make_anim_frames(animFrames, 0.1);
    }

    start_anim(tar) {
        if (tar === this.anim_mode) {
            return false;
        }
        if (this.current_anim_action != null && this.player_img) {
            this.player_img.stopAction(this.current_anim_action);
        }
        this.anim_mode = tar;
        const map = this.armored_ct ? this.armored_anims : this.normal_anims;
        const act = map.get(this.anim_mode);
        if (!act) {
            throw new Error(`Player: anim hash get was null for mode ${this.anim_mode}`);
        }
        this.current_anim_action = act;
        if (this.player_img) {
            this.player_img.runAction(this.current_anim_action);
        }
        return true;
    }

    update(g) {
        this.game_engine_layer = g;

        this.update_ieffects(g);

        const curParams = this.get_current_params();
        if (
            this.current_island == null &&
            this.current_swingvine == null &&
            !(curParams instanceof DogRocketEffect)
        ) {
            this.mov_center_rotation();
        } else if (this.current_island != null) {
            this.add_running_dust_particles(g);
        }

        if (
            curParams.cur_airjump_count === 0 &&
            curParams.cur_dash_count === 0 &&
            this.current_island == null
        ) {
            this.sweatanim.setVisible(true);
        } else {
            this.sweatanim.setVisible(false);
        }

        let cur_param_anim_mode = curParams.get_anim();
        if (this.current_cannon != null) {
            cur_param_anim_mode = player_anim_mode_HEAD;
            this.player_img.setPosition(
                ccp(-4 / CC_CONTENT_SCALE_FACTOR(), -25 / CC_CONTENT_SCALE_FACTOR())
            );
            this.player_img.setVisible(this.current_cannon.cannon_show_head(this));
        } else {
            this.player_img.setPosition(
                ccp(
                    IMG_OFFSET_X * CC_CONTENT_SCALE_FACTOR(),
                    IMG_OFFSET_Y * CC_CONTENT_SCALE_FACTOR()
                )
            );
            this.player_img.setVisible(true);
        }

        this.dashing =
            cur_param_anim_mode === player_anim_mode_DASH || curParams.is_also_dashing();
        this.dashlines.setVisible(this.dashing);
        if (curParams instanceof DashEffect) {
            const len = DashEffect.dash_effect_length() || 1;
            const pct = curParams.time_left / len;
            this.dashlines.setOpacity(200 * pct + 55);
        }

        if (this.current_swingvine != null) {
            this.swingvine_attach_anim();
            this.start_anim(player_anim_mode_SWING);
        } else if (
            cur_param_anim_mode === player_anim_mode_RUN_SLOW ||
            cur_param_anim_mode === player_anim_mode_RUN_MED ||
            cur_param_anim_mode === player_anim_mode_RUN_FAST
        ) {
            this.runanim_update();
        } else if (cur_param_anim_mode === player_anim_mode_DASH) {
            if (this.current_island != null) {
                this.cur_scy = this.last_ndir;
            } else {
                this.cur_scy = 1;
                this.last_ndir = 1;
            }
            this.start_anim(player_anim_mode_DASH);
        } else if (cur_param_anim_mode === player_anim_mode_CAPE) {
            this.start_anim(player_anim_mode_CAPE);
        } else if (cur_param_anim_mode === player_anim_mode_ROCKET) {
            if (this.current_island != null) {
                this.cur_scy = this.last_ndir;
            } else {
                this.cur_scy = 1;
                this.last_ndir = 1;
            }
            this.start_anim(player_anim_mode_ROCKET);
            if (g && typeof g.add_particle === 'function') {
                g.add_particle(
                    RocketParticle.cons_x(this.position.x - 40, this.position.y + 20)
                );
            }
        } else if (cur_param_anim_mode === player_anim_mode_HIT) {
            if (this.current_island != null && this.current_island.ndir < 0) {
                this.cur_scy = -1;
            } else {
                this.cur_scy = 1;
            }
            this.start_anim(player_anim_mode_HIT);
        } else if (cur_param_anim_mode === player_anim_mode_FLASH) {
            this.start_anim(player_anim_mode_FLASH);
        } else if (cur_param_anim_mode === player_anim_mode_SPLASH) {
            this.cur_scy = 1;
            this.start_anim(player_anim_mode_SPLASH);
        } else if (cur_param_anim_mode === player_anim_mode_HEAD) {
            this.start_anim(player_anim_mode_HEAD);
        }

        if (this.current_swingvine != null) {
            this.cur_scy = 1;
        }

        this.csf_setScaleY(this.cur_scy);
        this.update_params(g);
        this.refresh_hitrect = true;
    }

    // Internal effects system (for effects that should persist)
    update_ieffects(g) {
        if (this.new_spd_ct > 0) this.new_spd_ct--;

        if (this.new_magnetrad_ct > 0) {
            this.new_magnetrad_ct--;
            if (this.new_magnetrad_ct > 0) {
                const maxLen = GameItemCommon.get_uselength_for(Item_Magnet, this.game_engine_layer) || 1;
                GEventDispatcher.push_event(
                    GEvent.cons_type(GEventType_ITEM_DURATION_PCT)
                        .add_f1(this.new_magnetrad_ct / maxLen, 0)
                        .add_i1(Item_Magnet, 0)
                );
            } else {
                this.reset_magnet_ieffect();
                AudioManager.playsfx(SFX_POWERDOWN);
            }
        }

        if (this.heart_ct > 0) {
            this.heart_ct--;
            if (this.heart_ct > 0) {
                const maxLen = GameItemCommon.get_uselength_for(Item_Heart, this.game_engine_layer) || 1;
                GEventDispatcher.push_event(
                    GEvent.cons_type(GEventType_ITEM_DURATION_PCT)
                        .add_f1(this.heart_ct / maxLen, 0)
                        .add_i1(Item_Heart, 0)
                );
            } else {
                this.reset_heart();
            }
        }

        if (this.armored_ct > 0) {
            AudioManager.play_invincible_for(2);

            this.armor_sparkle_ct += Common.get_dt_Scale();
            if (this.armor_sparkle_ct >= 2) {
                if (g && typeof g.add_particle === 'function') {
                    const sparkle = RotateFadeOutParticle.cons_tex(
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
                        );
                    g.add_particle(sparkle);
                }
                this.armor_sparkle_ct = 0;
            }

            this.armored_ct--;
            const maxLen = GameItemCommon.get_uselength_for(Item_Shield, this.game_engine_layer) || 1;
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_ITEM_DURATION_PCT)
                    .add_f1(this.armored_ct / maxLen, 0)
                    .add_i1(Item_Shield, 0)
            );
            if (this.armored_ct === 0) {
                if (this.game_engine_layer) {
                    ArmorBreakEffect.cons_at(this.get_center(), this.game_engine_layer);
                }
                this.reset_is_armored();
                AudioManager.playsfx(SFX_POWERDOWN);
            }
        }

        if (this.clock_ct > 0 && GameControlImplementation.get_clockbutton_hold()) {
            this.clock_ct--;
            const maxLen = GameItemCommon.get_uselength_for(Item_Clock, this.game_engine_layer) || 1;
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_ITEM_DURATION_PCT)
                    .add_f1(this.clock_ct / maxLen, 0)
                    .add_i1(Item_Clock, 0)
            );
            if (this.clock_ct === 0) {
                this.reset_clockeffect();
                AudioManager.playsfx(SFX_POWERDOWN);
            }
        }
    }

    get_speed() {
        return this.new_spd_ct > 0 ? this.new_spd : DEFAULT_SPEED;
    }

    set_new_spd(spd, ct) {
        this.new_spd = spd;
        this.new_spd_ct = ct;
    }

    reset_speed_ieffect() {
        this.new_spd_ct = 0;
    }

    set_magnet_rad(rad, ct) {
        this.new_magnetrad = rad;
        this.new_magnetrad_ct = ct;
        if (this.game_engine_layer) {
            this.game_engine_layer.add_gameobject(MagnetItemEffect.cons());
        }
    }

    get_magnet_rad() {
        if (this.new_magnetrad_ct > 0) {
            return this.new_magnetrad;
        } else if (
            this.dashing ||
            Player.current_character_has_power(CharacterPower_AUTOMAGNET)
        ) {
            return DEFAULT_DASH_MAGNET_RAD;
        } else {
            return 20;
        }
    }

    reset_magnet_ieffect() {
        this.new_magnetrad_ct = 0;
        GEventDispatcher.immediate_event(
            GEvent.cons_type(GEventType_ITEM_DURATION_PCT).add_f1(0, 0).add_i1(Item_Magnet, 0)
        );
    }

    set_armored(time) {
        this.armored_ct = time;
        const tmp_cur_anim_mode = this.anim_mode;
        this.anim_mode = -1;
        if (tmp_cur_anim_mode !== -1) {
            this.start_anim(tmp_cur_anim_mode);
        }
    }

    is_armored() {
        return this.armored_ct > 0;
    }

    end_armored() {
        this.armored_ct = 1;
    }

    reset_is_armored() {
        this.armored_ct = 0;
        const tmp_cur_anim_mode = this.anim_mode;
        this.anim_mode = -1;
        if (tmp_cur_anim_mode !== -1) {
            this.start_anim(tmp_cur_anim_mode);
        }
    }

    set_heart(time) {
        this.reset_heart();
        this.heart_ct = time;
        if (this.game_engine_layer) {
            this.game_engine_layer.add_gameobject(HeartItemEffect.cons());
        }
    }

    has_heart() {
        return this.heart_ct > 0;
    }

    reset_heart() {
        this.heart_ct = 0;
        GEventDispatcher.immediate_event(
            GEvent.cons_type(GEventType_ITEM_DURATION_PCT).add_f1(0, 0).add_i1(Item_Heart, 0)
        );
    }

    set_clockeffect(time) {
        this.clock_ct = time;
        if (this.game_engine_layer) {
            this.game_engine_layer.add_gameobject(ClockItemEffect.cons());
        }
    }

    is_clockeffect() {
        return this.clock_ct > 0;
    }

    reset_clockeffect() {
        this.clock_ct = 0;
        GEventDispatcher.immediate_event(
            GEvent.cons_type(GEventType_ITEM_DURATION_PCT).add_f1(0, 0).add_i1(Item_Clock, 0)
        );
    }

    start_rocket_effect(duration) {
        this.add_effect(DogRocketEffect.cons_from(this.get_current_params(), duration));
    }

    reset_all_ieffects() {
        this.reset_magnet_ieffect();
        this.reset_speed_ieffect();
        this.reset_is_armored();
        this.reset_heart();
        this.reset_clockeffect();
    }

    mov_center_rotation() {
        let dv = VecLib.cons_x(this.vx, this.vy, 0);
        dv = VecLib.normalize(dv);

        let rot = -Common.rad_to_deg(VecLib.get_angle_in_rad(dv));
        const sig = Common.sig(rot);
        rot = sig * Math.sqrt(Math.abs(rot));
        this.setRotation(rot);
    }

    get_center() {
        const phit = this.get_hit_rect_ignore_noclip();
        return ccp((phit.x2 - phit.x1) / 2 + phit.x1, (phit.y2 - phit.y1) / 2 + phit.y1);
    }

    add_running_dust_particles(g) {
        const vel = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (vel > TRAIL_MIN) {
            const ch = ((vel - TRAIL_MIN) / (TRAIL_MAX - TRAIL_MIN)) * 100;
            if (Math.floor(Math.random() * 100) < ch) {
                let dv = this.current_island.get_tangent_vec();
                dv = VecLib.normalize(dv);
                dv = VecLib.scale(dv, -2.5);
                dv.x += float_random(-3, 3);
                dv.y += float_random(-3, 3);
                if (g && typeof g.add_particle === 'function') {
                    const p =
                        typeof StreamParticle.cons_x_vx === 'function'
                            ? StreamParticle.cons_x_vx(this.position.x, this.position.y, dv.x, dv.y)
                            : StreamParticle.cons_x(this.position.x, this.position.y, dv.x, dv.y);
                    g.add_particle(p);
                }
            }
        }
    }

    swingvine_attach_anim() {
        if (!Common.fuzzyeq_a(this.rotation, -90, 1)) {
            const dir = Common.shortest_dist_from_cur(this.rotation, -90) * 0.8;
            this.setRotation(this.rotation + dir);
        } else {
            this.start_anim(player_anim_mode_SWING);
        }
    }

    runanim_update() {
        if (this.last_ndir !== this.prevndir && this.last_ndir < 0) {
            // if land on reverse, start flip
            this.flipctr = 10;
        } else if (this.flipctr <= 0 && this.current_island == null && this.cur_scy < 0) {
            // if jump from reverse, start flip
            this.flipctr = 10;
        }
        this.prevndir = this.last_ndir;

        this.lastswap--;

        if (this.flipctr > 0) {
            this.cur_scy = this.last_ndir;
            this.flipctr--;
            this.start_anim(player_anim_mode_FLIP);

            if (this.flipctr === 0 && this.current_island == null && this.cur_scy < 0) {
                // finish jump from reverse flip
                this.cur_scy = 1;
            }
        } else if (this.current_island == null) {
            this.cur_scy = 1;
            if (this.floating) {
                this.start_anim(player_anim_mode_RUN_FAST);
            } else {
                this.start_anim(player_anim_mode_RUN_NONE);
            }
        } else {
            this.last_ndir = this.current_island.ndir;
            this.cur_scy = this.last_ndir;

            if (this.lastswap > 0) return;

            const vel = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            if (vel > 10) {
                if (this.start_anim(player_anim_mode_RUN_FAST)) this.lastswap = 10;
            } else if (vel > 5) {
                if (this.start_anim(player_anim_mode_RUN_MED)) this.lastswap = 10;
            } else {
                if (this.start_anim(player_anim_mode_RUN_SLOW)) this.lastswap = 10;
            }
        }
    }

    update_params(g) {
        if (this.temp_params != null) {
            this.temp_params.update(this, g);
            this.temp_params.decrement_timer();
            if (this.temp_params.time_left === 0) {
                this.temp_params.effect_end();
                this.temp_params = null;
            }
        } else if (this.current_params != null) {
            this.current_params.update(this, g);
        }
    }

    // Player effect params system
    get_current_params() {
        if (this.temp_params != null) {
            return this.temp_params;
        }
        return this.current_params;
    }

    get_default_params() {
        return this.current_params;
    }

    reset() {
        this.setPosition(this.start_pt);
        this.current_island = null;
        this.up_vec = VecLib.cons_x(0, 1, 0);
        this.vx = 0;
        this.vy = 0;
        this.setRotation(0);
        this.last_ndir = 1;
        this.prevndir = 1;
        this.flipctr = 0;
        this.cur_scy = 1;
        this.lastswap = 0;
        this.floating = false;
        this.dashing = false;
        this.dead = false;
        this.current_swingvine = null;
        this.current_cannon = null;
        this.refresh_hitrect = true;
        this.start_anim(player_anim_mode_RUN_NONE);
        this.reset_all_ieffects();
        this.reset_params();
    }

    reset_params() {
        if (this.temp_params != null) {
            this.temp_params.effect_end();
            this.temp_params = null;
        }
        if (this.current_params != null) {
            this.current_params.effect_end();
            this.current_params = null;
        }
        this.current_params = new PlayerEffectParams();
        this.current_params.player = this;
        this.current_params.cur_gravity = DEFAULT_GRAVITY;
        this.current_params.cur_airjump_count = 1;
        this.current_params.cur_dash_count = 1;
        this.current_params.time_left = -1;
    }

    add_effect(effect) {
        if (this.temp_params != null) {
            if (this.game_engine_layer != null) {
                this.temp_params.effect_end();
            }
            this.temp_params = null;
        }
        this.temp_params = effect;
        this.temp_params.effect_begin(this);
    }

    add_effect_suppress_current_end_effect(effect) {
        if (this.temp_params != null) {
            this.temp_params = null;
        }
        this.temp_params = effect;
        this.temp_params.effect_begin(this);
    }

    remove_temp_params(_g) {
        if (this.temp_params != null) {
            this.temp_params.effect_end();
            this.temp_params = null;
        }
    }

    get_hit_rect_ignore_noclip() {
        const cur = this.get_current_params();
        const cur_nc = cur.noclip;
        cur.noclip = 0;
        const gets = this.get_hit_rect();
        cur.noclip = cur_nc;
        return gets;
    }

    get_jump_rect() {
        return Common.hitrect_cons_wh(this.position.x - 25, this.position.y, 50, 4);
    }

    get_hit_rect_rescale(rsc) {
        if (this.get_current_params().noclip) {
            return Common.hitrect_cons_wh(0, 0, 0, 0);
        }

        let v = VecLib.cons_x(this.up_vec.x, this.up_vec.y, 0);
        let h = VecLib.cross(v, VecLib.Z_VEC());
        const x = this.position.x;
        const y = this.position.y;
        h = VecLib.normalize(h);
        v = VecLib.normalize(v);
        h = VecLib.scale(h, (IMGWID / 2) * rsc);
        v = VecLib.scale(v, IMGHEI * rsc);

        const pts = [
            ccp(x - h.x, y - h.y),
            ccp(x + h.x, y + h.y),
            ccp(x - h.x + v.x, y - h.y + v.y),
            ccp(x + h.x + v.x, y + h.y + v.y),
        ];

        let x1 = pts[0].x;
        let y1 = pts[0].y;
        let x2 = pts[0].x;
        let y2 = pts[0].y;

        for (let i = 0; i < 4; i++) {
            x1 = Math.min(pts[i].x, x1);
            y1 = Math.min(pts[i].y, y1);
            x2 = Math.max(pts[i].x, x2);
            y2 = Math.max(pts[i].y, y2);
        }

        return Common.hitrect_cons_x1(x1, y1, x2, y2);
    }

    get_hit_rect() {
        if (this.get_current_params().noclip) {
            return Common.hitrect_cons_wh(0, 0, 0, 0);
        } else if (!this.refresh_hitrect) {
            return this.cached_rect;
        }

        this.cached_rect = this.get_hit_rect_rescale(HITBOX_RESCALE);
        this.refresh_hitrect = false;
        return this.cached_rect;
    }

    // Animation configuration
    get_run_animstr() {
        const run = [];
        for (let i = 0; i < 5; i++) {
            run.push('run_0', 'run_1', 'run_2', 'run_3');
        }
        run.push('run_blink', 'run_1', 'run_2', 'run_3');
        return run;
    }

    do_run_anim() {
        this.start_anim(player_anim_mode_RUN_FAST);
    }

    do_stand_anim() {
        this.start_anim(player_anim_mode_RUN_NONE);
    }

    do_cape_anim() {
        this.start_anim(player_anim_mode_CAPE);
        this.dashlines.setVisible(false);
        this.sweatanim.setVisible(false);
    }

    do_drown_anim() {
        this.start_anim(player_anim_mode_SPLASH);
    }

    do_hit_anim() {
        this.start_anim(player_anim_mode_HIT);
    }

    cons_anim() {
        this.normal_anims = new Map();
        this.armored_anims = new Map();
        this.load_anims_into(this.normal_anims, Player.get_character());
        this.load_anims_into(this.armored_anims, TEX_DOG_ARMORED);
        this.start_anim(player_anim_mode_RUN_NONE);
    }

    load_anims_into(d, tar) {
        const run = this.get_run_animstr();
        d.set(player_anim_mode_RUN_SLOW, this.cons_anim_repeat_texstr(tar, 0.075, run));
        d.set(player_anim_mode_RUN_MED, this.cons_anim_repeat_texstr(tar, 0.06, run));
        d.set(player_anim_mode_RUN_FAST, this.cons_anim_repeat_texstr(tar, 0.05, run));
        d.set(player_anim_mode_RUN_NONE, this.cons_anim_repeat_texstr(tar, 0.075, ['run_0']));
        d.set(
            player_anim_mode_ROCKET,
            this.cons_anim_repeat_texstr(tar, 0.1, ['rocket_0', 'rocket_1', 'rocket_2'])
        );
        d.set(
            player_anim_mode_CAPE,
            this.cons_anim_repeat_texstr(tar, 0.1, ['cape_0', 'cape_1', 'cape_2', 'cape_3'])
        );
        d.set(
            player_anim_mode_HIT,
            this.cons_anim_once_texstr(tar, 0.1, ['hit_1', 'hit_2', 'hit_3'])
        );
        d.set(
            player_anim_mode_SPLASH,
            this.cons_anim_once_texstr(TEX_DOG_SPLASH, 0.1, ['splash1', 'splash2', 'splash3', ''])
        );
        d.set(
            player_anim_mode_DASH,
            this.cons_anim_repeat_texstr(tar, 0.05, ['roll_0', 'roll_1', 'roll_2', 'roll_3'])
        );
        d.set(player_anim_mode_SWING, this.cons_anim_repeat_texstr(tar, 1, ['swing_0']));
        d.set(
            player_anim_mode_FLASH,
            this.cons_anim_repeat_texstr(tar, 0.1, ['hit_0', 'hit_0_flash'])
        );
        d.set(
            player_anim_mode_FLIP,
            this.cons_anim_once_texstr(tar, 0.025, ['flip_4', 'flip_3', 'flip_2', 'flip_1', 'flip_0'])
        );
        d.set(player_anim_mode_HEAD, this.cons_anim_repeat_texstr(tar, 0.075, ['head']));
    }

    cur_anim_mode() {
        return this.anim_mode;
    }

    cons_anim_repeat_texstr(texkey, speed, a) {
        const animFrames = this.cons_texstr(texkey, a);
        return Common.make_anim_frames(animFrames, speed);
    }

    cons_anim_once_texstr(texkey, speed, a) {
        const animFrames = this.cons_texstr(texkey, a);
        return CCAnimate.actionWithAnimation(CCAnimation.animationWithFrames(animFrames, speed), false);
    }

    cons_texstr(tar, a) {
        const tex = Resource.get_tex(tar);
        const animFrames = [];
        for (let i = 0; i < a.length; i++) {
            const key = a[i];
            const rect = key
                ? FileCache.get_cgrect_from_plist(tar, key)
                : CGRectMake(0, 0, 0, 0);
            animFrames.push(CCSpriteFrame.frameWithTexture(tex, rect));
        }
        return animFrames;
    }

    setColor(color) {
        super.setColor(color);
        for (let i = 0; i < this.children.length; i++) {
            if (typeof this.children[i].setColor === 'function') {
                this.children[i].setColor(color);
            }
        }
    }

    setOpacity(opacity) {
        super.setOpacity(opacity);
        for (let i = 0; i < this.children.length; i++) {
            if (typeof this.children[i].setOpacity === 'function') {
                this.children[i].setOpacity(opacity);
            }
        }
    }

    dealloc() {
        if (this.player_img) this.player_img.stopAllActions();
        this.stopAllActions();
        this.normal_anims.clear();
        this.armored_anims.clear();
        if (this.sweatanim) this.sweatanim.stopAllActions();
        if (this.dashlines) this.dashlines.stopAllActions();
        this.game_engine_layer = null;
        this.removeAllChildrenWithCleanup(true);
    }
}

PlayerEffectParams.setPowerChecker((power) => Player.current_character_has_power(power));
