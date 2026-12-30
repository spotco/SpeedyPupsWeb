import { CCSprite, CSF_CCSprite, ccp, clampf } from '../../cocos/index.js';
import { Common, CGPointDist } from '../../util/Common.js';
import { Resource, TEX_UI_INGAMEUI_SS } from '../../util/Resource.js';
import { UICommon } from './UICommon.js';

export class UIWaterAlert extends CCSprite {
  static cons() {
    return UIWaterAlert.node();
  }

  constructor() {
    super();
    this.body = CSF_CCSprite.node();
    this.body.runAction(
      Common.cons_anim(['water_warning_0', 'water_warning_1'], 0.2, TEX_UI_INGAMEUI_SS)
    );
    this.body.setAnchorPoint(ccp(0.5, 0));
    this.body.setPosition(Common.screen_pctwid(0.5, 0.01));
    this.addChild(this.body);
    this.body.setVisible(false);
  }

  update(g) {
    if (!g || !g.player || !g.game_objects) {
      this.body.setVisible(false);
      return;
    }

    let closest_water = null;
    let dist = Infinity;
    const playerpt = g.player.position;
    const objs = g.game_objects;

    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (
        o &&
        typeof o.get_size === 'function' &&
        (o.constructor?.name === 'Water' || o._isWater)
      ) {
        const size = o.get_size();
        const xMin = o.position.x - 600;
        const xMax = o.position.x + size.x + 600;
        const yMin = o.position.y + size.y + 300;
        const yMax = o.position.y + size.y + 2500;

        if (
          playerpt.x > xMin &&
          playerpt.x < xMax &&
          playerpt.y > yMin &&
          playerpt.y < yMax
        ) {
          const curdist = CGPointDist(
            playerpt,
            ccp(o.position.x + size.x / 2, o.position.y + size.y)
          );
          if (curdist < dist) {
            closest_water = o;
            dist = curdist;
          }
        }
      }
    }

    if (closest_water == null) {
      this.body.setVisible(false);
      return;
    }

    const size = closest_water.get_size();
    const water_min = UICommon.game_to_screen_pos(closest_water.position, g);
    const water_max = UICommon.game_to_screen_pos(
      ccp(closest_water.position.x + size.x, closest_water.position.y),
      g
    );
    const set_position = ccp(
      clampf(Common.SCREEN().width * 0.5, water_min.x, water_max.x),
      this.body.position.y
    );
    this.body.setPosition(set_position);
    this.body.setVisible(true);
  }
}
