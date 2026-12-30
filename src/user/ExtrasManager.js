import { DataStore } from '../util/DataStore.js';
import { Resource, TEX_NMENU_ITEMS } from '../util/Resource.js';
import { FileCache } from '../util/FileCache.js';
import { TexRect, arr_shuffle } from '../util/Common.js';
import {
    SFX_FANFARE_WIN,
    SFX_FANFARE_LOSE,
    SFX_CHECKPOINT,
    SFX_WHIMPER,
    SFX_BARK_LOW,
    SFX_BARK_MID,
    SFX_BARK_HIGH,
    SFX_BOSS_ENTER,
    SFX_CAT_LAUGH,
    SFX_CAT_HIT,
    SFX_CHEER,
    BGMUSIC_MENU1,
    BGMUSIC_INTRO,
    BGMUSIC_GAMELOOP1,
    BGMUSIC_GAMELOOP1_NIGHT,
    BGMUSIC_LAB1,
    BGMUSIC_BOSS1,
    BGMUSIC_CAPEGAMELOOP,
    BGMUSIC_JINGLE,
    BGMUSIC_GAMELOOP2,
    BGMUSIC_GAMELOOP2_NIGHT,
    BGMUSIC_GAMELOOP3,
    BGMUSIC_GAMELOOP3_NIGHT,
    BGMUSIC_INVINCIBLE
} from '../util/AudioManager.js';

export const EXTRAS_ART_GOOBER = 'extras_art_goober.png';
export const EXTRAS_ART_MOEMOERUSH = 'extras_art_moemoerush.png';
export const EXTRAS_ART_PENGMAKU = 'extras_art_pengmaku.png';
export const EXTRAS_ART_WINDOWCLEANER = 'extras_art_window_cleaner.png';

export const EXTRAS_ART_OLDLOGO = 'extras_art_oldlogo.png';
export const EXTRAS_ART_GANG = 'extras_art_gang.png';
export const EXTRAS_ART_WORLD4_EARLY = 'extras_art_world4_early.png';
export const EXTRAS_ART_OLDDOG = 'extras_art_olddog.png';
export const EXTRAS_ART_WORLD1_PROGRESS = 'extras_art_world1_progress.png';
export const EXTRAS_ART_LABASSETS = 'extras_art_labassets.png';
export const EXTRAS_ART_LOGOHEAD = 'extras_art_logohead.png';
export const EXTRAS_ART_LABENTRANCE = 'extras_art_labentrance_concept.png';
export const EXTRAS_ART_INTRO_FRAME1 = 'extras_art_intro_frame1.png';
export const EXTRAS_ART_DOGS_FINAL = 'extras_art_dogs_final.png';
export const EXTRAS_ART_LAB_FINAL = 'extras_art_lab_final.png';
export const EXTRAS_ART_WORLD3_EARLY = 'extras_art_world3_early.png';
export const EXTRAS_ART_SUN = 'extras_art_sun.png';
export const EXTRAS_ART_WORLD5_EARLY = 'extras_art_world5_early.png';
export const EXTRAS_ART_GOSTRICH = 'extras_art_gostrich.png';
export const EXTRAS_ART_MENU4 = 'extras_art_menu_concept4.png';
export const EXTRAS_ART_MENU3 = 'extras_art_menu_concept3.png';
export const EXTRAS_ART_MENU2 = 'extras_art_menu_concept2.png';
export const EXTRAS_ART_MENU1 = 'extras_art_menu_concept1.png';
export const EXTRAS_ART_TUTORIAL2 = 'extras_art_tutorial_concept2.png';
export const EXTRAS_ART_TUTORIAL1 = 'extras_art_tutorial_concept.png';
export const EXTRAS_ART_WORLD2_EARLY = 'extras_art_world2_early.png';
export const EXTRAS_ART_WORLD1_EARLY = 'extras_art_world1_early.png';
export const EXTRAS_ART_DOG_FINAL = 'extras_art_dog_final.png';
export const EXTRAS_ART_ROBOTS = 'extras_art_robots_concept.png';
export const EXTRAS_ART_BOSS = 'extras_art_boss_concept.png';
export const EXTRAS_ART_ITEMS = 'extras_art_item_concept.png';
export const EXTRAS_ART_LAB = 'extras_art_labconcept.png';
export const EXTRAS_ART_BIRTHDAY = 'extras_art_birthday.png';

