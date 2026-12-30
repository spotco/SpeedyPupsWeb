import {
  CCLayerColor,
  CCSprite,
  CSF_CCSprite,
  CCMenu,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  ccc3,
  ccc4,
  CGPointZero,
  CGRectMake,
  CGRectContainsPoint,
  clampf,
} from '../../../cocos/index.js';
import { Common, CGPointAdd } from '../../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../../util/Resource.js';
import { FileCache } from '../../../util/FileCache.js';
import { AudioManager, SFX_WHIMPER } from '../../../util/AudioManager.js';
import {
  GEStat_POINTS,
  GEStat_TIME,
  GEStat_BONES_COLLECTED,
  GEStat_DEATHS,
  GEStat_DISTANCE,
  GEStat_SECTIONS,
  GEStat_JUMPED,
  GEStat_DASHED,
  GEStat_DROWNED,
  GEStat_SPIKES,
  GEStat_FALLING,
  GEStat_ROBOT,
} from '../../../user/GameEngineStats.js';
import { MenuCommon } from '../../../menu/MenuCommon.js';
import { UICommon, MenuCurtains, ClippingNode } from '../UICommon.js';

export class GameOverUI extends CCSprite {
  static cons() {
    return GameOverUI.node();
  }

  constructor() {
    super();

    this.disp_pane_scroll_move_ct = 0;
    this.is_info_disp_pane_scroll = false;
    this.last_info_disp_pane_scroll_pt = ccp(0, 0);
    this.clippedholder_y_min = 0;
    this.clippedholder_y_max = 0;
    this.vy = 0;

    const scr = Common.SCREEN();
    const csf = CC_CONTENT_SCALE_FACTOR();
    const uiTex = Resource.get_tex(TEX_UI_INGAMEUI_SS);

    const gameover_ui = CCLayerColor.layerWithColorWidthHeight(
      ccc4(50, 50, 50, 220),
      scr.width,
      scr.height
    );
    gameover_ui.setAnchorPoint(ccp(0, 0));
    gameover_ui.setPosition(ccp(0, 0));

    const curtains = MenuCurtains.cons();
    curtains.left_curtain.setAnchorPoint(ccp(0.5, 0.5));
    curtains.right_curtain.setAnchorPoint(ccp(0.5, 0.5));
    curtains.left_curtain.setPosition(
      ccp(curtains.left_curtain.boundingBox().size.width / 2.0, scr.height / 2.0)
    );
    curtains.right_curtain.setPosition(
      ccp(scr.width - curtains.right_curtain.boundingBox().size.width / 2.0, scr.height / 2.0)
    );
    curtains.bg_curtain.setPosition(ccp(scr.width / 2.0, 0));
    gameover_ui.addChild(curtains);

    gameover_ui.addChild(
      CSF_CCSprite.spriteWithTexture(
        uiTex,
        FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'gameover')
      ).pos(Common.screen_pctwid(0.5, 0.8))
    );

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
      Common.screen_pctwid(0.7, 0.135)
    );

    const m = CCMenu.menuWithItems(backbutton, retrybutton);
    m.setPosition(CGPointZero);
    gameover_ui.addChild(m);

    UICommon.button(backbutton, 'to menu', ccc3(255, 255, 255), 13);
    UICommon.button(retrybutton, 'retry', ccc3(255, 255, 255), 13);

    this.addChild(gameover_ui);

    this.info_disp_pane = CSF_CCSprite.spriteWithTexture(
      uiTex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'gameover_info_disp_pane')
    ).pos(Common.screen_pctwid(0.5, 0.43));
    this.info_disp_pane.addChild(
      Common.cons_label_pos(
        Common.pct_of_obj(this.info_disp_pane, 0.5, 0.9),
        ccc3(0, 0, 0),
        19,
        'stats'
      ).set_scale(1 / csf)
    );

    const clipper = ClippingNode.node();
    const paneBbox = this.info_disp_pane.boundingBox();
    const tarpt = Common.screen_pctwid(0.5, 0.43);
    tarpt.x -= paneBbox.size.width / 2;
    tarpt.y -= paneBbox.size.height / 2;
    tarpt.x += 10;
    tarpt.y += 10;
    const tarsize = ccp(paneBbox.size.width - 20, paneBbox.size.height * 0.69);
    clipper.setClippingRegion(CGRectMake(tarpt.x, tarpt.y, tarsize.x, tarsize.y));

    const descaler = MenuCommon.cons_descaler_for(clipper, CGPointZero);
    this.info_disp_pane.addChild(descaler);
    gameover_ui.addChild(this.info_disp_pane);

    const topleft = ccp(12, tarsize.y + 10);
    this.clippedholder = CCSprite.node();
    clipper.addChild(this.clippedholder);

    this.stat_labels = new Map([
      [GEStat_POINTS, this.cons_label_name('points', 0, this.clippedholder, topleft, tarsize)],
      [GEStat_TIME, this.cons_label_name('time', 1, this.clippedholder, topleft, tarsize)],
      [GEStat_BONES_COLLECTED, this.cons_label_name('bones collected', 2, this.clippedholder, topleft, tarsize)],
      [GEStat_DEATHS, this.cons_label_name('deaths', 3, this.clippedholder, topleft, tarsize)],
      [GEStat_DISTANCE, this.cons_label_name('distance traveled', 4, this.clippedholder, topleft, tarsize)],
      [GEStat_SECTIONS, this.cons_label_name('sections passed', 5, this.clippedholder, topleft, tarsize)],
      [GEStat_JUMPED, this.cons_label_name('times jumped', 6, this.clippedholder, topleft, tarsize)],
      [GEStat_DASHED, this.cons_label_name('times dashed', 7, this.clippedholder, topleft, tarsize)],
      [GEStat_DROWNED, this.cons_label_name('deaths by drowning', 8, this.clippedholder, topleft, tarsize)],
      [GEStat_SPIKES, this.cons_label_name('deaths by spikes', 9, this.clippedholder, topleft, tarsize)],
      [GEStat_FALLING, this.cons_label_name('deaths by falling', 10, this.clippedholder, topleft, tarsize)],
      [GEStat_ROBOT, this.cons_label_name('deaths by robot', 11, this.clippedholder, topleft, tarsize)],
    ]);

    this.is_info_disp_pane_scroll = false;
    this.clippedholder_y_min = 0;

    const arrowRect = FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'scroll_arrow');
    this.can_scroll_down = CCSprite.spriteWithTexture(uiTex, arrowRect);
    this.can_scroll_down.setScaleX(0.3);
    this.can_scroll_down.setScaleY(-1);

    this.can_scroll_up = CCSprite.spriteWithTexture(uiTex, arrowRect);
    this.can_scroll_up.setScaleX(0.3);

    this.can_scroll_down.setPosition(Common.pct_of_obj(this.info_disp_pane, 0.95, 0.07));
    this.can_scroll_up.setPosition(Common.pct_of_obj(this.info_disp_pane, 0.95, 0.745));
    this.info_disp_pane.addChild(this.can_scroll_down);
    this.info_disp_pane.addChild(this.can_scroll_up);

    this.schedule(this.update);
  }

  cons_label_name(name, posmlt, parent, topleft, size) {
    const namelabel = Common.cons_label_pos(CGPointZero, ccc3(0, 0, 0), 16, name);
    namelabel.setAnchorPoint(ccp(0, 1));
    const lineH = namelabel.boundingBox().size.height || 20;
    namelabel.setPosition(ccp(topleft.x, topleft.y - posmlt * lineH));
    parent.addChild(namelabel);
    this.clippedholder_y_max = Math.max(
      this.clippedholder_y_max,
      namelabel.position.y + lineH + 20,
      (posmlt + 1) * lineH - size.y + 10
    );

    const valuelabel = Common.cons_label_pos(CGPointZero, ccc3(210, 30, 30), 16, '0');
    valuelabel.setPosition(ccp(topleft.x + size.x - 10, namelabel.position.y));
    valuelabel.setAnchorPoint(ccp(1, 1));
    parent.addChild(valuelabel);

    return valuelabel;
  }

  set_stats(g) {
    if (!g || typeof g.get_stats !== 'function') return;
    const stats = g.get_stats();
    if (!stats) return;
    const allStats = stats.get_all_stats();
    for (let i = 0; i < allStats.length; i++) {
      const key = allStats[i];
      const label = this.stat_labels.get(key);
      if (label != null) {
        label.setString(stats.get_disp_str_for_stat(key, g));
      }
    }
    this.clippedholder.setPosition(ccp(0, this.clippedholder_y_min));
    this.vy = 0;
  }

  touch_begin(pt) {
    if (!this.visible) return;
    const bbox = this.info_disp_pane.boundingBox();
    if (CGRectContainsPoint(bbox, pt)) {
      this.is_info_disp_pane_scroll = true;
      this.last_info_disp_pane_scroll_pt = ccp(pt.x, pt.y);
      this.disp_pane_scroll_move_ct = 0;
    } else {
      this.is_info_disp_pane_scroll = false;
    }
  }

  touch_move(pt) {
    if (!this.visible) return;
    if (!this.is_info_disp_pane_scroll) return;
    const ydelta = pt.y - this.last_info_disp_pane_scroll_pt.y;
    this.last_info_disp_pane_scroll_pt = ccp(pt.x, pt.y);

    const sign = Common.sig(ydelta);
    let av = (10.0 * Math.min(Math.abs(ydelta), 30)) / 30.0;
    av /= Math.max(1, 8.0 - this.disp_pane_scroll_move_ct);
    this.vy += sign * av;
    this.disp_pane_scroll_move_ct++;
  }

  touch_end(_pt) {
    if (!this.visible) return;
    this.is_info_disp_pane_scroll = false;
  }

  update() {
    const neupos = CGPointAdd(ccp(0, this.vy), this.clippedholder.position);
    neupos.y = clampf(neupos.y, this.clippedholder_y_min, this.clippedholder_y_max);
    this.clippedholder.setPosition(neupos);
    this.vy *= 0.8;
    this.can_scroll_up.setVisible(neupos.y !== this.clippedholder_y_min);
    this.can_scroll_down.setVisible(neupos.y !== this.clippedholder_y_max);
  }

  retry() {
    if (this.parent && typeof this.parent.retry === 'function') {
      this.parent.retry();
    }
  }

  exit_to_menu() {
    if (this.parent && typeof this.parent.exit_to_menu === 'function') {
      this.parent.exit_to_menu();
    }
  }

  setVisible(visible) {
    super.setVisible(visible);
    if (visible) {
      AudioManager.playsfx(SFX_WHIMPER);
    }
  }
}
