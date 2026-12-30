import { TexRect } from '../../util/Common.js';
import { DataStore } from '../../util/DataStore.js';
import { Resource, TEX_NMENU_LEVELSELOBJ } from '../../util/Resource.js';
import { FileCache } from '../../util/FileCache.js';
import { WorldNum_1, WorldNum_2, WorldNum_3 } from '../../user/FreeRunStartAtManager.js';

export const ChallengeType_NONE = 0;
export const ChallengeType_COLLECT_BONES = 1;
export const ChallengeType_TIMED = 2;
export const ChallengeType_FIND_SECRET = 3;
export const ChallengeType_BOSSRUSH = 4;

export const ChallengeType = {
    NONE: ChallengeType_NONE,
    COLLECT_BONES: ChallengeType_COLLECT_BONES,
    TIMED: ChallengeType_TIMED,
    FIND_SECRET: ChallengeType_FIND_SECRET,
    BOSSRUSH: ChallengeType_BOSSRUSH,
};

export function parse_gameengine_time(t) {
    const ms = Math.trunc(t * 20);
    const mins = Math.floor(ms / 60000);
    const tens = Math.floor(ms / 10000) % 6;
    const ones = Math.floor(ms / 1000) % 10;
    return `${mins}:${tens}${ones}`;
}

export class ChallengeInfo {
    constructor(map_name = '', type = ChallengeType_NONE, ct = 0, reward = 0, world = WorldNum_1) {
        this.map_name = map_name;
        this.type = type;
        this.ct = ct;
        this.reward = reward;
        this.world = world;
    }

    static cons_name(map_name, type, ct, rw, w = WorldNum_1) {
        return new ChallengeInfo(map_name, type, ct, rw, w);
    }

    to_string() {
        if (this.type === ChallengeType_COLLECT_BONES) {
            return `Collect at least ${this.ct} bone(s) in one run.`;
        } else if (this.type === ChallengeType_TIMED) {
            return `Complete this level in ${parse_gameengine_time(this.ct)} or less.`;
        } else if (this.type === ChallengeType_FIND_SECRET) {
            return 'Find the treat.';
        } else if (this.type === ChallengeType_BOSSRUSH) {
            return 'Beat all the bosses!';
        } else {
            return 'ERROR';
        }
    }
}

const _CHALLENGES = [
    ChallengeInfo.cons_name('tutorial_breakrocks', ChallengeType_COLLECT_BONES, 18, 1),
    ChallengeInfo.cons_name('tutorial_spikes', ChallengeType_FIND_SECRET, 1, 1),
    ChallengeInfo.cons_name('tutorial_spikevine', ChallengeType_TIMED, 1000, 1),
    ChallengeInfo.cons_name('tutorial_swipeget', ChallengeType_COLLECT_BONES, 39, 1),
    ChallengeInfo.cons_name('capegame_easy_challenge', ChallengeType_FIND_SECRET, 1, 1),

    ChallengeInfo.cons_name('easy_world1', ChallengeType_FIND_SECRET, 1, 1),
    ChallengeInfo.cons_name('tutorial_swingvine', ChallengeType_COLLECT_BONES, 36, 1, WorldNum_2),
    ChallengeInfo.cons_name('classic_trickytreas', ChallengeType_COLLECT_BONES, 28, 2),
    ChallengeInfo.cons_name('easy_gottagofast', ChallengeType_COLLECT_BONES, 60, 1),
    ChallengeInfo.cons_name('filler_directdrop', ChallengeType_FIND_SECRET, 1, 1, WorldNum_2),

    ChallengeInfo.cons_name('classic_smgislands', ChallengeType_COLLECT_BONES, 52, 1, WorldNum_2),
    ChallengeInfo.cons_name('swingvine_bounswindodg', ChallengeType_TIMED, 1000, 2, WorldNum_2),
    ChallengeInfo.cons_name('classic_nubcave', ChallengeType_FIND_SECRET, 1, 1),
    ChallengeInfo.cons_name('swingvine_awesome', ChallengeType_COLLECT_BONES, 67, 3, WorldNum_2),
    ChallengeInfo.cons_name('swingvine_hillvine', ChallengeType_FIND_SECRET, 1, 1, WorldNum_2),

    ChallengeInfo.cons_name('classic_nubcave', ChallengeType_COLLECT_BONES, 90, 1),
    ChallengeInfo.cons_name('classic_manyoptredux', ChallengeType_TIMED, 1550, 3, WorldNum_3),
    ChallengeInfo.cons_name('filler_genome', ChallengeType_COLLECT_BONES, 57, 2),
    ChallengeInfo.cons_name('jumppad_crazyloop', ChallengeType_FIND_SECRET, 1, 1, WorldNum_1),
    ChallengeInfo.cons_name('swingvine_totalmix', ChallengeType_COLLECT_BONES, 54, 1, WorldNum_2),

    ChallengeInfo.cons_name('labintro_tutoriallauncher', ChallengeType_COLLECT_BONES, 80, 2),
    ChallengeInfo.cons_name('jumppad_spikeceil', ChallengeType_FIND_SECRET, 1, 1, WorldNum_1),
    ChallengeInfo.cons_name('lab_alladat_challenge', ChallengeType_TIMED, 2600, 2, WorldNum_3),
    ChallengeInfo.cons_name('capegame_test_challenge', ChallengeType_FIND_SECRET, 1, 1),
    ChallengeInfo.cons_name('lab_rocketarmy_challenge', ChallengeType_COLLECT_BONES, 87, 2, WorldNum_3),

    ChallengeInfo.cons_name('jumppad_jumpgap', ChallengeType_FIND_SECRET, 1, 1, WorldNum_2),
    ChallengeInfo.cons_name('hard_compilation', ChallengeType_TIMED, 1830, 2, WorldNum_3),
    ChallengeInfo.cons_name('capegame_creative_challenge', ChallengeType_FIND_SECRET, 1, 1),
    ChallengeInfo.cons_name('hard_sliptwist', ChallengeType_COLLECT_BONES, 70, 3, WorldNum_3),
    ChallengeInfo.cons_name('connector_challenge_bossrush', ChallengeType_BOSSRUSH, 1, 5, WorldNum_2),
];

