// 主題配置
export const COLOR_THEMES = {
    GREEN: {
        TIMER: {
            HEX: 0x517561,
            RGB: '81, 117, 97',
            CSS: '#517561'
        },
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
        TIMER: {
            HEX: 0x4a6b8a,
            RGB: '74, 107, 138',
            CSS: '#4a6b8a'
        },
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
        TIMER: {
            HEX: 0x6b7280,
            RGB: '107, 114, 128',
            CSS: '#6b7280'
        },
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

// 按鈕顏色配置
export const BUTTON_COLORS = {
    GREEN: {
        BASE: 0x517561,
        EMISSIVE: 0x517561
    },
    ORANGE: {
        BASE: 0xe7961f,
        EMISSIVE: 0xe7961f
    },
    BACK: {
        BASE: {
            UNMUTED: 0x4CAF50,
            MUTED: 0xFF5252
        },
        EMISSIVE: {
            UNMUTED: 0x4CAF50,
            MUTED: 0xFF5252
        }
    }
};

// 環形區域顏色
export const RING_COLORS = {
    BASE: 0xFF9800,
    HOVER: 0xFF9800
};

// 預設主題
export const DEFAULT_THEME = 'GREEN';

// 主題工具函數
export class ThemeUtils {
    static getTheme(themeName) {
        return COLOR_THEMES[themeName] || COLOR_THEMES[DEFAULT_THEME];
    }
    
    static getButtonColors() {
        return BUTTON_COLORS;
    }
    
    static getRingColors() {
        return RING_COLORS;
    }
    
    static getAllThemes() {
        return Object.keys(COLOR_THEMES);
    }
}