export const Extras_Type_ART = 0;
export const Extras_Type_MUSIC = 1;
export const Extras_Type_SFX = 2;

export const Extras_Type = {
    ART: Extras_Type_ART,
    MUSIC: Extras_Type_MUSIC,
    SFX: Extras_Type_SFX
};

const ARTS = [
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
    EXTRAS_ART_BIRTHDAY
];

const SFXS = [
    SFX_FANFARE_WIN,
    SFX_FANFARE_LOSE,
    SFX_CHECKPOINT,
    SFX_WHIMPER,
    SFX_BARK_LOW,
    SFX_BARK_MID,
    SFX_BARK_HIGH,
    SFX_BOSS_ENTER,
    SFX_CAT_LAUGH,
    SFX_CAT_HIT,
    SFX_CHEER
];

const MUSICS = [
    BGMUSIC_MENU1,
    BGMUSIC_INTRO,
    BGMUSIC_GAMELOOP1,
    BGMUSIC_GAMELOOP1_NIGHT,
    BGMUSIC_LAB1,
    BGMUSIC_BOSS1,
    BGMUSIC_CAPEGAMELOOP,
    BGMUSIC_JINGLE,
    BGMUSIC_GAMELOOP2,
    BGMUSIC_GAMELOOP2_NIGHT,
    BGMUSIC_GAMELOOP3,
    BGMUSIC_GAMELOOP3_NIGHT,
    BGMUSIC_INVINCIBLE
];

const ARTS_SET = new Set(ARTS);
const MUSICS_SET = new Set(MUSICS);

const NAMES = {
    [EXTRAS_ART_GOOBER]: 'Jump, Goober, Jump!',
    [EXTRAS_ART_MOEMOERUSH]: 'MoeMoeRush!!',
    [EXTRAS_ART_PENGMAKU]: 'Manaic Pengmaku!',
    [EXTRAS_ART_WINDOWCLEANER]: 'Window Cleaner',

    [EXTRAS_ART_OLDLOGO]: 'Old Logo',
    [EXTRAS_ART_GANG]: 'The Gang',
    [EXTRAS_ART_WORLD4_EARLY]: 'World 4 Early',
    [EXTRAS_ART_OLDDOG]: 'Old Dog',
    [EXTRAS_ART_WORLD1_PROGRESS]: 'World 1 Progress',
    [EXTRAS_ART_LABASSETS]: 'Lab Assets',
    [EXTRAS_ART_LOGOHEAD]: 'Logo Head',
    [EXTRAS_ART_LABENTRANCE]: 'Lab Entrance',
    [EXTRAS_ART_INTRO_FRAME1]: 'Intro Frame 1',
    [EXTRAS_ART_DOGS_FINAL]: 'Dogs Final',
    [EXTRAS_ART_LAB_FINAL]: 'Lab Final',
    [EXTRAS_ART_WORLD3_EARLY]: 'World 3 Early',
    [EXTRAS_ART_SUN]: 'Sun',
    [EXTRAS_ART_WORLD5_EARLY]: 'World 5 Early',
    [EXTRAS_ART_GOSTRICH]: 'GoStrich',
    [EXTRAS_ART_MENU4]: 'Menu Mock 4',
    [EXTRAS_ART_MENU3]: 'Menu Mock 3',
    [EXTRAS_ART_MENU2]: 'Menu Mock 2',
    [EXTRAS_ART_MENU1]: 'Menu Mock 1',
    [EXTRAS_ART_TUTORIAL2]: 'Tutorial Mock 2',
    [EXTRAS_ART_TUTORIAL1]: 'Tutorial Mock 1',
    [EXTRAS_ART_WORLD2_EARLY]: 'World 2 Early',
    [EXTRAS_ART_WORLD1_EARLY]: 'World 1 Early',
    [EXTRAS_ART_DOG_FINAL]: 'OG Final',
    [EXTRAS_ART_ROBOTS]: 'Robots',
    [EXTRAS_ART_BOSS]: 'Boss',
    [EXTRAS_ART_ITEMS]: 'Items',
    [EXTRAS_ART_LAB]: 'Lab',
    [EXTRAS_ART_BIRTHDAY]: 'Birthday Cake!',

    [SFX_FANFARE_WIN]: 'Fanfare Win',
    [SFX_FANFARE_LOSE]: 'Fanfare Lose',
    [SFX_CHECKPOINT]: 'Checkpoint',
    [SFX_WHIMPER]: 'Dog Whimper',
    [SFX_BARK_LOW]: 'Low Bark',
    [SFX_BARK_MID]: 'Mid Bark',
    [SFX_BARK_HIGH]: 'High Bark',
    [SFX_BOSS_ENTER]: 'Boss Enter',
    [SFX_CAT_LAUGH]: 'Cat Laugh',
    [SFX_CAT_HIT]: 'Cat Hit',
    [SFX_CHEER]: 'Cheer',

    [BGMUSIC_MENU1]: 'Menu BGM',
    [BGMUSIC_INTRO]: 'Intro BGM',
    [BGMUSIC_GAMELOOP1]: 'World 1 Day BGM',
    [BGMUSIC_GAMELOOP1_NIGHT]: 'World 1 Night BGM',
    [BGMUSIC_LAB1]: 'Lab BGM',
    [BGMUSIC_BOSS1]: 'Boss BGM',
    [BGMUSIC_CAPEGAMELOOP]: 'Sky World BGM',
    [BGMUSIC_JINGLE]: 'Game Over Jingle',
    [BGMUSIC_GAMELOOP2]: 'World 2 Day BGM',
    [BGMUSIC_GAMELOOP2_NIGHT]: 'World 2 Night BGM',
    [BGMUSIC_GAMELOOP3]: 'World 3 Day BGM',
    [BGMUSIC_GAMELOOP3_NIGHT]: 'World 3 Night BGM',
    [BGMUSIC_INVINCIBLE]: 'Invincible Jingle'
};

