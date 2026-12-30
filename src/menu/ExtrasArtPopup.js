import {
    CC_CONTENT_SCALE_FACTOR,
    CCLayerColor,
    CCSprite,
    CCMenu,
    CCMenuItemSprite,
    ccp,
    ccc4,
    CGPointZero,
    CGRectMake,
} from '../cocos/index.js';
import { Common } from '../util/Common.js';
import { Resource, TEX_BLANK } from '../util/Resource.js';
import { BasePopup } from './BasePopup.js';

export {
    EXTRAS_ART_GOOBER,
    EXTRAS_ART_MOEMOERUSH,
    EXTRAS_ART_PENGMAKU,
    EXTRAS_ART_WINDOWCLEANER,
    EXTRAS_ART_OLDLOGO,
    EXTRAS_ART_GANG,
    EXTRAS_ART_WORLD4_EARLY,
    EXTRAS_ART_OLDDOG,
    EXTRAS_ART_WORLD1_PROGRESS,
    EXTRAS_ART_LABASSETS,
    EXTRAS_ART_LOGOHEAD,
    EXTRAS_ART_LABENTRANCE,
    EXTRAS_ART_INTRO_FRAME1,
    EXTRAS_ART_DOGS_FINAL,
    EXTRAS_ART_LAB_FINAL,
    EXTRAS_ART_WORLD3_EARLY,
    EXTRAS_ART_SUN,
    EXTRAS_ART_WORLD5_EARLY,
    EXTRAS_ART_GOSTRICH,
    EXTRAS_ART_MENU4,
    EXTRAS_ART_MENU3,
    EXTRAS_ART_MENU2,
    EXTRAS_ART_MENU1,
    EXTRAS_ART_TUTORIAL2,
    EXTRAS_ART_TUTORIAL1,
    EXTRAS_ART_WORLD2_EARLY,
    EXTRAS_ART_WORLD1_EARLY,
    EXTRAS_ART_DOG_FINAL,
    EXTRAS_ART_ROBOTS,
    EXTRAS_ART_BOSS,
    EXTRAS_ART_ITEMS,
    EXTRAS_ART_LAB,
    EXTRAS_ART_BIRTHDAY,
} from '../user/ExtrasManager.js';

export class ExtrasArtPopup extends BasePopup {
    constructor() {
        super();
        this.tex = null;
        this.img = null;
    }

    static cons_key(key) {
        return ExtrasArtPopup.node().cons_key(key);
    }

    cons_key(key) {
        this.tex = Resource.get_tex(key);
        this.setPosition(CGPointZero);
        this.addChild(CCLayerColor.layerWithColor(ccc4(0, 0, 0, 255)));

        this.img = CCSprite.spriteWithTexture(this.tex);
        this.img.setAnchorPoint(ccp(0.5, 0.5));
        this.img.setScale(CC_CONTENT_SCALE_FACTOR());
        this.img.setPosition(Common.screen_pctwid(0.5, 0.5));
        this.addChild(this.img);
        this.setScale(1);

        return this;
    }

    add_close_button(on_close) {
        const scr = Common.SCREEN();
        const p_a = CCSprite.spriteWithTexture(Resource.get_tex(TEX_BLANK));
        const p_b = CCSprite.spriteWithTexture(Resource.get_tex(TEX_BLANK));
        p_a.setTextureRect(CGRectMake(0, 0, scr.width, scr.height));
        p_b.setTextureRect(CGRectMake(0, 0, scr.width, scr.height));
        p_a.setOpacity(0);
        p_b.setOpacity(20);

        const closebutton = CCMenuItemSprite.itemFromNormalSprite(
            p_a,
            p_b,
            on_close ? on_close.target : null,
            on_close ? on_close.selector : null
        );
        closebutton.setAnchorPoint(ccp(1, 1));
        closebutton.setPosition(Common.screen_pctwid(1, 1));

        const invmh = CCMenu.menuWithItems(closebutton);
        invmh.setPosition(CGPointZero);
        this.addChild(invmh);
    }

    dealloc() {
        this.removeAllChildrenWithCleanup(true);
        if (this.img) {
            this.img.setTexture(Resource.get_tex(TEX_BLANK));
        }
        this.tex = null;
    }
}
