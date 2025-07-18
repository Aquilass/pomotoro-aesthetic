import { stateManager } from '../core/StateManager.js';
import { eventManager, EVENTS } from '../core/EventManager.js';
import { COLOR_THEMES, DEFAULT_THEME, ThemeUtils } from '../config/themes.js';

/**
 * 主題系統 - 管理主題切換和顏色配置
 */
export class ThemeSystem {
    constructor() {
        this.currentTheme = DEFAULT_THEME;
        this.themeObjects = new Map(); // 儲存需要更新顏色的3D物件
        
        this.setupEventListeners();
        this.init();
    }

    /**
     * 初始化主題系統
     */
    init() {
        const savedTheme = stateManager.get('theme.current');
        if (savedTheme && COLOR_THEMES[savedTheme]) {
            this.currentTheme = savedTheme;
        }
        
        // 應用初始主題
        this.applyTheme(this.currentTheme);
    }

    /**
     * 設置事件監聽器
     */
    setupEventListeners() {
        // 監聽主題變更事件
        eventManager.on(EVENTS.THEME_CHANGE, (data) => {
            this.changeTheme(data.theme);
        });

        // 監聽狀態變更
        stateManager.watch('theme.current', (newTheme) => {
            if (newTheme !== this.currentTheme) {
                this.applyTheme(newTheme);
            }
        });
    }

    /**
     * 切換主題
     * @param {string} themeName - 主題名稱
     */
    changeTheme(themeName) {
        if (!COLOR_THEMES[themeName]) {
            console.warn(`Theme "${themeName}" not found`);
            return;
        }

        this.currentTheme = themeName;
        stateManager.set('theme.current', themeName);
        this.applyTheme(themeName);
    }

    /**
     * 應用主題
     * @param {string} themeName - 主題名稱
     */
    applyTheme(themeName) {
        const theme = ThemeUtils.getTheme(themeName);
        
        if (!theme) {
            console.error(`Failed to apply theme: ${themeName}`);
            return;
        }

        // 更新場景背景色
        this.updateSceneBackground(theme.SCHEME.BACKGROUND);
        
        // 更新所有註冊的3D物件
        this.updateThemeObjects(theme);
        
        // 更新UI樣式
        this.updateUIStyles(theme);
        
        // 發布主題應用事件
        eventManager.emit(EVENTS.THEME_APPLY, {
            theme: themeName,
            colors: theme
        });
    }

    /**
     * 註冊需要主題更新的3D物件
     * @param {string} name - 物件名稱
     * @param {Object} object - 3D物件
     * @param {string} colorProperty - 顏色屬性名稱
     */
    registerThemeObject(name, object, colorProperty) {
        if (!this.themeObjects.has(name)) {
            this.themeObjects.set(name, []);
        }
        
        this.themeObjects.get(name).push({
            object,
            colorProperty
        });
    }

    /**
     * 取消註冊3D物件
     * @param {string} name - 物件名稱
     */
    unregisterThemeObject(name) {
        this.themeObjects.delete(name);
    }

    /**
     * 更新場景背景色
     * @param {number} color - 背景色
     */
    updateSceneBackground(color) {
        eventManager.emit('scene:background:update', { color });
    }

    /**
     * 更新主題物件
     * @param {Object} theme - 主題配置
     */
    updateThemeObjects(theme) {
        // 更新計時器主體
        if (this.themeObjects.has('timerBody')) {
            this.themeObjects.get('timerBody').forEach(item => {
                if (item.object && item.object.material) {
                    item.object.material.color.setHex(theme.SCHEME.BOX);
                }
            });
        }

        // 更新表盤
        if (this.themeObjects.has('dialFace')) {
            this.themeObjects.get('dialFace').forEach(item => {
                if (item.object && item.object.material) {
                    item.object.material.color.setHex(theme.SCHEME.FACE);
                }
            });
        }

        // 更新指針
        if (this.themeObjects.has('hand')) {
            this.themeObjects.get('hand').forEach(item => {
                if (item.object && item.object.material) {
                    item.object.material.color.setHex(theme.SCHEME.HAND);
                }
            });
        }

        // 更新中心旋鈕
        if (this.themeObjects.has('centerKnob')) {
            this.themeObjects.get('centerKnob').forEach(item => {
                if (item.object && item.object.material) {
                    item.object.material.color.setHex(theme.SCHEME.CENTER_KNOB);
                }
            });
        }

        // 更新背景環
        if (this.themeObjects.has('backgroundRing')) {
            this.themeObjects.get('backgroundRing').forEach(item => {
                if (item.object && item.object.material) {
                    item.object.material.color.setHex(theme.SCHEME.BACKGROUND_RING);
                }
            });
        }

        // 更新進度條
        if (this.themeObjects.has('progressSegments')) {
            this.themeObjects.get('progressSegments').forEach(item => {
                if (item.object && item.object.material) {
                    item.object.material.color.setHex(theme.SCHEME.PROGRESS);
                }
            });
        }

        // 更新刻度和數字
        this.updateTicksAndNumbers(theme);
    }

