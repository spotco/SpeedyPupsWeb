import {
  CCSprite,
  CSF_CCSprite,
  CC_CONTENT_SCALE_FACTOR,
  ccp,
} from '../../cocos/index.js';
import { Common, CGPointDist } from '../../util/Common.js';
import { VecLib } from '../../util/Vec3D.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';

export class UIEnemyAlert extends CCSprite {
  static cons() {
    return UIEnemyAlert.node();
  }

  constructor() {
    super();
    this.enemy_alert_ui_ct = 0;

    const tex = Resource.get_tex(TEX_UI_INGAMEUI_SS);
    this.mainbody = CSF_CCSprite.spriteWithTexture(
      tex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'enemy_approach_ui')
    );

    this.arrow = CCSprite.spriteWithTexture(
      tex,
      FileCache.get_cgrect_from_plist(TEX_UI_INGAMEUI_SS, 'enemy_approach_ui_arrow')
    );

    this.addChild(this.mainbody);
    this.mainbody.addChild(this.arrow);
    this.set_dir(VecLib.cons_x(1, 0, 0));
  }

  set_flash(v) {
    this.arrow.setVisible(Boolean(v));
  }

  set_dir(dir) {
    this.arrow.setRotation(VecLib.get_rotation(dir, 45));
    const scaled = VecLib.scale(dir, 40 / CC_CONTENT_SCALE_FACTOR());
    const centre = Common.pct_of_obj(this.mainbody, 0.5, 0.5);
    this.arrow.setPosition(ccp(centre.x + scaled.x, centre.y + scaled.y));
  }

  set_ct(ct) {
    this.enemy_alert_ui_ct = ct;
  }

  update(g) {
    if (this.enemy_alert_ui_ct > 0) {
      let min_rocket_dist = Infinity;
      let alert_delta = VecLib.cons_x(1, 0, 0);
      let found = false;

      if (g && g.player && g.game_objects) {
        const objs = g.game_objects;
        const ppos = g.player.position;
        for (let i = 0; i < objs.length; i++) {
          const o = objs[i];
          if (
            o &&
            typeof o.is_active === 'function' &&
            (o.constructor?.name === 'LauncherRocket' || o._isLauncherRocket) &&
            o.position.x > ppos.x - 200
          ) {
            if (!o.is_active()) continue;
            const dist = CGPointDist(o.position, ppos);
            if (dist < min_rocket_dist) {
              min_rocket_dist = dist;
              alert_delta = VecLib.normalized_x(
                o.position.x - ppos.x,
                o.position.y - ppos.y,
                0
              );
              found = true;
            }
          }
        }
      }

      this.set_dir(alert_delta);
      const offset = VecLib.scale(alert_delta, Common.SCREEN().width * 0.25);
      const alert_pos = Common.screen_pctwid(0.6, 0.5);
      this.setPosition(ccp(alert_pos.x + offset.x, alert_pos.y + offset.y));

      this.enemy_alert_ui_ct -= Common.get_dt_Scale();
      this.set_flash(Math.trunc(this.enemy_alert_ui_ct / 14) % 2 !== 0);
      this.setVisible(found);
    } else {
      this.setVisible(false);
    }
  }
}
