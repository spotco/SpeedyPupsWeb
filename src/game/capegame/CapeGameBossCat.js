import { ccp } from '../../cocos/index.js';
import { Common, CGPointDist, float_random } from '../../util/Common.js';
import { Resource, TEX_ENEMY_ROBOTBOSS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import {
  AudioManager,
  SFX_BOSS_ENTER,
  SFX_EXPLOSION,
  SFX_ROCKBREAK,
  SFX_HIT,
  SFX_CAT_LAUGH,
  SFX_CAT_HIT,
  SFX_POWERUP,
  SFX_BOP,
} from '../../util/AudioManager.js';
import { VolleyCatBossBody } from '../gameobject/VolleyRobotBossComponents.js';
import { ExplosionParticle } from '../particle/ExplosionParticle.js';
import { RocketParticle } from '../particle/RocketParticle.js';
import { CapeGameObject } from './CapeGameObject.js';
import { CapeGameBossBomb, CapeGameBossPowerupRocket } from './CapeGameBossBomb.js';

export const CapeGameBossCatMode_INITIAL_IN = 0;
export const CapeGameBossCatMode_TAUNT = 1;
export const CapeGameBossCatMode_PATTERN_1 = 2;
export const CapeGameBossCatMode_PATTERN_2 = 3;
export const CapeGameBossCatMode_PATTERN_3 = 4;
export const CapeGameBossCatMode_HURT_SPIN = 5;
export const CapeGameBossCatMode_END_OUT = 6;
export const CapeGameBossCatMode_TO_REMOVE = 7;

const DEFAULT_X_PCT = 0.8;

function LERP_TO(pos1, pos2, div) {
  return ccp(pos1.x + (pos2.x - pos1.x) / div, pos1.y + (pos2.y - pos1.y) / div);
}

function DEFAULT_POS() {
  return Common.screen_pctwid(DEFAULT_X_PCT, 0.5);
}

export class CapeGameBossRobotHead extends CapeGameObject {
  static cons() {
    return CapeGameBossRobotHead.node();
  }

  constructor() {
    super();
    this.particle_ct = 0;
    this.flyoff = false;
    this.destroy = false;
    this.out_vel = ccp(0, 0);

    this.setTexture(Resource.get_tex(TEX_ENEMY_ROBOTBOSS));
    this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ENEMY_ROBOTBOSS, 'head'));
    this.csf_setScaleX(-0.45);
    this.csf_setScaleY(0.45);
    super.setPosition(Common.screen_pctwid(1.3, float_random(0.1, 0.9)));
    AudioManager.playsfx(SFX_BOSS_ENTER);
  }

  update(g) {
    const dtScale = Common.get_dt_Scale();

    if (this.destroy) {
      if (this.particle_ct > 0) {
        this.particle_ct--;
        this.setOpacity(190);
        this.setRotation(this.rotation + 20 * dtScale);
        if (this.particle_ct % 10 === 0) {
          g.add_particle(
            ExplosionParticle.cons_x(
              this.position.x + float_random(-40, 40),
              this.position.y + float_random(-40, 40)
            )
          );
          AudioManager.playsfx(SFX_EXPLOSION);
        }
      } else {
        g.remove_gameobject(this);
        const exp = ExplosionParticle.cons_x(this.position.x, this.position.y);
        exp.set_scale(1.3);
        g.add_particle(exp);
        AudioManager.playsfx(SFX_EXPLOSION);
      }
      return;
    }

    if (this.flyoff) {
      this.setOpacity(180);
      this.setRotation(this.rotation + 20 * dtScale);
      super.setPosition(ccp(this.position.x + this.out_vel.x * dtScale, this.position.y + this.out_vel.y * dtScale));

      if (this.position.x > Common.SCREEN().width * 1.4) {
        this.flyoff = false;
        super.setPosition(Common.screen_pctwid(1.3, float_random(0.1, 0.9)));
      }
      return;
    } else {
      this.setOpacity(255);
      this.setRotation(0);
    }

    if (Common.hitrect_touch(this.get_hit_rect(), g.player.get_hitrect())) {
      if (g.player.is_rocket()) {
        AudioManager.playsfx(SFX_ROCKBREAK);
        this.out_vel = ccp(float_random(3, 5), g.player.vy * 0.4);
        this.flyoff = true;
        g.shake_for(10, 4);
        g.freeze_frame(6);
      } else {
        AudioManager.playsfx(SFX_HIT);
        g.do_get_hit();
        g.shake_for(15, 6);
        g.freeze_frame(6);
      }
    }

    super.setPosition(ccp(this.position.x - 4.5 * dtScale, this.position.y));
    this.particle_ct++;
    if (this.particle_ct % 2 === 0) {
      const rp = RocketParticle.cons_x(this.position.x + 65 * 0.45, this.position.y - 20 + float_random(-10, 10));
      rp.set_scale(float_random(0.6, 0.8));
      if (typeof rp.set_ctmax === 'function') rp.set_ctmax(25);
      g.add_particle(rp);
    }

    if (this.position.x <= -Common.SCREEN().width * 0.4) {
      super.setPosition(Common.screen_pctwid(1.3, float_random(0.1, 0.9)));
      AudioManager.playsfx(SFX_BOSS_ENTER);
    }
  }

  do_destroy() {
    this.destroy = true;
    this.particle_ct = 50;
  }

  get_hit_rect() {
    return Common.hitrect_cons_wh(this.position.x - 30, this.position.y - 30, 60, 60);
  }

  setPosition(_pos, _y) {}
}

