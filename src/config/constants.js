// 3D模型尺寸常數
export const SIZES = {
    BOX: {
        WIDTH: 2.55,
        HEIGHT: 2.55,
        DEPTH: 1.2
    },
    BUTTONS: {
        GREEN: {
            WIDTH: 1,
            HEIGHT: 0.4,
            DEPTH: 0.65
        },
        ORANGE: {
            RADIUS: 0.3,
            HEIGHT: 0.5
        },
        BACK: {
            WIDTH: 0.1,
            HEIGHT: 0.1,
            DEPTH: 0.05
        },
        POSITION_Y: 1.15
    },
    HAND: {
        WIDTH: 0.015,
        DEPTH: 0.01
    }
};

// 半徑配置
export const RADIUS = {
    TICKS: 1.1,
    NUMBERS: 0.95,
    RING: {
        INNER: 0.975,  // TICKS - WIDTH/2 = 1.1 - 0.125 = 0.975
        OUTER: 1.225,  // TICKS + WIDTH/2 = 1.1 + 0.125 = 1.225
        WIDTH: 0.25
    },
    BACKGROUND_RING: {
        INNER: 0.9,
        OUTER: 1.2
    },
    HAND: 0.9
};

// 位置偏移
export const POSITION_OFFSET = {
    BUTTONS: {
        X: {
            GREEN: -0.5,
            ORANGE: 0.7,
            BACK: 1
        },
        Y: {
            GREEN: 1.25,
            ORANGE: 1.25,
            BACK: -1
        },
        Z: {
            GREEN: 0.9,
            ORANGE: 0.6,
            BACK: 1.25
        }
    }
};

// Z軸層級
export const Z_INDEX = {
    TIMER_BODY: 0,
    BACKGROUND_RING: 1.253,
    GREY_FACE: 1.254,
    PROGRESS_SEGMENTS: 1.255,
    TICKS: 1.256,           // 刻度移到前面
    NUMBERS: 1.257,         // 數字移到前面
    HAND_GROUP: 1.258,
    CLICKABLE_RING: 1.259,  // 可點擊環移到最上層
    BUTTONS: {
        GREEN: 1.3,
        ORANGE: 1.35,
        BACK: 1.5
    }
};

// 初始旋轉角度
export const INITIAL_ROTATION = {
    X: -Math.PI / 11,
    Y: -Math.PI / 360,
    Z: 0
};

// 相機配置
export const CAMERA_CONFIG = {
    POSITION: {
        DEFAULT: {
            X: 0.75,
            Y: 2.9,
            Z: 2,
            ROTATION: {
                X: -Math.PI / 11,
                Y: -Math.PI / 360
            }
        },
        RANGE: {
            X: { MIN: -5, MAX: 5 },
            Y: { MIN: 0, MAX: 5 },
            Z: { MIN: 0, MAX: 5 },
            ROTATION: {
                X: { MIN: -Math.PI / 2, MAX: 0 },
                Y: { MIN: -Math.PI / 2, MAX: Math.PI / 2 }
            }
        }
    },
    FOV: 75,
    NEAR: 0.1,
    FAR: 1000
};

// 控制器配置
export const CONTROLS_CONFIG = {
    ENABLE_DAMPING: true,
    DAMPING_FACTOR: 0.05,
    ENABLE_ZOOM: true,
    ENABLE_PAN: false,
    ENABLE_ROTATE: true,
    MIN_POLAR_ANGLE: Math.PI / 4,
    MAX_POLAR_ANGLE: Math.PI / 2.2,
    MIN_AZIMUTH_ANGLE: -Math.PI / 4,
    MAX_AZIMUTH_ANGLE: Math.PI / 4,
    MIN_DISTANCE: 2,
    MAX_DISTANCE: 5
};

// 時間配置
export const TIMER_CONFIG = {
    MAX_DURATION: 60 * 60, // 最大60分鐘
    DEFAULT_DURATION: 25 * 60, // 預設25分鐘
    UPDATE_INTERVAL: 1000, // 更新間隔（毫秒）
    UPDATES_PER_HOUR: 3600
};

// 閃爍效果配置
export const FLASH_CONFIG = {
    DURATION: 60000, // 1分鐘
    BLINK_INTERVAL: 500, // 閃爍間隔
    INTENSITY: {
        NORMAL: 0,
        FLASH: 0.8
    }
};

// 按鈕效果配置
export const BUTTON_EFFECTS = {
    UP: {
        Y_OFFSET: 0,
        INTENSITY: 0
    },
    DOWN: {
        Y_OFFSET: -0.05,
        INTENSITY: 0.5
    }
};

// 音效配置
export const SOUND_CONFIG = {
    TICK: {
        frequency: 1000,
        duration: 0.05
    },
    ALARM: {
        frequencies: [800, 1000],
        duration: 0.1,
        interval: 0.5,
        totalDuration: 30000
    }
};

// 響應式設計配置
export const RESPONSIVE_CONFIG = {
    BREAKPOINT: 768,
    SCALE: {
        MOBILE: 0.7,
        DESKTOP: 1
    }
};

// 自訂文字配置
export const CUSTOM_TEXT_CONFIG = {
    POSITION: {
        X: -0.65,
        Y: 1.1,
        Z: 1.271
    },
    SIZE: {
        WIDTH: 1,
        HEIGHT: 0.25
    },
    STYLE: {
        FONT: '48px Arial',
        ALIGN: 'left'
    }
};

// 時間控制配置
export const TICK_CONTROL_CONFIG = {
    INTERVAL: 1000
};