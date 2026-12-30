import { LabEntrance } from './LabEntrance.js';

// DEPRECATED SHOULD NOT BE USED
export class LabExit extends LabEntrance {
    static cons_pt(pt) {
        return LabExit.node().cons_pt(pt);
    }

    cons_pt(pt) {
        return super.cons_pt(pt);
    }

    entrance_event() {
        // Deprecated no-op
    }
}
