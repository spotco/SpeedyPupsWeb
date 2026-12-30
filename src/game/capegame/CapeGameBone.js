import { ccp } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_ITEM_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { AudioManager, SFX_1UP, SFX_POWERUP } from '../../util/AudioManager.js';
import { GEventDispatcher, GEvent, GEventType_GET_TREAT } from '../../util/GEventDispatcher.js';
import { DogBone } from '../gameobject/DogBone.js';
import { OneUpParticle } from '../particle/OneUpParticle.js';
import { CapeGameObject } from './CapeGameObject.js';

export class CapeGameBone extends CapeGameObject {
  static cons_pt(pt) {
    return CapeGameBone.node().cons_pt(pt);
  }

  constructor() {
    super();
    this.active = false;
    this.follow = false;
  }

  cons_pt(pt) {
    this.setTexture(Resource.get_tex(TEX_ITEM_SS));
    this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'goldenbone'));
    this.setPosition(pt);
    this.active = true;
    this.follow = false;
    return this;
  }

  update(g) {
    if (!this.active) return;

    const p = g.player;
    const dist = Common.distanceBetween(this.position, p.position);

    if (dist > 650 || !this.active) {
      this.setVisible(false);
    } else {
      this.setVisible(true);
    }

    if (!this.follow && dist < 85) {
      this.follow = true;
    } else if (this.follow) {
      let vel = VecLib.cons_x(p.position.x - this.position.x, p.position.y - this.position.y, 0);
      vel = VecLib.normalize(vel);
      vel = VecLib.scale(vel, Math.max(12, Math.sqrt(p.vx * p.vx + p.vy * p.vy) * 1.2));
      this.setPosition(ccp(this.position.x + vel.x, this.position.y + vel.y));
    }

    if (Common.hitrect_touch(p.get_hitrect(), this.get_hitrect())) {
      this.setVisible(false);
      this.on_hit(g);
      this.active = false;
    }
  }

  on_hit(g) {
    g.collect_bone(this.convertToWorldSpace(ccp(0, 0)));
    const mainGame = g.get_main_game();
    if (mainGame && mainGame.score) {
      mainGame.score.increment_multiplier(0.005);
      mainGame.score.increment_score(10);
    }
    DogBone.play_collect_sound(mainGame);
  }

  get_hitrect() {
    return Common.hitrect_cons_wh(this.position.x - 10, this.position.y - 10, 20, 20);
  }
}

export class CapeGameOneUpObject extends CapeGameBone {
  static cons_pt(pt) {
    return CapeGameOneUpObject.node().cons_pt(pt);
  }

  cons_pt(pt) {
    this.setTexture(Resource.get_tex(TEX_ITEM_SS));
    this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ITEM_SS, '1upobject'));
    this.csf_setScale(0.5);
    this.setPosition(pt);
    this.active = true;
    this.follow = false;
    return this;
  }

  on_hit(g) {
    const p = OneUpParticle.cons_pt(g.player.position);
    p.csf_setScale(0.5);
    g.add_particle(p);
    AudioManager.playsfx(SFX_1UP);
    const mainGame = g.get_main_game();
    if (mainGame && typeof mainGame.incr_lives === 'function') {
      mainGame.incr_lives();
    }
  }
}

export class CapeGameTreatObject extends CapeGameBone {
  static cons_pt(pt) {
    return CapeGameTreatObject.node().cons_pt(pt);
  }

  cons_pt(pt) {
    this.setTexture(Resource.get_tex(TEX_ITEM_SS));
    this.setTextureRect(FileCache.get_cgrect_from_plist(TEX_ITEM_SS, 'treat'));
    this.csf_setScale(0.7);
    this.setPosition(pt);
    this.active = true;
    this.follow = false;
    return this;
  }

  on_hit(g) {
    AudioManager.playsfx(SFX_POWERUP);
    GEventDispatcher.immediate_event(GEvent.cons_type(GEventType_GET_TREAT));
    g.get_ui().do_treat_collect_anim(g.player.position);
  }
}
