export const GameMode_FREERUN = 0;
export const GameMode_CHALLENGE = 1;

export const GameMode = {
    FREERUN: GameMode_FREERUN,
    CHALLENGE: GameMode_CHALLENGE
};

let _runner = null;

export class GameModeCallback {
    constructor(mode = GameMode_FREERUN, val = 0) {
        this.mode = mode;
        this.val = val;
    }

    static set_runner(fn) {
        _runner = fn;
    }

    static cons_mode(m, n = 0) {
        return new GameModeCallback(m, n);
    }

    run() {
        if (_runner) {
            _runner(this);
            return;
        }
        import('../GameMain.js')
            .then((mod) => {
                if (mod && mod.GameMain && typeof mod.GameMain.start_from_callback === 'function') {
                    mod.GameMain.start_from_callback(this);
                }
            })
            .catch((err) => {
                console.warn('GameModeCallback.run failed to load GameMain:', err);
            });
    }
}
