import { ccp, CGRectMake } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_CHECKERBOARD_TEXTURE } from '../../util/Resource.js';
import { AudioManager, SFX_CHEER } from '../../util/AudioManager.js';
import { CapeGameObject } from './CapeGameObject.js';

const GL_LINEAR = 0x2601;
const GL_REPEAT = 0x2901;

export class CapeGameEnd extends CapeGameObject {
  static cons_pt(pt) {
    return CapeGameEnd.node().cons_pt(pt);
  }

  constructor() {
    super();
    this.active = false;
  }

  cons_pt(pt) {
    this.setPosition(ccp(pt.x, 0));
    this.setAnchorPoint(ccp(0.5, 0));
    const tex = Resource.get_tex(TEX_CHECKERBOARD_TEXTURE);
    this.setTexture(tex);
    if (tex && typeof tex.setTexParameters === 'function') {
      tex.setTexParameters({
        minFilter: GL_LINEAR,
        magFilter: GL_LINEAR,
        wrapS: GL_REPEAT,
        wrapT: GL_REPEAT,
      });
    }
    this.setTextureRect(CGRectMake(0, 0, 32, Common.SCREEN().height));
    this.active = true;
    return this;
  }

  update(g) {
    if (!this.active) return;
    if (g.player.position.x > this.position.x) {
      this.active = false;
      AudioManager.playsfx(SFX_CHEER);
      const mainGame = g.get_main_game();
      if (mainGame && mainGame.score) {
        mainGame.score.increment_multiplier(0.1);
        mainGame.score.increment_score(100);
      }
      g.duration_end();
    }
  }
}