const DESCS = {
    [EXTRAS_ART_GOOBER]: "SPOTCO's first published game. Play online in a browser!",
    [EXTRAS_ART_MOEMOERUSH]: 'Made by SPOTCO in 24 hours with a few friends.',
    [EXTRAS_ART_PENGMAKU]: 'Made by SPOTCO for Ludum Dare 48.',
    [EXTRAS_ART_WINDOWCLEANER]: 'Made by SPOTCO with a few friends for CyberPunk Jam 2014.',

    [EXTRAS_ART_OLDLOGO]: 'Speedypups logo first iteration.',
    [EXTRAS_ART_GANG]: 'All characters group shot.',
    [EXTRAS_ART_WORLD4_EARLY]: 'Very early world 4 concept, somewhat inspired ingame world 2.',
    [EXTRAS_ART_OLDDOG]: 'Dog1 (OG) first iteration.',
    [EXTRAS_ART_WORLD1_PROGRESS]: 'World 1 decorations iterations.',
    [EXTRAS_ART_LABASSETS]: 'Lab decorations iterations.',
    [EXTRAS_ART_LOGOHEAD]: 'Animation frames for bouncing head in logo.',
    [EXTRAS_ART_LABENTRANCE]: 'World 1 Lab Entrance concept art.',
    [EXTRAS_ART_INTRO_FRAME1]: 'First frame in intro cartoon.',
    [EXTRAS_ART_DOGS_FINAL]: 'Final designs for all seven dogs.',
    [EXTRAS_ART_LAB_FINAL]: 'Lab 1 concept art.',
    [EXTRAS_ART_WORLD3_EARLY]: 'Very early world 3 concept, somewhat inspired ingame world 2.',
    [EXTRAS_ART_SUN]: 'Concept art, used in the intro cartoon.',
    [EXTRAS_ART_WORLD5_EARLY]: "Early world 5 concept. Didn't make it ingame.",
    [EXTRAS_ART_GOSTRICH]: "This game started with running ostriches. That didn't go far.",
    [EXTRAS_ART_MENU4]: 'Initial menu mockup for inventory window.',
    [EXTRAS_ART_MENU3]: 'Initial menu mockup for character select page.',
    [EXTRAS_ART_MENU2]: 'Initial menu mockup for shop page.',
    [EXTRAS_ART_MENU1]: "Initial menu mockup for initial 'play' page.",
    [EXTRAS_ART_TUTORIAL2]: 'Unused ingame tutorial concept.',
    [EXTRAS_ART_TUTORIAL1]: 'Ingame tutorial concept art and mockup.',
    [EXTRAS_ART_WORLD2_EARLY]: 'Early world 2 (snow world) concept. Refined and used in final game.',
    [EXTRAS_ART_WORLD1_EARLY]: 'Early world 1 art, refined and used in main game.',
    [EXTRAS_ART_DOG_FINAL]: 'Dog1 (OG) final designs, highres.',
    [EXTRAS_ART_ROBOTS]: 'Cat robots final designs.',
    [EXTRAS_ART_BOSS]: 'Boss 1 battle mockup.',
    [EXTRAS_ART_ITEMS]: 'Ingame powerup design sheet.',
    [EXTRAS_ART_LAB]: 'Lab 1 concept art.',
    [EXTRAS_ART_BIRTHDAY]: 'Birthday Cake!',

    [SFX_FANFARE_WIN]: 'Fanfare that plays on success.',
    [SFX_FANFARE_LOSE]: 'Fanfare that plays on failure.',
    [SFX_CHECKPOINT]: 'Checkpoint sound.',
    [SFX_WHIMPER]: 'Dog whimpering sound',
    [SFX_BARK_LOW]: 'Bark for Husky and Lab.',
    [SFX_BARK_MID]: 'Bark for Mutt and Dalmation.',
    [SFX_BARK_HIGH]: 'Bark for Corgi, Poodle and Pug.',
    [SFX_BOSS_ENTER]: 'Menacing boss enter cry, taken from Goober.',
    [SFX_CAT_LAUGH]: 'Evil cat laugh.',
    [SFX_CAT_HIT]: 'Cat gets hit!',
    [SFX_CHEER]: 'Cheers! Taken from Goober.',

    [BGMUSIC_MENU1]: 'Main menu music, by Joshua Kaplan.',
    [BGMUSIC_INTRO]: 'Music for intro cartoon, by Joshua Kaplan.',
    [BGMUSIC_GAMELOOP1]: 'Music for world 1 daytime, by Joshua Kaplan.',
    [BGMUSIC_GAMELOOP1_NIGHT]: 'Music for world 1 nighttime, by Joshua Kaplan.',
    [BGMUSIC_LAB1]: 'Music for labs, by Joshua Kaplan.',
    [BGMUSIC_BOSS1]: 'Music for boss battle, by Joshua Kaplan.',
    [BGMUSIC_CAPEGAMELOOP]: 'Music for cape minigame, by Joshua Kaplan.',
    [BGMUSIC_JINGLE]: 'Jingle that plays on game over, by Joshua Kaplan.',
    [BGMUSIC_GAMELOOP2]: 'Music for world 2 daytime, by Joshua Kaplan.',
    [BGMUSIC_GAMELOOP2_NIGHT]: 'Music for world 2 nighttime, by Joshua Kaplan.',
    [BGMUSIC_GAMELOOP3]: 'Music for world 3 daytime, by Joshua Kaplan.',
    [BGMUSIC_GAMELOOP3_NIGHT]: 'Music for world 3 nighttime, by Joshua Kaplan.',
    [BGMUSIC_INVINCIBLE]: 'Jingle that plays on invincible, by Joshua Kaplan.'
};

