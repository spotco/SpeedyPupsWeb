import { ccp } from '../../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../../util/Common.js';
import { Resource, TEX_ENEMY_BOMB, TEX_ITEM_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_EXPLOSION, SFX_ROCKBREAK, SFX_POWERUP } from '../../util/AudioManager.js';
import { BombSparkParticle } from '../gameobject/EnemyBomb.js';
import { ExplosionParticle } from '../particle/ExplosionParticle.js';
import { CapeGameObject } from './CapeGameObject.js';

const TIPSCALE = 30;

export class CapeGameBossBomb extends CapeGameObject {
  static cons_pos(pos) {
    return CapeGameBossBomb.spriteWithTexture(Resource.get_tex(TEX_ENEMY_BOMB)).cons_pos(pos);
  }

  constructor() {
    super();
    this.out_ct = 0;
    this.out_vel = ccp(0, 0);
  }

  cons_pos(pos) {
    super.setPosition(pos);
    this.setAnchorPoint(ccp(15 / 31.0, 16 / 45.0));
    this.out_ct = 0;
    return this;
  }

  update(g) {
    const dtScale = Common.get_dt_Scale();
    if (this.out_ct > 0) {
      this.out_ct -= dtScale;
      super.setPosition(CGPointAdd(this.position, ccp(this.out_vel.x * dtScale, this.out_vel.y * dtScale)));
      this.setOpacity(190);
      this.setRotation(this.rotation + 10 * dtScale);

      if (this.out_ct <= 0) {
        g.add_particle(ExplosionParticle.cons_x(this.position.x, this.position.y));
        g.remove_gameobject(this);
        AudioManager.playsfx(SFX_EXPLOSION);
      }
    } else if (Common.hitrect_touch(this.get_hit_rect(), g.player.get_hitrect())) {
      if (g.player.is_rocket()) {
        AudioManager.playsfx(SFX_ROCKBREAK);
        this.out_ct = 25;
        this.out_vel = ccp(float_random(3, 5), g.player.vy * 0.4);
        g.shake_for(10, 4);
        g.freeze_frame(6);
      } else {
        g.add_particle(ExplosionParticle.cons_x(this.position.x, this.position.y));
        g.remove_gameobject(this);
        AudioManager.playsfx(SFX_EXPLOSION);
        g.do_get_hit();
        g.shake_for(15, 6);
        g.freeze_frame(6);
      }
    } else if (this.position.x < -100) {
      g.remove_gameobject(this);
    } else {
      this.setRotation(this.rotation + 6 * dtScale);
      super.setPosition(CGPointAdd(this.position, ccp(-3.5 * dtScale, 0)));
      const spark = BombSparkParticle.cons_pt(this.get_tip(), ccp(float_random(-5, 5), float_random(-5, 5)));
      spark.set_scale(0.4);
      g.add_particle(spark);
    }
  }

  get_hit_rect() {
    return Common.hitrect_cons_wh(this.position.x - 20, this.position.y - 20, 40, 40);
  }

  get_tip() {
    const arad = -Common.deg_to_rad(this.rotation) + 45;
    return ccp(this.position.x + Math.cos(arad) * TIPSCALE * 0.65, this.position.y + Math.sin(arad) * TIPSCALE);
  }

  setPosition(_pos, _y) {}
}

export class CapeGameBossPowerupRocket extends CapeGameObject {
  static cons_pos(pos) {
    return CapeGameBossPowerupRocket.spriteWithTexture(
      Resource.get_tex(TEX_ITEM_SS),
      FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'pickup_rocket')
    ).cons_pos(pos);
  }

  constructor() {
    super();
    this.rotation_theta = 0;
  }

  cons_pos(pos) {
    super.setPosition(pos);
    return this;
  }

  update(g) {
    const dtScale = Common.get_dt_Scale();
    this.rotation_theta += 0.01 * dtScale;
    this.setRotation(Math.sin(this.rotation_theta) * 15);
    super.setPosition(CGPointAdd(this.position, ccp(-3.5 * dtScale, 0)));

    if (Common.hitrect_touch(this.get_hit_rect(), g.player.get_hitrect())) {
      g.remove_gameobject(this);
      AudioManager.playsfx(SFX_POWERUP);
      g.do_powerup_rocket();
    }
  }

  get_hit_rect() {
    return Common.hitrect_cons_wh(this.position.x - 30, this.position.y - 30, 60, 60);
  }

  setPosition(_pos, _y) {}
}