export class ChallengeRecord {
    static get_for(type) {
        let tar = '';
        if (type === ChallengeType_COLLECT_BONES) {
            tar = 'challengeicon_bone';
        } else if (type === ChallengeType_FIND_SECRET) {
            tar = 'challengeicon_coin';
        } else if (type === ChallengeType_TIMED) {
            tar = 'challengeicon_time';
        } else if (type === ChallengeType_BOSSRUSH) {
            tar = 'challengeicon_bossrush';
        }
        return TexRect.cons_tex(
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            FileCache.get_cgrect_from_plist(TEX_NMENU_LEVELSELOBJ, tar)
        );
    }

    static get_preview_for(type) {
        let cle = '';
        if (type === ChallengeType_COLLECT_BONES) {
            cle = 'preview_collect_bones';
        } else if (type === ChallengeType_FIND_SECRET) {
            cle = 'preview_find_secrets';
        } else if (type === ChallengeType_TIMED) {
            cle = 'preview_timed';
        } else if (type === ChallengeType_BOSSRUSH) {
            cle = 'preview_bossrush';
        }
        return TexRect.cons_tex(
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            FileCache.get_cgrect_from_plist(TEX_NMENU_LEVELSELOBJ, cle)
        );
    }

    static get_small_preview_for(type) {
        let cle = '';
        if (type === ChallengeType_COLLECT_BONES) {
            cle = 'preview_collect_bones_small';
        } else if (type === ChallengeType_FIND_SECRET) {
            cle = 'preview_find_secrets_small';
        } else if (type === ChallengeType_TIMED) {
            cle = 'preview_timed_small';
        } else if (type === ChallengeType_BOSSRUSH) {
            cle = 'preview_bossrush_small';
        }
        return TexRect.cons_tex(
            Resource.get_tex(TEX_NMENU_LEVELSELOBJ),
            FileCache.get_cgrect_from_plist(TEX_NMENU_LEVELSELOBJ, cle)
        );
    }

    static get_number_for_challenge(c) {
        return _CHALLENGES.indexOf(c);
    }

    static get_num_challenges() {
        return _CHALLENGES.length;
    }

    static get_challenge_number(i) {
        if (i < 0 || i >= ChallengeRecord.get_num_challenges()) {
            throw new Error(`Challenge Not Found: ${i}`);
        }
        return _CHALLENGES[i];
    }

    static get_beaten_challenge(i) {
        return Boolean(DataStore.get_int_for_key(ChallengeRecord.challenge_to_key(i)));
    }

    static set_beaten_challenge(i, k) {
        DataStore.set_key_int(ChallengeRecord.challenge_to_key(i), k ? 1 : 0);
    }

    static challenge_to_key(i) {
        return `challenge_${i}`;
    }

    static get_highest_available_challenge() {
        let max = 0;
        const num = ChallengeRecord.get_num_challenges();
        for (let i = 0; i < num; i++) {
            if (ChallengeRecord.get_beaten_challenge(i)) {
                max = i + 1;
            }
        }
        if (max > num) {
            max = num;
        }
        return max;
    }
}
