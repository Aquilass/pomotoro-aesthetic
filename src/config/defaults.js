import { TIMER_CONFIG } from './constants.js';
import { DEFAULT_THEME } from './themes.js';

// 預設設定
export const DEFAULT_SETTINGS = {
    // 計時器設定
    timer: {
        duration: TIMER_CONFIG.DEFAULT_DURATION,
        maxDuration: TIMER_CONFIG.MAX_DURATION,
        timeScale: 1,
        isRunning: false,
        currentTime: TIMER_CONFIG.DEFAULT_DURATION
    },
    
    // 音效設定
    sound: {
        tickSound: {
            enabled: false,
            muted: true
        },
        alarmSound: {
            enabled: true,
            muted: true
        }
    },
    
    // 主題設定
    theme: {
        current: DEFAULT_THEME
    },
    
    // 相機設定
    camera: {
        position: {
            x: 0.75,
            y: 2.9,
            z: 2
        },
        rotation: {
            x: -Math.PI / 11,
            y: -Math.PI / 360
        }
    },
    
    // UI設定
    ui: {
        customText: 'Oscar Dev',
        settingsPanelVisible: false,
        isTouchDevice: false
    },
    
    // 響應式設定
    responsive: {
        isMobile: false,
        scale: 1
    },
    
    // 控制器設定
    controls: {
        enabled: true,
        isDragging: false,
        isHovering: false
    },
    
    // 狀態設定
    state: {
        isInitialState: true,
        isFlashing: false,
        flashStartTime: 0,
        buttonStates: {
            orange: false
        }
    }
};

// 預設樣式
export const DEFAULT_STYLES = {
    canvas: {
        display: 'block'
    },
    body: {
        margin: 0,
        overflow: 'hidden',
        background: '#FFF4D9'
    }
};

// 預設HTML模板
export const DEFAULT_HTML_TEMPLATES = {
    settingsPanel: `
        <div class="settings-panel" style="display: none; position: fixed; top: 20px; left: 20px; z-index: 100; max-width: 90vw;">
            <div style="background: rgba(255,255,255,0.8); padding: 10px; border-radius: 5px; margin-bottom: 10px;">
                <h3 style="margin: 0 0 10px 0;">主題設定</h3>
                <select id="themeSelect" style="width: 100%; padding: 5px;">
                    <option value="GREEN">綠色主題</option>
                    <option value="BLUE">藍色主題</option>
                    <option value="DARK">深色主題</option>
                </select>
            </div>
            <div style="background: rgba(255,255,255,0.8); padding: 10px; border-radius: 5px; margin-bottom: 10px;">
                <h3 style="margin: 0 0 10px 0;">相機設定</h3>
                <div style="margin-bottom: 5px;">
                    <label>X 位置: </label>
                    <input type="range" id="cameraX" min="-5" max="5" step="0.1" value="0.75" style="width: 150px;">
                    <span id="cameraXValue">0.75</span>
                </div>
                <div style="margin-bottom: 5px;">
                    <label>Y 位置: </label>
                    <input type="range" id="cameraY" min="0" max="5" step="0.1" value="2.9" style="width: 150px;">
                    <span id="cameraYValue">2.9</span>
                </div>
                <div style="margin-bottom: 5px;">
                    <label>Z 位置: </label>
                    <input type="range" id="cameraZ" min="0" max="5" step="0.1" value="2" style="width: 150px;">
                    <span id="cameraZValue">2</span>
                </div>
                <button id="resetCamera">重置相機設定</button>
            </div>
            <div style="background: rgba(255,255,255,0.8); padding: 10px; border-radius: 5px; margin-bottom: 10px;">
                <label>自訂文字: </label>
                <input type="text" id="customText" placeholder="輸入文字" value="Oscar Dev" style="width: 120px; margin-right: 10px;">
                <button id="setCustomText">設定</button>
            </div>
            <div style="background: rgba(255,255,255,0.8); padding: 10px; border-radius: 5px; margin-bottom: 10px;">
                <label>預設設定時間: </label>
                <input type="number" min="1" max="60" value="25" style="width: 60px;"> 分鐘
                <button id="setTime">設定</button>
            </div>
            <div style="background: rgba(255,255,255,0.8); padding: 10px; border-radius: 5px; margin-bottom: 10px;">
                <span id="timeDisplay" style="font-size: 24px;">25:00</span>
            </div>
            <div style="background: rgba(255,255,255,0.8); padding: 10px; border-radius: 5px; margin-bottom: 10px;">
                <label>時間倍數: </label>
                <input type="range" min="1" max="100" value="1" style="width: 100px;">
                <span>1x</span>
            </div>
            <div style="background: rgba(255,255,255,0.8); padding: 10px; border-radius: 5px;">
                <button id="muteButton" style="padding: 5px 10px;">
                    <span id="muteIcon">🔇</span> 聲音
                </button>
            </div>
        </div>
        <button id="settingsToggle" style="position: fixed; top: 20px; right: 20px; z-index: 101; padding: 10px; background: rgba(255,255,255,0.8); border-radius: 5px; cursor: pointer;">
            ⚙️ 設定
        </button>
    `,
    
    notificationStyle: `
        .mute-notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            z-index: 1000;
            opacity: 0;
            transition: opacity 0.3s ease-in-out;
            text-align: center;
        }
        .mute-notification .en {
            font-size: 0.8em;
            opacity: 0.8;
            display: block;
            margin-top: 4px;
        }
        .mute-notification.show {
            opacity: 1;
        }
    `
};

// 工具函數
export class DefaultsUtils {
    static getDefaultSettings() {
        return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    }
    
    static getDefaultStyles() {
        return DEFAULT_STYLES;
    }
    
    static getDefaultHTMLTemplates() {
        return DEFAULT_HTML_TEMPLATES;
    }
    
    static detectTouchDevice() {
        return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    }
    
    static detectMobile() {
        return window.innerWidth < 768;
    }
}