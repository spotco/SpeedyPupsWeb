import { CCSprite, ccp, CGPointZero } from '../../cocos/index.js';
import { Common, CGPointAdd, float_random } from '../../util/Common.js';
import { UserInventory } from '../../user/UserInventory.js';
import { GameItemCommon, Item_NOITEM } from '../../user/GameItemCommon.js';
import { Particle } from '../particle/Particle.js';
import { UIIngameAnimation } from './UIIngameAnimation.js';

const MAX_CT = 23.0;

class ItemUseFlyoutParticle extends Particle {
  constructor() {
    super();
    this.ct = 0;
    this.vel = ccp(0, 0);
    this.vr = 0;
    this.init_scale = 1;
    this._item = Item_NOITEM;
  }

  static cons_pt(pt, vel, item = null) {
    return ItemUseFlyoutParticle.node().cons_pt(pt, vel, item);
  }

  set_body() {
    const itemToShow = this._item !== null && this._item !== Item_NOITEM
      ? this._item
      : UserInventory.get_current_gameitem();
    const sub = CCSprite.node();
    const tr = GameItemCommon.texrect_from(itemToShow);
    sub.setTexture(tr.tex);
    sub.setTextureRect(tr.rect);
    sub.setScale(0.6);
    this.addChild(sub);
  }

  cons_pt(pt, tvel, item = null) {
    this._item = item !== null ? item : UserInventory.get_current_gameitem();
    this.set_body();
    this.ct = MAX_CT;
    this.setPosition(pt);
    this.vel = ccp(tvel.x, tvel.y);
    this.setRotation(float_random(0, 360));
    this.vr = float_random(25, 35) * Common.sig(float_random(-100, 100));
    this.init_scale = float_random(0.3, 0.9);
    this.setScale(this.init_scale);
    return this;
  }

  update(_g) {
    this.ct--;
    const pct = 1 - this.ct / MAX_CT;
    this.setPosition(CGPointAdd(this.position, this.vel));
    this.setRotation(this.rotation + this.vr);
    this.setScale(this.init_scale + pct * 1.2);
    this.setOpacity(220 - pct * 220);
  }

  should_remove() {
    return this.ct <= 0;
  }
}

export class ItemUseUIAnimation extends UIIngameAnimation {
  constructor() {
    super();
    this.particles = [];
    this.ct = 1;
  }

  static cons_around(pt, item = null) {
    const n = ItemUseUIAnimation.node();
    n.cons_particles(item);
    n.pos(pt);
    return n;
  }

  cons_particles(item = null) {
    this.particles = [];
    for (let i = 0; i < 2 * Math.PI - 0.1; i += Math.PI / 5) {
      const vel = ccp(Math.sin(i), Math.cos(i));
      const scale = float_random(2, 4);
      this.add_particle(
        ItemUseFlyoutParticle.cons_pt(CGPointZero, ccp(vel.x * scale, vel.y * scale), item)
      );
    }
    this.ct = 1;
    return this;
  }

  update() {
    const toremove = [];
    for (let idx = 0; idx < this.particles.length; idx++) {
      const p = this.particles[idx];
      p.update(this);
      if (p.should_remove()) {
        this.removeChild(p, true);
        toremove.push(p);
      }
    }
    if (toremove.length > 0) {
      for (let idx = 0; idx < toremove.length; idx++) {
        const i = this.particles.indexOf(toremove[idx]);
        if (i !== -1) this.particles.splice(i, 1);
      }
    }
    if (this.particles.length === 0) {
      this.ct = 0;
    }
  }

  add_particle(p) {
    this.addChild(p);
    this.particles.push(p);
  }
}
