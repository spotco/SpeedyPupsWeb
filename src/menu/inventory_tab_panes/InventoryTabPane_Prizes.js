import {
    CC_CONTENT_SCALE_FACTOR,
    CCSprite,
    CSF_CCSprite,
    ccp,
    ccc3,
    CGPointZero,
    CGRectZero,
} from '../../cocos/index.js';
import { Common, CGPointAdd, drp, float_random, arr_shuffle } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { DataStore } from '../../util/DataStore.js';
import {
    Resource,
    TEX_UI_INGAMEUI_SS,
    TEX_ITEM_SS,
    TEX_DOG_RUN_2,
    TEX_DOG_RUN_5,
} from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import {
    AudioManager,
    SFX_BONE,
    SFX_CHECKPOINT,
    SFX_FAIL,
    SFX_FANFARE_LOSE,
    SFX_FANFARE_WIN,
} from '../../util/AudioManager.js';
import { TrackingUtil, TrackingEvt_SpinWheel } from '../../util/SdkStubs.js';
import { UserInventory } from '../../user/UserInventory.js';
import { DailyLoginPrizeManager } from '../../user/DailyLoginPrizeManager.js';
import { ExtrasManager } from '../../user/ExtrasManager.js';
import { Particle } from '../../game/particle/Particle.js';
import { InventoryTabPane, MenuCommon } from '../MenuCommon.js';
import { SpinButton } from '../SpinButton.js';
import { ShopBuyBoneFlyoutParticle } from '../ShopBuyBoneFlyoutParticle.js';
import { ShopBuyFlyoffTextParticle } from '../ShopBuyFlyoffTextParticle.js';
import { DailyLoginPopup } from '../DailyLoginPopup.js';
import { ExtrasUnlockPopup } from '../ExtrasUnlockPopup.js';

const PrizesPaneMode_REST = 0;
const PrizesPaneMode_SPINNING = 1;

const Prize_ManyCoin = 0;
const Prize_ManyBone = 1;
const Prize_Coin = 2;
const Prize_Bone = 3;
const Prize_Mystery = 4;
const Prize_None = 5;

const SPIN_COST = 500;
const NUM_WHEEL_SLOTS = 12;

function KEY_PRIZEWHEEL(x) {
    return `key_prizewheel_${x}`;
}

class PrizeIcon extends CCSprite {
    constructor() {
        super();
        this.prize_type = Prize_None;
    }
}

class PrizeFlyoutParticle extends Particle {
    constructor() {
        super();
        this.inner = null;
        this.start = ccp(0, 0);
        this.end = ccp(0, 0);
        this.ct = 50;
        this.ctmax = 50;
    }

    static cons_start(start, end) {
        return PrizeFlyoutParticle.node().pcons_start(start, end);
    }

    pcons_start(start, end) {
        this.start = ccp(start.x, start.y);
        this.end = ccp(end.x, end.y);
        this.ctmax = 50;
        this.ct = 50;
        this.inner = CSF_CCSprite.node();
        this.inner.setPosition(this.start);
        this.addChild(this.inner);
        this.setScale(1 / CC_CONTENT_SCALE_FACTOR());
        return this;
    }

    set_texture(tex, rect) {
        if (this.inner) {
            this.inner.setTexture(tex);
            this.inner.setTextureRect(rect);
        }
        return this;
    }

    update(_g) {
        const pct = (this.ctmax - this.ct) / this.ctmax;
        const tar = ccp(
            (this.end.x - this.start.x) * pct + this.start.x,
            (this.end.y - this.start.y) * pct + this.start.y
        );
        this.inner.setPosition(tar);
        this.inner.setOpacity(Math.trunc((1 - pct) * 255));
        const tarscale =
            this.ct > 35 ? (15 - (this.ct - 35)) / 15.0 + 1 : (2 * this.ct) / 35.0;
        this.inner.csf_setScale(Math.max(0.05, tarscale));
        this.ct -= Common.get_dt_Scale();
    }

    should_remove() {
        return this.ct <= 0;
    }
}

export class InventoryTabPane_Prizes extends InventoryTabPane {
    constructor() {
        super();
        this.touches = [];
        this.lights = [];
        this.prizes = [];
        this.particles = [];
        this.particle_holder = null;

        this.wheel_pointer = null;
        this.wheel_pointer_vr = 0;
        this.spinbutton = null;

        this.cur_bones_disp = null;
        this.cur_coins_disp = null;
        this.reset_in_disp = null;

        this.mode = PrizesPaneMode_REST;
        this.disp_bones = 0;
        this.last_light = -1;
    }

