export const GEStat_POINTS = 0;
export const GEStat_TIME = 1;
export const GEStat_BONES_COLLECTED = 2;
export const GEStat_DEATHS = 3;
export const GEStat_DISTANCE = 4;
export const GEStat_SECTIONS = 5;
export const GEStat_JUMPED = 6;
export const GEStat_DASHED = 7;
export const GEStat_DROWNED = 8;
export const GEStat_SPIKES = 9;
export const GEStat_FALLING = 10;
export const GEStat_ROBOT = 11;

export const GEStat = {
    POINTS: GEStat_POINTS,
    TIME: GEStat_TIME,
    BONES_COLLECTED: GEStat_BONES_COLLECTED,
    DEATHS: GEStat_DEATHS,
    DISTANCE: GEStat_DISTANCE,
    SECTIONS: GEStat_SECTIONS,
    JUMPED: GEStat_JUMPED,
    DASHED: GEStat_DASHED,
    DROWNED: GEStat_DROWNED,
    SPIKES: GEStat_SPIKES,
    FALLING: GEStat_FALLING,
    ROBOT: GEStat_ROBOT
};

const ALL_STATS = [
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
    GEStat_ROBOT
];

function _formatGameEngineTime(t) {
    const ms = t * 20;
    const mins = Math.floor(ms / 60000);
    const tens = Math.floor(ms / 10000) % 6;
    const ones = Math.floor(ms / 1000) % 10;
    return `${mins}:${tens}${ones}`;
}

export class GameEngineStats {
    constructor() {
        this.stats = new Map();
    }

    static cons() {
        return new GameEngineStats();
    }

    increment(type) {
        const cur = this.stats.get(type) || 0;
        this.stats.set(type, cur + 1);
    }

    get_stat(type) {
        return this.stats.get(type) || 0;
    }

    get_disp_str_for_stat(type, g) {
        if (type === GEStat_TIME) {
            const t = g && typeof g.get_time === 'function' ? g.get_time() : 0;
            return _formatGameEngineTime(t);
        } else if (type === GEStat_POINTS) {
            const sc = g && g.score && typeof g.score.get_score === 'function' ? g.score.get_score() : 0;
            return String(sc);
        } else if (type === GEStat_BONES_COLLECTED) {
            const bones = g && typeof g.get_num_bones === 'function' ? g.get_num_bones() : 0;
            return String(bones);
        } else if (type === GEStat_DISTANCE) {
            const px = g && g.player && g.player.position ? g.player.position.x : 0;
            return `${(px / 100).toFixed(1)}m`;
        }

        const val = this.stats.get(type);
        return val != null ? String(val) : '0';
    }

    copy_stats(copy) {
        this.stats.clear();
        if (!copy || !copy.stats) return;
        for (const [k, v] of copy.stats.entries()) {
            this.stats.set(k, v);
        }
    }

    dict() {
        return this.stats;
    }

    get_all_stats() {
        return ALL_STATS.slice();
    }
}
