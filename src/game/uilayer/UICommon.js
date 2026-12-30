import {
  CCNode,
  CCSprite,
  CSF_CCSprite,
  CCLabelTTF,
  CCMenuItemLabel,
  CCMenuItemSprite,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
  CGRectMake,
} from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';

export class ClippingNode extends CCNode {
  constructor() {
    super();
    this._clippingRegion = CGRectMake(0, 0, Common.SCREEN().width, Common.SCREEN().height);
  }

  static node() {
    return new ClippingNode();
  }

  setClippingRegion(rect) {
    if (!rect) return;
    const x = rect.origin ? rect.origin.x : (rect.x || 0);
    const y = rect.origin ? rect.origin.y : (rect.y || 0);
    const w = rect.size ? rect.size.width : (rect.width || 0);
    const h = rect.size ? rect.size.height : (rect.height || 0);
    this._clippingRegion = CGRectMake(x, y, w, h);
  }

  getClippingRegion() {
    return this._clippingRegion;
  }

  visit(renderer, parentMatrix) {
    if (!this.visible) return;
    const r = this._clippingRegion;
    renderer.pushScissor(r.origin.x, r.origin.y, r.size.width, r.size.height);
    super.visit(renderer, parentMatrix);
    renderer.popScissor();
  }
}

export class UICommon {
  static parse_gameengine_time(t) {
    const ms = Math.trunc(t * 20);
    const mins = Math.trunc(ms / 60000) || 0;
    const tens = (Math.trunc(ms / 10000) % 6) || 0;
    const ones = (Math.trunc(ms / 1000) % 10) || 0;
    return `${mins}:${tens}${ones}`;
  }

  static player_approx_position(game_engine_layer) {
    const state = game_engine_layer.get_layer_camera();
    const scr = Common.SCREEN();
    const rtv_x = state.x + scr.width / 2;
    const rtv_y = state.y + scr.height / 2;
    return ccp(rtv_x, rtv_y);
  }

  static game_to_screen_pos(pos, g) {
    return g.convertToWorldSpace(pos);
  }

  static set_zoom_pos_align(_normal, zoomed, scale) {
    zoomed.setScale(scale);
    const cs = zoomed.contentSize;
    zoomed.setPosition(
      ccp(
        (-cs.width * zoomed.scale + cs.width) / 2,
        (-cs.height * zoomed.scale + cs.height) / 2
      )
    );
  }

  static cons_label_pos(pos, color, fontsize) {
    const l = CCLabelTTF.labelWithString('', 'Carton Six', fontsize);
    l.setColor(color);
    l.setPosition(pos);
    l.setString('*');
    return l;
  }

  static label_cons_menuitem(l, leftalign) {
    const m = CCMenuItemLabel.itemWithLabel(l);
    if (leftalign) {
      m.setAnchorPoint(ccp(0, m.anchorPoint.y));
    }
    return m;
  }

  static cons_menuitem_tex(tex, pos) {
    const i = CCMenuItemSprite.itemFromNormalSprite(
      CCSprite.spriteWithTexture(tex),
      CCSprite.spriteWithTexture(tex)
    );
    i.setPosition(pos);
    return i;
  }

  static button(btn, txt, color, fntsz) {
    btn.addChild(
      Common.cons_label_pos(Common.pct_of_obj(btn, 0.5, -0.1), color, fntsz, txt).set_scale(
        1 / CC_CONTENT_SCALE_FACTOR()
      )
    );
  }

  static button_add_desctext(btn, txt, color, fntsz) {
    UICommon.button(btn, txt, color, fntsz);
  }
}

export class MenuCurtains extends CCSprite {
  static cons() {
    return MenuCurtains.node();
  }

  constructor() {
    super();
    this.left_curtain_tpos = ccp(0, 0);
    this.right_curtain_tpos = ccp(0, 0);
    this.bg_curtain_tpos = ccp(0, 0);

    const tex = Resource.get_tex(TEX_UI_INGAMEUI_SS);
    const curtainLeftRect = FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'curtain_left');
    const curtainBgRect = FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'curtain_bg');

    this.left_curtain = CSF_CCSprite.spriteWithTexture(tex, curtainLeftRect);
    this.left_curtain.setAnchorPoint(ccp(0.5, 0));

    this.right_curtain = CSF_CCSprite.spriteWithTexture(tex, curtainLeftRect);
    this.right_curtain.setAnchorPoint(ccp(0.5, 0));

    this.bg_curtain = CCSprite.spriteWithTexture(tex, curtainBgRect);
    this.right_curtain.csf_setScaleX(-1);
    this.bg_curtain.setAnchorPoint(ccp(0.5, 0));

    const scr = Common.SCREEN();
    const bgBbox = this.bg_curtain.boundingBox();
    this.bg_curtain.setScaleX(scr.width / (bgBbox.size.width || 1));
    this.bg_curtain.setScaleY(scr.height / (bgBbox.size.height || 1));

    this.addChild(this.bg_curtain);
    this.addChild(this.left_curtain);
    this.addChild(this.right_curtain);
    this.set_curtain_animstart_positions();
  }

  set_curtain_animstart_positions() {
    const scr = Common.SCREEN();
    const leftW = this.left_curtain.boundingBox().size.width;
    const rightW = this.right_curtain.boundingBox().size.width;
    const bgH = this.bg_curtain.boundingBox().size.height;

    this.left_curtain.setPosition(ccp(-leftW, scr.height / 2.0));
    this.right_curtain.setPosition(ccp(scr.width + leftW, scr.height / 2.0));
    this.bg_curtain.setPosition(ccp(scr.width / 2.0, scr.height));

    this.left_curtain_tpos = ccp(leftW / 2.0, scr.height / 2.0);
    this.right_curtain_tpos = ccp(scr.width - rightW / 2.0, scr.height / 2.0);
    this.bg_curtain_tpos = ccp(scr.width / 2.0, scr.height - bgH * 0.15);
  }

  update() {
    const scr = Common.SCREEN();
    const leftH = this.left_curtain.boundingBox().size.height;

    this.left_curtain.setPosition(
      ccp(
        this.left_curtain.position.x + (this.left_curtain_tpos.x - this.left_curtain.position.x) / 4.0,
        scr.height - leftH
      )
    );
    this.right_curtain.setPosition(
      ccp(
        this.right_curtain.position.x + (this.right_curtain_tpos.x - this.right_curtain.position.x) / 4.0,
        scr.height - leftH
      )
    );
    this.bg_curtain.setPosition(
      ccp(
        this.bg_curtain.position.x + (this.bg_curtain_tpos.x - this.bg_curtain.position.x) / 4.0,
        this.bg_curtain.position.y + (this.bg_curtain_tpos.y - this.bg_curtain.position.y) / 4.0
      )
    );
  }
}
