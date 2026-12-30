import { CSF_CCSprite, ccp } from '../../cocos/index.js';
import { Common, float_random } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { AudioManager, SFX_ROCKET } from '../../util/AudioManager.js';
import { Player } from '../player/Player.js';
import { RocketParticle } from '../particle/RocketParticle.js';

export class CapeGamePlayer extends CSF_CCSprite {
  static cons() {
    return CapeGamePlayer.node();
  }

  constructor() {
    super();
    this.vx = 0;
    this.vy = 0;
    this.cur_anim = null;
    this.rocket_sound_ct = 0;

    const ch = Player.get_character();
    this._anim_cape = Common.cons_anim(['cape_0', 'cape_1', 'cape_2', 'cape_3'], 0.1, ch);
    this._anim_stand = Common.cons_anim(['run_0', 'run_1', 'run_2', 'run_3'], 0.1, ch);
    this._anim_rocket = Common.cons_anim(['rocket_0', 'rocket_1', 'rocket_2'], 0.1, ch);
    this._anim_hit = Common.cons_anim(['hit_2'], 200, ch);

    this.do_cape_anim();
    this.csf_setScale(0.6);
  }

  update(g) {
    if (this.is_rocket()) {
      const p = RocketParticle.cons_x(this.position.x - 25, this.position.y + 5);
      p.set_vel(ccp(float_random(-8, -5), float_random(-1.5, 1.5)));
      p.set_scale(float_random(0.3, 0.8));
      g.add_particle(p);

      this.rocket_sound_ct -= Common.get_dt_Scale();
      if (this.rocket_sound_ct <= 0) {
        AudioManager.playsfx(SFX_ROCKET);
        this.rocket_sound_ct = 20;
      }
    }
  }

  set_rotation() {
    const vdir_vec = VecLib.cons_x(10, this.vy, 0);
    this.setRotation(VecLib.get_rotation(vdir_vec, 0) + 180);
  }

  do_cape_anim() {
    if (this.cur_anim !== this._anim_cape) {
      this.stopAllActions();
      this.runAction(this._anim_cape);
      this.cur_anim = this._anim_cape;
    }
  }

  do_stand() {
    if (this.cur_anim !== this._anim_stand) {
      this.stopAllActions();
      this.runAction(this._anim_stand);
      this.cur_anim = this._anim_stand;
    }
  }

  do_rocket() {
    if (this.cur_anim !== this._anim_rocket) {
      this.stopAllActions();
      this.runAction(this._anim_rocket);
      this.cur_anim = this._anim_rocket;
    }
  }

  do_hit() {
    if (this.cur_anim !== this._anim_hit) {
      this.stopAllActions();
      this.runAction(this._anim_hit);
      this.cur_anim = this._anim_hit;
    }
  }

  is_rocket() {
    return this.cur_anim === this._anim_rocket;
  }

  get_hitrect() {
    return Common.hitrect_cons_wh(this.position.x - 10, this.position.y - 10, 20, 20);
  }
}
