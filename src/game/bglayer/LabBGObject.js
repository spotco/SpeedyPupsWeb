import { CGPointZero, CGRectMake } from '../../cocos/index.js';
import { Common } from '../../util/Common.js';
import { Resource, TEX_LAB_BG } from '../../util/Resource.js';
import { BackgroundObject } from './BackgroundObject.js';

const GL_LINEAR = 0x2601;
const GL_REPEAT = 0x2901;

export class LabBGObject extends BackgroundObject {
    static cons() {
        const bg = LabBGObject.spriteWithTexture(Resource.get_tex(TEX_LAB_BG));
        bg.scrollspd_x = 0.07;
        bg.scrollspd_y = 0.0;
        bg.setAnchorPoint(CGPointZero);
        bg.setPosition(CGPointZero);
        if (bg.texture && typeof bg.texture.setTexParameters === 'function') {
            bg.texture.setTexParameters({
                minFilter: GL_LINEAR,
                magFilter: GL_LINEAR,
                wrapS: GL_REPEAT,
                wrapT: GL_REPEAT
            });
        }
        return bg;
    }

    update_posx(posx, _posy) {
        const tex = this.texture;
        let xpos = 0;
        if (tex && tex.pixelsWide > 0) {
            const scaled = posx * this.scrollspd_x;
            const truncated = Math.trunc(scaled);
            xpos = (truncated % tex.pixelsWide) + (scaled - truncated);
        }

        this.setTextureRect(CGRectMake(xpos, 0, Common.SCREEN().width, Common.SCREEN().height));
    }
}