    /**
     * 更新刻度和數字顏色
     * @param {Object} theme - 主題配置
     */
    updateTicksAndNumbers(theme) {
        // 這裡需要重新生成文字紋理
        eventManager.emit('scene:ticks:update', {
            color: theme.TIMER.CSS
        });

        eventManager.emit('scene:numbers:update', {
            color: theme.TIMER.CSS
        });
    }

    /**
     * 更新UI樣式
     * @param {Object} theme - 主題配置
     */
    updateUIStyles(theme) {
        // 更新自定義文字顏色
        eventManager.emit('ui:customtext:update', {
            color: theme.TIMER.CSS
        });

        // 更新其他UI元素
        eventManager.emit('ui:theme:update', {
            theme: theme
        });
    }

    /**
     * 獲取當前主題
     * @returns {string} 當前主題名稱
     */
    getCurrentTheme() {
        return this.currentTheme;
    }

    /**
     * 獲取主題配置
     * @param {string} themeName - 主題名稱
     * @returns {Object} 主題配置
     */
    getThemeConfig(themeName) {
        return ThemeUtils.getTheme(themeName);
    }

    /**
     * 獲取當前主題配置
     * @returns {Object} 當前主題配置
     */
    getCurrentThemeConfig() {
        return this.getThemeConfig(this.currentTheme);
    }

    /**
     * 獲取所有可用主題
     * @returns {string[]} 主題名稱數組
     */
    getAvailableThemes() {
        return ThemeUtils.getAllThemes();
    }

    /**
     * 獲取主題顏色
     * @param {string} colorKey - 顏色鍵名
     * @param {string} themeName - 主題名稱（可選）
     * @returns {number} 顏色值
     */
    getThemeColor(colorKey, themeName) {
        const theme = themeName ? this.getThemeConfig(themeName) : this.getCurrentThemeConfig();
        
        if (!theme) return 0xffffff;
        
        // 支援嵌套屬性訪問
        const keys = colorKey.split('.');
        let color = theme;
        
        for (const key of keys) {
            if (color && color[key] !== undefined) {
                color = color[key];
            } else {
                return 0xffffff;
            }
        }
        
        return color;
    }

    /**
     * 獲取按鈕顏色
     * @param {string} buttonType - 按鈕類型
     * @param {string} state - 狀態（BASE, EMISSIVE等）
     * @returns {number} 顏色值
     */
    getButtonColor(buttonType, state = 'BASE') {
        const buttonColors = ThemeUtils.getButtonColors();
        return buttonColors[buttonType] && buttonColors[buttonType][state] 
            ? buttonColors[buttonType][state] 
            : 0xffffff;
    }

    /**
     * 獲取環形顏色
     * @param {string} state - 狀態（BASE, HOVER）
     * @returns {number} 顏色值
     */
    getRingColor(state = 'BASE') {
        const ringColors = ThemeUtils.getRingColors();
        return ringColors[state] || 0xffffff;
    }

    /**
     * 創建主題選擇器HTML
     * @returns {string} HTML字符串
     */
    createThemeSelector() {
        const themes = this.getAvailableThemes();
        const options = themes.map(theme => 
            `<option value="${theme}" ${theme === this.currentTheme ? 'selected' : ''}>${this.getThemeDisplayName(theme)}</option>`
        ).join('');
        
        return `<select id="themeSelect">${options}</select>`;
    }

    /**
     * 獲取主題顯示名稱
     * @param {string} themeName - 主題名稱
     * @returns {string} 顯示名稱
     */
    getThemeDisplayName(themeName) {
        const displayNames = {
            'GREEN': '綠色主題',
            'BLUE': '藍色主題',
            'DARK': '深色主題'
        };
        
        return displayNames[themeName] || themeName;
    }

    /**
     * 預覽主題（不保存）
     * @param {string} themeName - 主題名稱
     */
    previewTheme(themeName) {
        this.applyTheme(themeName);
        // 不更新狀態管理器中的主題
    }

    /**
     * 確認主題更改
     * @param {string} themeName - 主題名稱
     */
    confirmThemeChange(themeName) {
        this.changeTheme(themeName);
    }

    /**
     * 銷毀主題系統
     */
    destroy() {
        this.themeObjects.clear();
    }
}

// 創建全局主題系統實例
export const themeSystem = new ThemeSystem();