    static cons(parent) {
        return InventoryTabPane_Prizes.node().cons(parent);
    }

    static get_spin_cost() {
        return SPIN_COST;
    }

    cons(parent) {
        this.touches = [];
        this.prizes = [];
        this.lights = [];
        this.particles = [];

        this.particle_holder = CCSprite.node();
        this.addChild(this.particle_holder, 5);

        this.mode = PrizesPaneMode_REST;
        this.disp_bones = UserInventory.get_current_bones();

        const wheel_label = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'wheelofprizes')
        ).pos(Common.pct_of_obj(parent, 0.15, 0.725));
        wheel_label.setScale(0.5);
        this.addChild(wheel_label);

        this.addChild(
            Common.cons_label_pos(
                Common.pct_of_obj(parent, 0.84, 0.86),
                ccc3(20, 20, 20),
                14,
                'Wheel Resets In...'
            ).set_scale(1 / CC_CONTENT_SCALE_FACTOR())
        );

        this.reset_in_disp = Common.cons_label_pos(
            Common.pct_of_obj(parent, 0.84, 0.75),
            ccc3(200, 30, 30),
            34,
            ''
        ).set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        this.reset_in_disp.setColor(ccc3(200, 30, 30));
        this.addChild(this.reset_in_disp);

        const bones_disp_bg = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'currency_bones_disp')
        )
            .pos(Common.pct_of_obj(parent, 0.02, 0.25))
            .anchor_pt(ccp(0, 0.5));
        this.addChild(bones_disp_bg);

        this.cur_bones_disp = Common.cons_label_pos(
            Common.pct_of_obj(bones_disp_bg, 0.2, 0.5),
            ccc3(200, 30, 30),
            20,
            ''
        )
            .anchor_pt(ccp(0, 0.5))
            .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        bones_disp_bg.addChild(this.cur_bones_disp);

        const coins_disp_bg = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'currency_coins_disp')
        )
            .pos(Common.pct_of_obj(parent, 0.02, 0.1))
            .anchor_pt(ccp(0, 0.5));
        this.addChild(coins_disp_bg);

        this.cur_coins_disp = Common.cons_label_pos(
            Common.pct_of_obj(coins_disp_bg, 0.2, 0.5),
            ccc3(200, 30, 30),
            20,
            ''
        )
            .anchor_pt(ccp(0, 0.5))
            .set_scale(1 / CC_CONTENT_SCALE_FACTOR());
        coins_disp_bg.addChild(this.cur_coins_disp);

        const wheel_bg = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'menu_wheel_back')
        ).pos(Common.pct_of_obj(parent, 0.5, 0.5));
        this.addChild(wheel_bg);

        this.wheel_pointer = CCSprite.spriteWithTexture(
            Resource.get_tex(TEX_UI_INGAMEUI_SS),
            FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'menu_wheel_point')
        )
            .anchor_pt(ccp(0.5, 0.246))
            .pos(Common.pct_of_obj(wheel_bg, 0.5, 0.5));

        const uiTex = Resource.get_tex(TEX_UI_INGAMEUI_SS);
        const lightOffRect = FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'menu_wheel_light_off');
        const offsetRad = Common.deg_to_rad(15);

        for (let idx = 0; idx < NUM_WHEEL_SLOTS; idx++) {
            const angle = idx * (Math.PI / 6);
            const light = CCSprite.spriteWithTexture(uiTex, lightOffRect);

            const vl = VecLib.scale(
                VecLib.cons_x(Math.cos(angle + offsetRad), Math.sin(angle + offsetRad), 0),
                0.54
            );
            light.setPosition(Common.pct_of_obj(wheel_bg, 0.5 + vl.x, 0.5 + vl.y));
            wheel_bg.addChild(light);
            this.lights.push(light);

            const prize_icon = PrizeIcon.spriteWithTexture(uiTex, CGRectZero);
            prize_icon.prize_type = Prize_None;
            prize_icon.setScale(0.6);
            const vp = VecLib.scale(
                VecLib.cons_x(Math.cos(angle + offsetRad), Math.sin(angle + offsetRad), 0),
                0.41
            );
            prize_icon.setPosition(Common.pct_of_obj(wheel_bg, 0.5 + vp.x, 0.5 + vp.y));
            this.prizes.push(prize_icon);
            wheel_bg.addChild(prize_icon);
        }

        wheel_bg.setScale(0.9);
        wheel_bg.addChild(this.wheel_pointer);

        this.spinbutton = SpinButton.cons_pt(
            Common.pct_of_obj(parent, 0.84, 0.25),
            Common.cons_callback(this, 'spin')
        );
        this.addChild(this.spinbutton);
        this.touches.push(this.spinbutton);

        this.wheel_pointer_vr = 0;
        this.wheel_pointer.setRotation(float_random(-180, 180));

        this.conditional_refresh_prizes();

        return this;
    }

    conditional_refresh_prizes() {
        if (DailyLoginPrizeManager.daily_wheel_reset_open()) {
            this.reload_prizes();
            DailyLoginPrizeManager.take_daily_wheel_reset();
            return true;
        } else {
            for (let i = 0; i < this.prizes.length; i++) {
                const itr = this.prizes[i];
                const tar_type = DataStore.get_int_for_key(KEY_PRIZEWHEEL(i));
                if (itr.prize_type !== tar_type) {
                    itr.prize_type = tar_type;
                    const texkey = this.texkey_for_prize_type(tar_type);
                    itr.setTextureRect(
                        texkey
                            ? FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, texkey)
                            : CGRectZero
                    );
                }
            }
            return false;
        }
    }

    reload_prizes() {
        const in_prizes = [
            Prize_Mystery,
            Prize_ManyCoin,
            Prize_ManyCoin,
            Prize_ManyBone,
            Prize_Coin,
            Prize_Coin,
            Prize_Coin,
            Prize_Coin,
            Prize_Coin,
            Prize_Bone,
            Prize_Bone,
            Prize_Bone,
        ];
        arr_shuffle(in_prizes);

        const open_slots = [];
        for (let i = 0; i < this.prizes.length; i++) {
            open_slots.push(i);
        }
        arr_shuffle(open_slots);

        for (let i = 0; i < this.prizes.length; i++) {
            this.prizes[i].prize_type = Prize_None;
            this.prizes[i].setTextureRect(CGRectZero);
        }

        while (in_prizes.length > 0 && open_slots.length > 0) {
            const slot = open_slots.pop();
            const tar_type = in_prizes.pop();
            const tar = this.prizes[slot];
            tar.prize_type = tar_type;
            const texkey = this.texkey_for_prize_type(tar_type);
            tar.setTextureRect(
                texkey ? FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, texkey) : CGRectZero
            );
        }

        for (let i = 0; i < this.prizes.length; i++) {
            DataStore.set_key_int(KEY_PRIZEWHEEL(i), this.prizes[i].prize_type);
        }
    }

    texkey_for_prize_type(tar) {
        if (tar === Prize_ManyCoin) return 'menu_prize_manycoin';
        if (tar === Prize_ManyBone) return 'menu_prize_manybone';
        if (tar === Prize_Coin) return 'menu_prize_fewcoin';
        if (tar === Prize_Bone) return 'menu_prize_fewbone';
        if (tar === Prize_Mystery) return 'menu_prize_mystery';
        return '';
    }

    refresh_page() {
        const time_ok = this.mode === PrizesPaneMode_REST;
        const bones_ok = UserInventory.get_current_bones() >= SPIN_COST;

        if (!time_ok) {
            this.spinbutton.lock_time_string('Wait!');
        } else if (!bones_ok) {
            this.spinbutton.lock_bones(SPIN_COST);
        } else {
            this.spinbutton.unlock_cost(SPIN_COST);
        }

        this.cur_coins_disp.set_label(`${UserInventory.get_current_coins()}`);
        this.cur_bones_disp.set_label(`${Math.trunc(this.disp_bones)}`);

        this.disp_bones = drp(this.disp_bones, UserInventory.get_current_bones(), 7);
        if (Math.abs(this.disp_bones - UserInventory.get_current_bones()) < 2) {
            this.disp_bones = UserInventory.get_current_bones();
        }
    }

    give_prize(t, start) {
        if (t === Prize_None) {
            AudioManager.mute_music_for(20);
            AudioManager.playsfx(SFX_FANFARE_LOSE);
            AudioManager.playsfx(SFX_FAIL);
            return;
        }

        AudioManager.mute_music_for(20);
        AudioManager.playsfx(SFX_FANFARE_WIN);
        AudioManager.playsfx(SFX_CHECKPOINT);

        const texkey = this.texkey_for_prize_type(t);
        if (texkey) {
            this.add_particle(
                PrizeFlyoutParticle.cons_start(start, ccp(0, 0)).set_texture(
                    Resource.get_tex(TEX_UI_INGAMEUI_SS),
                    FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, texkey)
                )
            );
        }

        if (t === Prize_ManyCoin) {
            UserInventory.add_coins(3);
        } else if (t === Prize_ManyBone) {
            this.add_particle(
                ShopBuyFlyoffTextParticle.cons_pt(
                    CGPointAdd(
                        this.cur_bones_disp.position,
                        ccp(25 / CC_CONTENT_SCALE_FACTOR(), 60 / CC_CONTENT_SCALE_FACTOR())
                    ),
                    '+1500',
                    ccc3(30, 200, 30)
                )
            );
            UserInventory.add_bones(1500);
        } else if (t === Prize_Coin) {
            UserInventory.add_coins(1);
        } else if (t === Prize_Bone) {
            this.add_particle(
                ShopBuyFlyoffTextParticle.cons_pt(
                    CGPointAdd(
                        this.cur_bones_disp.position,
                        ccp(25 / CC_CONTENT_SCALE_FACTOR(), 60 / CC_CONTENT_SCALE_FACTOR())
                    ),
                    '+500',
                    ccc3(30, 200, 30)
                )
            );
            UserInventory.add_bones(500);
        } else if (t === Prize_Mystery) {
            if (!UserInventory.get_character_unlocked(TEX_DOG_RUN_2)) {
                UserInventory.unlock_character(TEX_DOG_RUN_2);
                MenuCommon.popup(DailyLoginPopup.character_unlock_popup(TEX_DOG_RUN_2));
            } else if (!UserInventory.get_character_unlocked(TEX_DOG_RUN_5) && float_random(0, 5) < 1) {
                UserInventory.unlock_character(TEX_DOG_RUN_5);
                MenuCommon.popup(DailyLoginPopup.character_unlock_popup(TEX_DOG_RUN_5));
            } else {
                const val = ExtrasManager.random_unowned_extra();
                if (val != null) {
                    ExtrasManager.set_own_extra_for_key(val);
                    MenuCommon.popup(ExtrasUnlockPopup.cons_unlocking(val));
                } else {
                    const p = DailyLoginPopup.cons();
                    p.addChild(
                        Common.cons_label_pos(
                            Common.pct_of_obj(p, 0.5, 0.875),
                            ccc3(20, 20, 20),
                            35,
                            'Mystery Prize Get!'
                        )
                    );
                    p.addChild(
                        Common.cons_label_pos(
                            Common.pct_of_obj(p, 0.5, 0.75),
                            ccc3(20, 20, 20),
                            15,
                            'You got 5 coins!'
                        )
                    );
                    p.addChild(
                        Common.cons_label_pos(
                            Common.pct_of_obj(p, 0.5, 0.675),
                            ccc3(20, 20, 20),
                            12,
                            "(Looks like you've got all the prizes...for now!)"
                        )
                    );
                    p.addChild(
                        CCSprite.spriteWithTexture(
                            Resource.get_tex(TEX_ITEM_SS),
                            FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'star_coin')
                        ).pos(Common.pct_of_obj(p, 0.425, 0.5))
                    );
                    p.addChild(
                        Common.cons_label_pos(
                            Common.pct_of_obj(p, 0.5325, 0.5),
                            ccc3(200, 30, 30),
                            12,
                            'x'
                        )
                    );
                    p.addChild(
                        Common.cons_label_pos(
                            Common.pct_of_obj(p, 0.575, 0.5),
                            ccc3(200, 30, 30),
                            25,
                            '5'
                        ).anchor_pt(ccp(0, 0.5))
                    );
                    UserInventory.add_coins(5);
                    MenuCommon.popup(p);
                }
            }
        }
    }

    spin() {
        if (this.mode !== PrizesPaneMode_REST) return;
        if (UserInventory.get_current_bones() < SPIN_COST) return;
        TrackingUtil.track_evt(TrackingEvt_SpinWheel);

        const boneRect = FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'goldenbone');
        for (let i = 0; i < 2 * Math.PI - 0.1; i += Math.PI / 4) {
            const vel = ccp(Math.sin(i), Math.cos(i));
            const scale = float_random(5, 7);
            const p = ShopBuyBoneFlyoutParticle.cons_pt(
                this.spinbutton.position,
                ccp(vel.x * scale, vel.y * scale)
            );
            p.setTextureRect(boneRect);
            this.add_particle(p);
        }
        this.add_particle(
            ShopBuyFlyoffTextParticle.cons_pt(
                CGPointAdd(this.cur_bones_disp.position, ccp(25, 60)),
                `-${SPIN_COST}`
            )
        );
        AudioManager.playsfx(SFX_CHECKPOINT);

        UserInventory.add_bones(-SPIN_COST);
        this.mode = PrizesPaneMode_SPINNING;
        this.wheel_pointer_vr = float_random(35, 45);
    }

    update() {
        if (!this.visible || (this.parent && !this.parent.visible)) return;

        const toremove = [];
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            p.update(this);
            if (p.should_remove()) {
                this.particle_holder.removeChild(p, true);
                toremove.push(p);
            }
        }
        if (toremove.length > 0) {
            this.particles = this.particles.filter((p) => !toremove.includes(p));
        }

        const lightOffRect = FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'menu_wheel_light_off');
        const lightOnRect = FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'menu_wheel_light_on');
        for (let i = 0; i < this.lights.length; i++) {
            this.lights[i].setTextureRect(lightOffRect);
        }
        for (let i = 0; i < this.touches.length; i++) {
            if (typeof this.touches[i].update === 'function') this.touches[i].update();
        }
        this.refresh_page();

        const rotRad = Common.deg_to_rad(this.wheel_pointer.rotation + 90);
        const v = VecLib.cons_x(Math.cos(rotRad), Math.sin(rotRad), 0);
        let rad = Common.deg_to_rad(VecLib.get_rotation(v, 0)) % (Math.PI * 2);
        if (rad < 0) rad = Math.PI * 2 - Math.abs(rad);
        let i_tar = Math.floor(rad / (Math.PI / 6));
        if (i_tar < 0 || i_tar >= this.lights.length) {
            i_tar = 0;
        }
        this.lights[i_tar].setTextureRect(lightOnRect);

        this.reset_in_disp.set_label(
            MenuCommon.secs_to_prettystr(DailyLoginPrizeManager.get_time_until_new_day())
        );

        if (this.mode === PrizesPaneMode_SPINNING) {
            this.wheel_pointer.setRotation(
                this.wheel_pointer.rotation + this.wheel_pointer_vr * Common.get_dt_Scale()
            );
            if (this.wheel_pointer_vr > 0.1 && this.wheel_pointer_vr * 0.95 < 0.1) {
                this.wheel_pointer_vr = 0;

                const tar_obj = this.prizes[i_tar];
                this.give_prize(
                    tar_obj.prize_type,
                    CGPointAdd(tar_obj.convertToWorldSpace(CGPointZero), ccp(-50, -50))
                );
                DataStore.set_key_int(KEY_PRIZEWHEEL(i_tar), Prize_None);
                this.mode = PrizesPaneMode_REST;
            }
            this.wheel_pointer_vr *= 0.975;

            if (i_tar !== this.last_light) {
                AudioManager.playsfx(SFX_BONE);
            }
            this.last_light = i_tar;
        } else if (this.mode === PrizesPaneMode_REST) {
            this.conditional_refresh_prizes();
        }
    }

    add_particle(p) {
        this.particle_holder.addChild(p);
        this.particles.push(p);
    }

    setVisible(visible) {
        if (visible) this.refresh_page();
        super.setVisible(visible);
    }

    touch_begin(pt) {
        if (!this.visible) return;
        for (let i = 0; i < this.touches.length; i++) {
            if (this.touches[i].visible) this.touches[i].touch_begin(pt);
        }
    }

    touch_move(pt) {
        if (!this.visible) return;
        for (let i = 0; i < this.touches.length; i++) {
            if (this.touches[i].visible) this.touches[i].touch_move(pt);
        }
    }

    touch_end(pt) {
        if (!this.visible) return;
        for (let i = 0; i < this.touches.length; i++) {
            if (this.touches[i].visible) this.touches[i].touch_end(pt);
        }
    }

    set_pane_open(t) {
        this.setVisible(t);
    }
}