let _boss1HealthGetter = null;

export class CapeGameBossCat extends CapeGameObject {
  static set_boss_1_health_getter(fn) {
    _boss1HealthGetter = fn;
  }

  static cons() {
    return CapeGameBossCat.node();
  }

  constructor() {
    super();
    this.delay_ct = 0;
    this.mode = CapeGameBossCatMode_INITIAL_IN;
    this.next_mode = CapeGameBossCatMode_PATTERN_1;
    this.added_head = false;
    this.cat_screen_pos = ccp(DEFAULT_X_PCT, 0.5);
    this.pos_theta = 0;
    this.bomb_count = 0;

    this.setScale(1);
    this.cat_body = VolleyCatBossBody.cons();
    this.cat_body.setPosition(Common.screen_pctwid(0.4, 1.5));
    this.cat_body.csf_setScaleX(-0.5);
    this.cat_body.csf_setScaleY(0.5);
    this.addChild(this.cat_body);
  }

  _isBoss1Health() {
    if (typeof _boss1HealthGetter === 'function') return Boolean(_boss1HealthGetter());
    if (typeof globalThis !== 'undefined' && globalThis.__BOSS_1_HEALTH__) return true;
    return false;
  }

  update(g) {
    const dtScale = Common.get_dt_Scale();
    this.cat_body.update();

    const defaultPos = DEFAULT_POS();

    if (this.mode === CapeGameBossCatMode_INITIAL_IN) {
      this.cat_body.setPosition(LERP_TO(this.cat_body.position, defaultPos, 20.0));
      if (CGPointDist(this.cat_body.position, defaultPos) < 10) {
        this.mode = CapeGameBossCatMode_TAUNT;
        this.delay_ct = 60;
        this.cat_body.laugh_anim();
        AudioManager.playsfx(SFX_CAT_LAUGH);

        if (this._isBoss1Health()) {
          this.next_mode = CapeGameBossCatMode_PATTERN_3;
        } else {
          this.next_mode = CapeGameBossCatMode_PATTERN_1;
        }
      }
    } else if (this.mode === CapeGameBossCatMode_TAUNT) {
      this.delay_ct -= dtScale;
      if (this.delay_ct <= 0) {
        this.mode = this.next_mode;
        this.cat_body.stand_anim();
        this.cat_screen_pos = ccp(DEFAULT_X_PCT, 0.5);
        this.delay_ct = 0;
        this.pos_theta = 0;
      }
    } else if (this.mode === CapeGameBossCatMode_PATTERN_1) {
      this.update_pattern_g(g, 0.02, 7, CapeGameBossCatMode_PATTERN_2, 30, false);
    } else if (this.mode === CapeGameBossCatMode_HURT_SPIN) {
      this.cat_body.hurt_anim();
      this.cat_body.setRotation(this.cat_body.rotation + 20 * dtScale);
      this.delay_ct -= dtScale;
      this.cat_body.setPosition(LERP_TO(this.cat_body.position, defaultPos, 20.0));

      if (this.delay_ct <= 0) {
        this.cat_body.setRotation(0);
        this.mode = CapeGameBossCatMode_TAUNT;
        this.delay_ct = 60;
        this.cat_body.laugh_anim();
        AudioManager.playsfx(SFX_CAT_LAUGH);
      }
    } else if (this.mode === CapeGameBossCatMode_PATTERN_2) {
      this.update_pattern_g(g, 0.03, 15, CapeGameBossCatMode_PATTERN_3, 10, false);
      if (!this.added_head) {
        g.add_gameobject(CapeGameBossRobotHead.cons());
        this.added_head = true;
      }
    } else if (this.mode === CapeGameBossCatMode_PATTERN_3) {
      this.update_pattern_g(g, 0.04, 25, CapeGameBossCatMode_END_OUT, 0, true);
    } else if (this.mode === CapeGameBossCatMode_END_OUT) {
      if (this.added_head) {
        const objs = g.get_gameobjs();
        for (let i = 0; i < objs.length; i++) {
          const o = objs[i];
          if (o instanceof CapeGameBossRobotHead) {
            o.do_destroy();
          }
        }
        this.added_head = false;
      }
      this.delay_ct -= 1;

      if (this.delay_ct > 0) {
        this.cat_body.damage_anim();
        let rot = this.cat_body.rotation + 23 * dtScale;
        rot = (Math.trunc(rot) % 360) + (rot - Math.floor(rot));
        this.cat_body.setRotation(rot);
        if (Math.trunc(this.delay_ct) % 10 === 0) {
          const exp = ExplosionParticle.cons_x(
            this.cat_body.position.x + float_random(-20, 20),
            this.cat_body.position.y + float_random(-30, 30)
          );
          exp.set_scale(0.7);
          g.add_particle(exp);
          AudioManager.playsfx(SFX_EXPLOSION);
          g.shake_for(15, 4);
        }
      } else if (Math.abs(this.cat_body.rotation) > 10) {
        this.cat_body.setRotation(this.cat_body.rotation * 0.95);
        this.cat_body.hurt_anim();
        if (Math.trunc(this.delay_ct) % 20 === 0) {
          const exp = ExplosionParticle.cons_x(
            this.cat_body.position.x + float_random(-20, 20),
            this.cat_body.position.y + float_random(-30, 30)
          );
          exp.set_scale(0.7);
          g.add_particle(exp);
          AudioManager.playsfx(SFX_EXPLOSION);
          g.shake_for(15, 4);
        }
      } else if (this.cat_body.position.y > -Common.SCREEN().height * 0.3) {
        this.cat_body.setPosition(ccp(this.cat_body.position.x, this.cat_body.position.y - 3 * dtScale));
        this.cat_body.setRotation(this.cat_body.rotation * 0.95);
        this.cat_body.hurt_anim();
        if (Math.trunc(this.delay_ct) % 30 === 0) {
          const exp = ExplosionParticle.cons_x(
            this.cat_body.position.x + float_random(-20, 20),
            this.cat_body.position.y + float_random(-30, 30)
          );
          exp.set_scale(0.7);
          g.add_particle(exp);
          AudioManager.playsfx(SFX_EXPLOSION);
          g.shake_for(15, 4);
        }
      } else {
        const mainGame = g.get_main_game();
        if (mainGame && mainGame.score) {
          mainGame.score.increment_score(1000);
        }
        g.boss_end();
        this.mode = CapeGameBossCatMode_TO_REMOVE;
      }
    }
  }

