import {
  CCLayerColor,
  CCSprite,
  CSF_CCSprite,
  CCMenu,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  ccc3,
  ccc4,
} from '../../../cocos/index.js';
import { Common } from '../../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../../util/Resource.js';
import { FileCache } from '../../../util/FileCache.js';
import { AudioManager, SFX_MENU_DOWN } from '../../../util/AudioManager.js';
import { MenuCommon } from '../../../menu/MenuCommon.js';
import { UICommon, MenuCurtains } from '../UICommon.js';

export class PauseUI extends CCSprite {
  static cons() {
    return PauseUI.node();
  }

  constructor() {
    super();

    const scr = Common.SCREEN();
    const csf = CC_CONTENT_SCALE_FACTOR();
    const uiTex = Resource.get_tex(TEX_UI_INGAMEUI_SS);

    const pause_ui = CCLayerColor.layerWithColorWidthHeight(
      ccc4(50, 50, 50, 220),
      scr.width,
      scr.height
    );
    pause_ui.setAnchorPoint(ccp(0, 0));
    pause_ui.setPosition(ccp(0, 0));

    this.curtains = MenuCurtains.cons();
    pause_ui.addChild(this.curtains);

    this.ui_stuff = CCSprite.node();
    pause_ui.addChild(this.ui_stuff);

    this.ui_stuff.addChild(
      Common.cons_label_pos(Common.screen_pctwid(0.5, 0.8), ccc3(255, 255, 255), 45, 'paused')
    );

    const disp_root = CCSprite.node();
    disp_root.setPosition(Common.screen_pctwid(0.575, 0.65));
    disp_root.setScale(0.85);
    this.ui_stuff.addChild(disp_root);

    const bonesbg = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfobones')
    );
    disp_root.addChild(bonesbg);

    const livesbg = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfolives')
    );
    livesbg.setPosition(ccp(livesbg.position.x, livesbg.position.y - livesbg.boundingBox().size.height - 5));
    disp_root.addChild(livesbg);

    const timebg = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfoblank')
    );
    timebg.setPosition(ccp(livesbg.position.x, livesbg.position.y - livesbg.boundingBox().size.height - 5));
    disp_root.addChild(timebg);

    const pointsbg = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'pauseinfoblank')
    );
    pointsbg.setPosition(ccp(timebg.position.x, timebg.position.y - livesbg.boundingBox().size.height - 10));
    pointsbg.csf_setScale(1.25);
    disp_root.addChild(pointsbg);

    const bgs = [timebg, bonesbg, livesbg, pointsbg];
    for (let i = 0; i < bgs.length; i++) {
      bgs[i].setOpacity(200);
    }

    this.pause_time_disp = Common.cons_label_pos(
      Common.pct_of_obj(timebg, 0.5, 0.5),
      ccc3(255, 255, 255),
      20,
      'Time: 0:00'
    ).set_scale(1 / csf);
    timebg.addChild(this.pause_time_disp);

    this.pause_bones_disp = Common.cons_label_pos(
      Common.pct_of_obj(bonesbg, 0.5, 0.5),
      ccc3(255, 255, 255),
      30,
      '0'
    ).set_scale(1 / csf);
    bonesbg.addChild(this.pause_bones_disp);

    this.pause_lives_disp = Common.cons_label_pos(
      Common.pct_of_obj(livesbg, 0.5, 0.5),
      ccc3(255, 255, 255),
      30,
      '0'
    ).set_scale(1 / csf);
    livesbg.addChild(this.pause_lives_disp);

    this.pause_points_disp = Common.cons_label_pos(
      Common.pct_of_obj(pointsbg, 0.5, 0.5),
      ccc3(255, 255, 255),
      20,
      ''
    ).set_scale(1 / csf);
    pointsbg.addChild(this.pause_points_disp);

    this.new_high_score_disp = Common.cons_label_pos(
      Common.pct_of_obj(pointsbg, 1, 1),
      ccc3(255, 200, 20),
      10,
      'New Highscore!'
    )
      .anchor_pt(ccp(1, 1))
      .set_scale(1 / csf);
    pointsbg.addChild(this.new_high_score_disp);

    const retrybutton = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'retrybutton',
      this,
      this.retry,
      Common.screen_pctwid(0.35, 0.32)
    );
    const playbutton = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'playbutton',
      this,
      this.unpause,
      Common.screen_pctwid(0.94, 0.9)
    );
    const backbutton = MenuCommon.item_from(
      TEX_UI_INGAMEUI_SS,
      'prevbutton',
      this,
      this.exit_to_menu,
      Common.screen_pctwid(0.35, 0.6)
    );

    const pausebuttons = CCMenu.menuWithItems(retrybutton, playbutton, backbutton);
    pausebuttons.setPosition(ccp(0, 0));
    this.ui_stuff.addChild(pausebuttons);

    UICommon.button(playbutton, 'unpause', ccc3(255, 255, 255), 12);
    UICommon.button(retrybutton, 'retry', ccc3(255, 255, 255), 12);
    UICommon.button(backbutton, 'quit', ccc3(255, 255, 255), 12);

    this.addChild(pause_ui, 1);
    this.schedule(this.update, 1 / 30.0);

    this.exit_to_gameover_menu = false;
  }

  update() {
    if (!this.visible) return;

    this.curtains.update();

    if (this.exit_to_gameover_menu) {
      this.ui_stuff.setVisible(false);
      if (
        Common.fuzzyeq_a(this.curtains.bg_curtain.position.y, this.curtains.bg_curtain_tpos.y, 1)
      ) {
        this.exit_to_gameover_menu = false;
        if (this.parent && typeof this.parent.to_gameover_menu === 'function') {
          this.parent.to_gameover_menu();
        }
        AudioManager.play_jingle();
      }
    }
  }

  setVisible(visible) {
    if (this.curtains) {
      this.curtains.set_curtain_animstart_positions();
    }
    if (visible) {
      this.exit_to_gameover_menu = false;
      if (this.ui_stuff) this.ui_stuff.setVisible(true);
    }
    super.setVisible(visible);
  }

  update_labels_lives(lives, bones, time, score, highscore) {
    this.pause_lives_disp.setString(lives);
    this.pause_bones_disp.setString(bones);
    this.pause_time_disp.setString(time);
    this.pause_points_disp.setString(score);
    this.new_high_score_disp.setVisible(Boolean(highscore));
  }

  retry() {
    if (this.parent && typeof this.parent.retry === 'function') {
      this.parent.retry();
    }
    AudioManager.playsfx(SFX_MENU_DOWN);
  }

  unpause() {
    if (this.parent && typeof this.parent.unpause === 'function') {
      this.parent.unpause();
    }
    AudioManager.playsfx(SFX_MENU_DOWN);
  }

  exit_to_menu() {
    AudioManager.playsfx(SFX_MENU_DOWN);
    this.exit_to_gameover_menu = true;
    this.curtains.bg_curtain_tpos = ccp(Common.SCREEN().width / 2.0, 0);
  }
}
