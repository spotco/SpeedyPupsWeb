import { ccp } from '../../cocos/index.js';
import {
    GEventDispatcher,
    GEventType_CHECKPOINT,
    GEventType_BOSS1_ACTIVATE,
    GEventType_BOSS2_ACTIVATE,
    GEventType_BOSS3_ACTIVATE,
} from '../../util/GEventDispatcher.js';
import { GEStat_SECTIONS } from '../../user/GameEngineStats.js';
import { Island } from '../island/Island.js';
import { GameObject } from '../gameobject/GameObject.js';
import {
    MapSection,
    MapSection_Position_PAST,
    MapSection_Position_CURRENT,
    MapSection_Position_AHEAD,
} from './MapSection.js';
import { AutoLevelState } from './AutoLevelState.js';

const REMOVEBUFFER = 1000;
const ADDBUFFER = 1300;

export class AutoLevel extends GameObject {
    constructor() {
        super();
        this.tglayer = null;
        this.cur_x = 0;
        this.cur_y = 0;
        this.map_sections = [];
        this.queued_sections = [];
        this.stored = [];
        this.cur_state = null;
        this.has_pos_initial = false;
    }

    static cons_with_glayer(glayer, world) {
        const a = AutoLevel.node();
        a.cons(glayer, world);
        GEventDispatcher.add_listener(a);
        return a;
    }

    cons(glayer, world) {
        this.cur_state = AutoLevelState.cons_startat(world);
        this.tglayer = glayer;

        this.map_sections = [];
        this.stored = [];
        this.queued_sections = [];
        this.has_pos_initial = false;
        this.load_into_queue(this.cur_state.get_level());
    }

    dispatch_event(e) {
        if (e.type === GEventType_CHECKPOINT) {
            this.cleanup_start(this.tglayer.player.start_pt, this.tglayer.player.position);
        } else if (
            e.type === GEventType_BOSS1_ACTIVATE ||
            e.type === GEventType_BOSS2_ACTIVATE ||
            e.type === GEventType_BOSS3_ACTIVATE
        ) {
            this.cur_state.to_boss_mode();
            this.remove_all_ahead_but_current(e.pt);
            this.shift_queue_into_current();
        }
    }

    game_quit() {
        for (let i = 0; i < this.map_sections.length; i++) {
            this.map_sections[i].stop_repool = true;
        }
    }

    remove_all_ahead_but_current(pos) {
        let min_cur = ccp(this.cur_x, this.cur_y);
        for (let i = 0; i < this.queued_sections.length; i++) {
            const m = this.queued_sections[i];
            if (m.get_offset().x < min_cur.x) {
                min_cur = m.get_offset();
            }
            m.dealloc();
        }
        this.queued_sections.length = 0;

        for (let i = this.map_sections.length - 1; i >= 0; i--) {
            if (this.map_sections.length - 1 < i) continue;
            const m = this.map_sections[i];
            const p = m.get_position_status(pos);
            if (p !== MapSection_Position_CURRENT) {
                if (p !== MapSection_Position_PAST && m.get_offset().x < min_cur.x) {
                    min_cur = m.get_offset();
                }
                this.remove_map_section_from_current(m, true);
            }
        }
        this.cur_x = min_cur.x;
        this.cur_y = min_cur.y;
    }

    load_into_queue(key) {
        const m = MapSection.cons_from_name(key, this.tglayer);
        if (!this.has_pos_initial) {
            this.cur_x = m.map.connect_pts_x1;
            this.cur_y = m.map.connect_pts_y1;
            this.has_pos_initial = true;
        }

        m.offset_x_y(this.cur_x, this.cur_y);
        this.cur_x = (m.map.connect_pts_x2 - m.map.connect_pts_x1) + this.cur_x;
        this.cur_y = (m.map.connect_pts_y2 - m.map.connect_pts_y1) + this.cur_y;
        this.queued_sections.push(m);
    }

    shift_queue_into_current() {
        if (this.queued_sections.length === 0) {
            if (this.tglayer && typeof this.tglayer.get_stats === 'function' && this.tglayer.get_stats()) {
                this.tglayer.get_stats().increment(GEStat_SECTIONS);
            }
            this.load_into_queue(this.cur_state.get_level());
        }
        const m = this.queued_sections.shift();
        this.map_sections.push(m);

        for (let idx = 0; idx < m.map.n_islands.length; idx++) {
            this.tglayer.islands.push(m.map.n_islands[idx]);
        }
        Island.link_islands(this.tglayer.islands);
        for (let idx = 0; idx < m.map.n_islands.length; idx++) {
            const isl = m.map.n_islands[idx];
            this.tglayer.addChild(isl, isl.get_render_ord());
        }

        for (let idx = 0; idx < m.map.game_objects.length; idx++) {
            this.tglayer.add_gameobject(m.map.game_objects[idx]);
        }
    }