  update_pattern_g(g, dtheta, bombmod, next, bombdelay, end) {
    const dtScale = Common.get_dt_Scale();
    this.cat_screen_pos.y = Math.sin(this.pos_theta) * 0.35 + 0.5;
    this.pos_theta += dtheta * dtScale;
    this.cat_body.setPosition(Common.screen_pctwid(this.cat_screen_pos.x, this.cat_screen_pos.y));

    if (g.player.is_rocket() && Common.hitrect_touch(this.get_hit_rect(), g.player.get_hitrect())) {
      g.add_particle(ExplosionParticle.cons_x(this.cat_body.position.x, this.cat_body.position.y));
      AudioManager.playsfx(SFX_EXPLOSION);
      AudioManager.playsfx(SFX_CAT_HIT);

      g.shake_for(15, 6);
      g.freeze_frame(6);

      this.delay_ct = 130;
      this.pos_theta = 0;
      this.bomb_count = 0;
      if (end) {
        this.mode = CapeGameBossCatMode_END_OUT;
      } else {
        this.mode = CapeGameBossCatMode_HURT_SPIN;
        this.next_mode = next;
      }
    } else if (this.delay_ct <= 0) {
      if (!this.cat_body.get_throw_in_progress()) {
        this.cat_body.throw_anim_force(true);
      } else if (this.cat_body.get_throw_finished()) {
        this.bomb_count++;
        if (this.bomb_count % bombmod === 0) {
          AudioManager.playsfx(SFX_POWERUP);
          g.add_gameobject(CapeGameBossPowerupRocket.cons_pos(this.cat_body.position));
        } else {
          AudioManager.playsfx(SFX_BOP);
          g.add_gameobject(CapeGameBossBomb.cons_pos(this.cat_body.position));
        }
        this.delay_ct = bombdelay;
        this.cat_body.stand_anim();
      }
    } else {
      this.delay_ct -= dtScale;
    }
  }

  get_hit_rect() {
    return Common.hitrect_cons_wh(this.cat_body.position.x - 40, this.cat_body.position.y - 45, 80, 95);
  }

  setPosition(_pos, _y) {}
}
