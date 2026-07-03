// 全域設定與常數：尺寸、位置、顏色主題、音效、相機參數

export const INITIAL_ROTATION = {
    X: -Math.PI / 11,   // 向後傾斜
    Y: -Math.PI / 360,  // 向右旋轉
    Z: 0
};

export const SIZE = {
    BOX: {
        WIDTH: 2.55,
        HEIGHT: 2.55,
        DEPTH: 1.2
    },
    BUTTONS: {
        GREEN: { WIDTH: 1, HEIGHT: 0.4, DEPTH: 0.65 },
        ORANGE: { RADIUS: 0.3, HEIGHT: 0.5 },
        BACK: { WIDTH: 0.1, HEIGHT: 0.1, DEPTH: 0.05 }
    },
    HAND: {
        WIDTH: 0.015,
        DEPTH: 0.01
    }
};

export const RADIUS = {
    TICKS: 1.1,
    NUMBERS: 0.95,
    FACE: 0.9,
    RING: {
        WIDTH: 0.25,
        get INNER() { return RADIUS.TICKS - RADIUS.RING.WIDTH / 2; },
        get OUTER() { return RADIUS.TICKS + RADIUS.RING.WIDTH / 2; }
    },
    BACKGROUND_RING: {
        INNER: 0.9,
        OUTER: 1.2
    },
    HAND: 0.9
};

const TIMER_BODY_OFFSET = 1;
const BUTTONS_BODY_Z_OFFSET = 0.3;

export const Z_INDEX = {
    BACKGROUND_RING: 0.253 + TIMER_BODY_OFFSET,
    GREY_FACE: 0.254 + TIMER_BODY_OFFSET,
    PROGRESS: 0.255 + TIMER_BODY_OFFSET,
    HAND_GROUP: 0.256 + TIMER_BODY_OFFSET,
    CLICKABLE_RING: 0.257 + TIMER_BODY_OFFSET,
    TICKS: 0.258 + TIMER_BODY_OFFSET,
    NUMBERS: 0.270 + TIMER_BODY_OFFSET,
    BUTTONS: {
        GREEN: 0.3 + BUTTONS_BODY_Z_OFFSET,
        ORANGE: 0.35 + BUTTONS_BODY_Z_OFFSET,
        BACK: 0.5
    }
};

export const POSITION_OFFSET = {
    BUTTONS: {
        GREEN: { X: -0.5, Y: 1.25, Z: 0.9 },
        ORANGE: { X: 0.7, Y: 1.25, Z: 0.6 },
        BACK: { X: 1, Y: -1, Z: 1.25 }
    }
};

export const BUTTON_EFFECTS = {
    UP: { Y_OFFSET: 0, INTENSITY: 0 },
    DOWN: { Y_OFFSET: -0.05, INTENSITY: 0.5 }
};

export const FLASH = {
    DURATION: 60000,     // 閃爍持續時間（1分鐘）
    BLINK_INTERVAL: 500, // 閃爍間隔（毫秒）
    INTENSITY: {
        NORMAL: 0,
        FLASH: 0.8
    }
};

export const SOUNDS = {
    TICK: {
        frequency: 1000,
        duration: 0.05
    },
    ALARM: {
        frequencies: [800, 1000],
        duration: 0.1,
        interval: 0.5,
        totalDuration: 30 // 秒
    }
};

export const CUSTOM_TEXT = {
    DEFAULT: 'Oscar Dev',
    POSITION: { X: -0.65, Y: 1.1, Z: Z_INDEX.NUMBERS + 0.01 },
    SIZE: { WIDTH: 1, HEIGHT: 0.25 },
    FONT: '48px Arial'
};

export const CAMERA = {
    DEFAULT: {
        X: 0.75, Y: 2.9, Z: 2,
        ROTATION: { X: INITIAL_ROTATION.X, Y: INITIAL_ROTATION.Y }
    }
};

export const RESPONSIVE = {
    BREAKPOINT: 768,
    SCALE: { MOBILE: 0.7, DESKTOP: 1 }
};

export const TIMER = {
    MAX_DURATION: 60 * 60,      // 最大60分鐘
    DEFAULT_DURATION: 25 * 60,  // 預設25分鐘
    UPDATE_INTERVAL: 1000,      // 更新間隔（毫秒）
    SNAP_SECONDS: 30,           // 轉盤吸附間隔（秒）
    PROGRESS_SEGMENTS: 3600     // 進度扇形解析度
};

// 頁面載入時的初始背景色（與 index.html 的 body 背景一致）
export const INITIAL_BACKGROUND = 0xFFF4D9;

// 按鈕顏色（不隨主題變化）
export const BUTTON_COLORS = {
    GREEN: { BASE: 0x517561, EMISSIVE: 0x517561 },
    ORANGE: { BASE: 0xe7961f, EMISSIVE: 0xe7961f },
    BACK: {
        BASE: { UNMUTED: 0x4CAF50, MUTED: 0xFF5252 },
        EMISSIVE: { UNMUTED: 0x4CAF50, MUTED: 0xFF5252 }
    }
};

export const RING_HOVER_COLOR = 0xFF9800;

export const COLOR_THEMES = {
    GREEN: {
        TIMER: { HEX: 0x517561, CSS: '#517561' },
        SCHEME: {
            BACKGROUND: 0xdeb58a,
            BOX: 0xdbcdc7,
            FACE: 0xeeecef,
            PROGRESS: 0x517561,
            HAND: 0x202020,
            CENTER_KNOB: 0xdeb58a,
            BACKGROUND_RING: 0xeeecef
        }
    },
    BLUE: {
        TIMER: { HEX: 0x4a6b8a, CSS: '#4a6b8a' },
        SCHEME: {
            BACKGROUND: 0xf5e6d3,
            BOX: 0xe2e8f0,
            FACE: 0xffffff,
            PROGRESS: 0x4a6b8a,
            HAND: 0x2d3748,
            CENTER_KNOB: 0xb7a084,
            BACKGROUND_RING: 0xffffff
        }
    },
    DARK: {
        TIMER: { HEX: 0x6b7280, CSS: '#6b7280' },
        SCHEME: {
            BACKGROUND: 0x1a1a1a,
            BOX: 0x2d2d2d,
            FACE: 0x333333,
            PROGRESS: 0x6b7280,
            HAND: 0xffffff,
            CENTER_KNOB: 0x4a5568,
            BACKGROUND_RING: 0x333333
        }
    }
};