    remove_map_section_from_current(m, repool = false) {
        for (let idx = 0; idx < m.map.n_islands.length; idx++) {
            const isl = m.map.n_islands[idx];
            const islandIdx = this.tglayer.islands.indexOf(isl);
            if (islandIdx !== -1) {
                this.tglayer.islands.splice(islandIdx, 1);
            }
            if (this.tglayer.player && this.tglayer.player.current_island === isl) {
                this.tglayer.player.current_island = null;
            }
            if (isl.prev != null) {
                isl.prev.next = null;
                isl.prev = null;
            }
            if (isl.next != null) {
                isl.next.prev = null;
                isl.next = null;
            }
            this.tglayer.removeChild(isl, true);
        }

        for (let idx = 0; idx < m.map.game_objects.length; idx++) {
            const o = m.map.game_objects[idx];
            if (this.tglayer.player && this.tglayer.player.current_swingvine === o) {
                this.tglayer.player.current_swingvine = null;
            }
            this.tglayer.remove_gameobject(o);
        }
        this.tglayer.do_remove_gameobjects();

        const secIdx = this.map_sections.indexOf(m);
        if (secIdx !== -1) {
            this.map_sections.splice(secIdx, 1);
        }

        if (repool) {
            m.dealloc();
        }
    }

    cleanup_start(player_startpt, _cur) {
        for (let j = this.map_sections.length - 1; j >= 0; j--) {
            const sec = this.map_sections[j];
            const ip = sec.get_position_status(player_startpt);
            if (ip === MapSection_Position_PAST) {
                this.remove_map_section_from_current(sec, true);
            }
        }

        for (let i = 0; i < this.stored.length; i++) {
            this.stored[i].dealloc();
        }
        this.stored.length = 0;
    }

    update(player, _g) {
        const pos = player.position;
        const tostore = [];
        let current = null;
        let ct_ahead = 0;

        for (let idx = 0; idx < this.map_sections.length; idx++) {
            const sec = this.map_sections[idx];
            const range = sec.get_range();
            const ip = sec.get_position_status(pos);
            if (ip === MapSection_Position_PAST && range.max + REMOVEBUFFER < player.position.x) {
                tostore.push(sec);
            } else if (ip === MapSection_Position_CURRENT) {
                current = sec;
            } else if (ip === MapSection_Position_AHEAD) {
                ct_ahead++;
            }
        }

        if (tostore.length > 0) {
            for (let idx = 0; idx < tostore.length; idx++) {
                const sec = tostore[idx];
                this.stored.push(sec);
                this.remove_map_section_from_current(sec, false);
            }
        }

        if (
            this.map_sections.length === 0 ||
            (ct_ahead === 0 && current && current.get_range().max - ADDBUFFER < player.position.x)
        ) {
            this.shift_queue_into_current();
        }
    }

    reset_map(m) {
        for (let i = 0; i < m.map.game_objects.length; i++) {
            m.map.game_objects[i].reset();
        }
    }

    reset() {
        for (let i = this.map_sections.length - 1; i >= 0; i--) {
            const t = this.map_sections[i];
            this.reset_map(t);
            this.queued_sections.unshift(t);
            this.remove_map_section_from_current(t, false);
        }
        for (let i = this.stored.length - 1; i >= 0; i--) {
            const t = this.stored[i];
            this.reset_map(t);
            this.queued_sections.unshift(t);
            this.stored.splice(i, 1);
        }
        this.shift_queue_into_current();
        super.reset();
    }

    repool() {
        for (let i = 0; i < this.queued_sections.length; i++) {
            this.queued_sections[i].dealloc();
        }
        for (let i = 0; i < this.stored.length; i++) {
            this.stored[i].dealloc();
        }
        for (let i = 0; i < this.map_sections.length; i++) {
            this.map_sections[i].dealloc();
        }
        this.queued_sections.length = 0;
        this.stored.length = 0;
        this.map_sections.length = 0;
        super.repool();
    }
}
