import { CSF_CCSprite } from '../../cocos/index.js';
import { RENDER_GAMEOBJ_ORD } from '../island/Island.js';

export class Particle extends CSF_CCSprite {
    constructor() {
        super();
        this.vx = 0;
        this.vy = 0;
    }

    update(_g) {}

    should_remove() {
        return true;
    }

    get_render_ord() {
        return RENDER_GAMEOBJ_ORD;
    }

    setOpacity(opacity) {
        super.setOpacity(opacity);
        for (let i = 0; i < this.children.length; i++) {
            const child = this.children[i];
            if (child && typeof child.setOpacity === 'function') {
                child.setOpacity(opacity);
            }
        }
    }

    repool() {}
}