export class ExtrasManager {
    static all_arts() {
        return ARTS.slice();
    }

    static all_sfxs() {
        return SFXS.slice();
    }

    static all_musics() {
        return MUSICS.slice();
    }

    static type_for_key(key) {
        if (ARTS_SET.has(key)) return Extras_Type_ART;
        if (MUSICS_SET.has(key)) return Extras_Type_MUSIC;
        return Extras_Type_SFX;
    }

    static texrect_for_type(type) {
        const idname =
            type === Extras_Type_ART
                ? 'extrasicon_art'
                : type === Extras_Type_MUSIC
                    ? 'extrasicon_music'
                    : 'extrasicon_sfx';
        return TexRect.cons_tex(
            Resource.get_tex(TEX_NMENU_ITEMS),
            FileCache.get_cgrect_from_plist(TEX_NMENU_ITEMS, idname)
        );
    }

    static name_for_key(key) {
        return NAMES[key] || '???';
    }

    static desc_for_key(key) {
        return DESCS[key] || '???';
    }

    static own_extra_for_key(key) {
        return Boolean(DataStore.get_int_for_key(key));
    }

    static set_own_extra_for_key(key) {
        DataStore.set_key_int(key, 1);
    }

    static all_extras() {
        return Object.keys(NAMES);
    }

    static random_unowned_extra() {
        const all = ExtrasManager.all_extras();
        arr_shuffle(all);
        while (all.length > 0) {
            const candidate = all.pop();
            if (!ExtrasManager.own_extra_for_key(candidate)) {
                return candidate;
            }
        }
        return null;
    }
}
