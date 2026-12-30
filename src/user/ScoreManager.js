import { DataStore } from '../util/DataStore.js';
import { GEventDispatcher, GEvent, GEventType_COMBO_DISP_ANIM } from '../util/GEventDispatcher.js';

function _worldHighscoreKey(world) {
    return `world_${world}_highscore`;
}

export class ScoreManager {
    constructor() {
        this.score = 0;
        this.multiplier = 1;
    }

    static cons() {
        return new ScoreManager();
    }

    static get_world_highscore(world) {
        return DataStore.get_int_for_key(_worldHighscoreKey(world));
    }

    static set_world_highscore(world, score) {
        const world_highscore = ScoreManager.get_world_highscore(world);
        if (score > world_highscore) {
            DataStore.set_key_int(_worldHighscoreKey(world), Math.floor(score));
            return true;
        }
        return false;
    }

    static set_world(world, highscore) {
        return ScoreManager.set_world_highscore(world, highscore);
    }

    increment_score(amt) {
        this.score = Math.floor(this.score + amt * this.multiplier);
    }

    increment_multiplier(amt) {
        const scaled = amt * 3;
        if (Math.floor(this.multiplier) < Math.floor(this.multiplier + scaled) && this.multiplier < 5) {
            GEventDispatcher.push_event(
                GEvent.cons_type(GEventType_COMBO_DISP_ANIM).add_f1(this.multiplier + scaled, 0)
            );
        }
        this.multiplier = Math.min(5, this.multiplier + scaled);
    }

    reset_multiplier() {
        this.multiplier = 1;
    }

    reset_score() {
        this.score = 0;
    }

    get_score() {
        return this.score;
    }

    get_multiplier() {
        return this.multiplier;
    }

    decrement_score(amt) {
        this.score = Math.floor(this.score - amt / (this.multiplier || 1));
        if (this.score < 0) this.score = 0;
    }
}
