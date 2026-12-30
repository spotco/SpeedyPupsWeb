import {
  CCLayerColor,
  CCSprite,
  CSF_CCSprite,
  CCLabelTTF,
  CCMenu,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  ccc3,
  ccc4,
  CGPointZero,
  CGSizeMake,
  UITextAlignmentLeft,
} from '../../../cocos/index.js';
import { Common, float_random, int_random } from '../../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../../util/Resource.js';
import { FileCache } from '../../../util/FileCache.js';
import {
  AudioManager,
  SFX_FANFARE_WIN,
  SFX_FANFARE_LOSE,
  SFX_WHIMPER,
} from '../../../util/AudioManager.js';
import { GameModeCallback, GameMode_CHALLENGE } from '../../../util/GameModeCallback.js';
import { UserInventory } from '../../../user/UserInventory.js';
import { ChallengeRecord } from '../../challenge/Challenge.js';
import { Player } from '../../player/Player.js';
import { FireworksParticleA } from '../../particle/FireworksParticleA.js';
import { MenuCommon } from '../../../menu/MenuCommon.js';
import { UICommon, MenuCurtains } from '../UICommon.js';

export class ChallengeEndUI extends CCSprite {
  static cons() {
    return ChallengeEndUI.node();
  }

  constructor() {
    super();

    this.curchallenge = 0;
    this.sto_passed = false;
    this.has_scheduler = false;
    this.particles = [];
    this.particles_tba = [];
    this._delayfwct = 0;

    const scr = Common.SCREEN();
    const csf = CC_CONTENT_SCALE_FACTOR();
    const uiTex = Resource.get_tex(TEX_UI_INGAMEUI_SS);

    const complete_ui = CCLayerColor.layerWithColorWidthHeight(
      ccc4(50, 50, 50, 220),
      scr.width,
      scr.height
    );
    complete_ui.setAnchorPoint(ccp(0, 0));
    complete_ui.setPosition(ccp(0, 0));

    this.curtains = MenuCurtains.cons();
    complete_ui.addChild(this.curtains);

    this.wlicon = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'challengecomplete')
    ).pos(Common.screen_pctwid(0.5, 0.8));
    complete_ui.addChild(this.wlicon);

    const infopane = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'challengeinfo')
    ).pos(Common.screen_pctwid(0.5, 0.4));

    let l = Common.cons_label_pos(ccp(220 / csf, 82 / csf), ccc3(0, 0, 0), 15, 'Collected').set_scale(
      1 / csf
    );
    l.setAnchorPoint(ccp(1, 0.5));
    infopane.addChild(l);

    this.bone_disp = Common.cons_label_pos(ccp(245 / csf, 85 / csf), ccc3(220, 10, 10), 15, '0').set_scale(
      1 / csf
    );
    this.bone_disp.setAnchorPoint(ccp(0, 0.5));
    infopane.addChild(this.bone_disp);

    l = Common.cons_label_pos(ccp(220 / csf, 58 / csf), ccc3(0, 0, 0), 15, 'Time').set_scale(1 / csf);
    l.setAnchorPoint(ccp(1, 0.5));
    infopane.addChild(l);

    this.time_disp = Common.cons_label_pos(ccp(230 / csf, 60 / csf), ccc3(220, 10, 10), 15, '0:00').set_scale(
      1 / csf
    );
    this.time_disp.setAnchorPoint(ccp(0, 0.5));
    infopane.addChild(this.time_disp);

    l = Common.cons_label_pos(ccp(220 / csf, 37 / csf), ccc3(0, 0, 0), 15, 'Secrets').set_scale(1 / csf);
    l.setAnchorPoint(ccp(1, 0.5));
    infopane.addChild(l);

    this.secrets_disp = Common.cons_label_pos(ccp(230 / csf, 37 / csf), ccc3(220, 10, 10), 15, '0').set_scale(
      1 / csf
    );
    this.secrets_disp.setAnchorPoint(ccp(0, 0.5));
    infopane.addChild(this.secrets_disp);

    this.infodesc = CCLabelTTF.labelWithString(
      'Some challenge eh',
      CGSizeMake(155, 65),
      UITextAlignmentLeft,
      'Carton Six',
      13
    ).set_scale(1 / csf);
    this.infodesc.setColor(ccc3(40, 40, 40));
    this.infodesc.setAnchorPoint(ccp(0, 0.5));
    this.infodesc.setPosition(ccp(10 / csf, 67.5 / csf));
    infopane.addChild(this.infodesc);

    this.reward_disp = CCLabelTTF.labelWithString(
      '',
      CGSizeMake(140, 100),
      UITextAlignmentLeft,
      'Carton Six',
      25
    );
    this.reward_disp.setColor(ccc3(220, 220, 200));
    this.reward_disp.setAnchorPoint(ccp(0, 1));
    this.reward_disp.setPosition(Common.screen_pctwid(0.05, 0.95));
    complete_ui.addChild(this.reward_disp);

    const backbutton = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'homebutton',
      this,
      this.exit_to_menu,
      Common.screen_pctwid(0.3, 0.135)
    );
    const retrybutton = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'retrybutton',
      this,
      this.retry,
      Common.screen_pctwid(0.5, 0.135)
    );
    this.nextbutton = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'nextbutton',
      this,
      this.next,
      Common.screen_pctwid(0.7, 0.135)
    );

    UICommon.button(backbutton, 'to menu', ccc3(255, 255, 255), 13);
    UICommon.button(retrybutton, 'retry', ccc3(255, 255, 255), 13);
    UICommon.button(this.nextbutton, 'next', ccc3(255, 255, 255), 13);

    this.nextbutton.setVisible(false);
    const m = CCMenu.menuWithItems(backbutton, retrybutton, this.nextbutton);
    m.setPosition(CGPointZero);
    complete_ui.addChild(m, 1);

    complete_ui.addChild(infopane, 1);
    this.addChild(complete_ui);

    this.particleholder = CCSprite.node().pos(CGPointZero);
    complete_ui.addChild(this.particleholder);

    this.start_update();
  }

  setVisible(visible) {
    if (visible) {
      this.curtains.set_curtain_animstart_positions();
      AudioManager.bgm_stop();
      if (this.sto_passed) {
        Player.character_bark();
        AudioManager.playsfx_after_do(
          SFX_FANFARE_WIN,
          Common.cons_callback(AudioManager, AudioManager.play_jingle)
        );
      } else {
        AudioManager.playsfx(SFX_WHIMPER);
        AudioManager.playsfx_after_do(
          SFX_FANFARE_LOSE,
          Common.cons_callback(AudioManager, AudioManager.play_jingle)
        );
      }
    }
    super.setVisible(visible);
  }

  update_passed(p, ci, bones, time, secrets) {
    const passed = Boolean(p);
    this.wlicon.setTextureRect(
      FileCache.get_cgrect_from_plist(
        TEX_UI_INGAMEUI_SS,
        passed ? 'challengecomplete' : 'challengefailed'
      )
    );
    if (ci) {
      this.infodesc.setString(ci.to_string());
    }
    this.bone_disp.setString(bones);
    this.time_disp.setString(time);
    this.secrets_disp.setString(secrets);

    this.curchallenge = ci ? ChallengeRecord.get_number_for_challenge(ci) : 0;
    if (passed && ci && !ChallengeRecord.get_beaten_challenge(this.curchallenge)) {
      ChallengeRecord.set_beaten_challenge(this.curchallenge, true);
      UserInventory.add_coins(ci.reward);
      this.reward_disp.setString(`Earned ${ci.reward} coin${ci.reward === 1 ? '' : 's'}!`);
    } else {
      this.reward_disp.setString('');
    }

    if (
      ChallengeRecord.get_beaten_challenge(this.curchallenge) &&
      this.curchallenge + 1 < ChallengeRecord.get_num_challenges()
    ) {
      this.nextbutton.setVisible(true);
    } else {
      this.nextbutton.setVisible(false);
    }

    this.sto_passed = passed;
  }

  get_sto_passed() {
    return this.sto_passed;
  }

  start_update() {
    if (!this.has_scheduler) {
      this.schedule(this.update_particles);
      this.has_scheduler = true;
    }
  }

  end_update() {
    if (this.has_scheduler) {
      this.unschedule(this.update_particles);
      this.has_scheduler = false;
    }
  }

  next() {
    if (this.curchallenge + 1 < ChallengeRecord.get_num_challenges()) {
      this.end_update();
      if (this.parent && typeof this.parent.run_cb === 'function') {
        this.parent.run_cb(GameModeCallback.cons_mode(GameMode_CHALLENGE, this.curchallenge + 1));
      }
    }
  }

  retry() {
    this.end_update();
    if (this.parent && typeof this.parent.retry === 'function') {
      this.parent.retry();
    }
  }

  exit_to_menu() {
    this.end_update();
    if (this.parent && typeof this.parent.exit_to_menu === 'function') {
      this.parent.exit_to_menu();
    }
  }

  start_fireworks_effect() {
    this.add_firework_at_xpct(0.15);
    this.add_firework_at_xpct(0.85);
    this._delayfwct = 0;
  }

  add_firework_at_xpct(xpct) {
    this.add_particle(
      FireworksParticleA.cons_x(
        Common.SCREEN().width * xpct + float_random(-50, 50),
        0,
        0,
        float_random(9, 14),
        int_random(0, 8) + 17
      )
    );
  }

  add_particle(p) {
    this.particles_tba.push(p);
  }

  get_num_particles() {
    return this.particles.length;
  }

  push_added_particles() {
    for (let i = 0; i < this.particles_tba.length; i++) {
      const p = this.particles_tba[i];
      this.particles.push(p);
      this.particleholder.addChild(p, p.get_render_ord());
    }
    this.particles_tba.length = 0;
  }

  update_particles() {
    this._delayfwct++;
    this.curtains.update();

    if (!this.sto_passed) return;

    if (this._delayfwct === 10) {
      this.add_firework_at_xpct(0.15);
    } else if (this._delayfwct === 17) {
      this.add_firework_at_xpct(0.85);
    } else if (this._delayfwct === 23) {
      this.add_firework_at_xpct(0.15);
    } else if (this._delayfwct === 29) {
      this.add_firework_at_xpct(0.85);
    }

    this.push_added_particles();

    const toremove = [];
    for (let idx = 0; idx < this.particles.length; idx++) {
      const p = this.particles[idx];
      p.update(this);
      if (p.should_remove()) {
        this.particleholder.removeChild(p, true);
        toremove.push(p);
        p.repool();
      }
    }
    if (toremove.length > 0) {
      for (let idx = 0; idx < toremove.length; idx++) {
        const i = this.particles.indexOf(toremove[idx]);
        if (i !== -1) this.particles.splice(i, 1);
      }
    }
  }

  cleanup() {
    this.end_update();
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      this.particleholder.removeChild(p, true);
      p.repool();
    }
    this.particles.length = 0;
    this.particles_tba.length = 0;
    super.cleanup();
  }
}
