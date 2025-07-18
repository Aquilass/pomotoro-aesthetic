import { DEFAULT_SETTINGS } from '../config/defaults.js';
import { eventManager, EVENTS } from './EventManager.js';

/**
 * 狀態管理器 - 管理應用程式狀態
 */
export class StateManager {
    constructor() {
        this.state = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
        this.previousState = null;
        this.listeners = new Map();
        this.history = [];
        this.maxHistorySize = 50;
    }

    /**
     * 獲取狀態
     * @param {string} path - 狀態路徑 (例: 'timer.duration')
     * @returns {any} 狀態值
     */
    get(path) {
        if (!path) return this.state;
        
        return path.split('.').reduce((current, key) => {
            return current && current[key] !== undefined ? current[key] : undefined;
        }, this.state);
    }

    /**
     * 設置狀態
     * @param {string} path - 狀態路徑
     * @param {any} value - 新值
     */
    set(path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();
        const target = keys.reduce((current, key) => {
            if (!current[key]) current[key] = {};
            return current[key];
        }, this.state);
        
        const oldValue = target[lastKey];
        
        // 如果值沒有改變，不進行更新
        if (oldValue === value) {
            return;
        }
        
        // 保存當前狀態到歷史記錄
        this.saveToHistory();
        
        target[lastKey] = value;
        
        // 通知監聽器
        this.notifyListeners(path, value, oldValue);
        
        // 發布狀態變更事件
        eventManager.emit('state:change', {
            path,
            value,
            oldValue,
            state: this.state
        });
    }

    /**
     * 批量更新狀態
     * @param {Object} updates - 更新對象
     */
    update(updates) {
        let hasChanges = false;
        const changedPaths = [];
        
        // 先檢查是否有實際變化
        Object.entries(updates).forEach(([path, value]) => {
            const currentValue = this.get(path);
            if (currentValue !== value) {
                hasChanges = true;
                changedPaths.push(path);
            }
        });
        
        // 如果沒有變化，直接返回
        if (!hasChanges) {
            return;
        }
        
        this.saveToHistory();
        
        changedPaths.forEach(path => {
            const value = updates[path];
            const keys = path.split('.');
            const lastKey = keys.pop();
            const target = keys.reduce((current, key) => {
                if (!current[key]) current[key] = {};
                return current[key];
            }, this.state);
            
            const oldValue = target[lastKey];
            target[lastKey] = value;
            
            this.notifyListeners(path, value, oldValue);
        });
        
        eventManager.emit('state:batch_update', { updates, state: this.state });
    }

    /**
     * 監聽狀態變更
     * @param {string} path - 狀態路徑
     * @param {Function} callback - 回調函數
     */
    watch(path, callback) {
        if (!this.listeners.has(path)) {
            this.listeners.set(path, []);
        }
        this.listeners.get(path).push(callback);
    }

    /**
     * 取消監聽
     * @param {string} path - 狀態路徑
     * @param {Function} callback - 回調函數
     */
    unwatch(path, callback) {
        if (!this.listeners.has(path)) return;
        
        const listeners = this.listeners.get(path);
        const index = listeners.indexOf(callback);
        
        if (index !== -1) {
            listeners.splice(index, 1);
        }
        
        if (listeners.length === 0) {
            this.listeners.delete(path);
        }
    }

    /**
     * 通知監聽器
     * @param {string} path - 狀態路徑
     * @param {any} newValue - 新值
     * @param {any} oldValue - 舊值
     */
    notifyListeners(path, newValue, oldValue) {
        if (this.listeners.has(path)) {
            this.listeners.get(path).forEach(callback => {
                try {
                    callback(newValue, oldValue, path);
                } catch (error) {
                    console.error(`Error in state listener for ${path}:`, error);
                }
            });
        }
    }

    /**
     * 重置狀態
     */
    reset() {
        this.saveToHistory();
        this.state = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
        eventManager.emit('state:reset', { state: this.state });
    }

    /**
     * 保存到歷史記錄
     */
    saveToHistory() {
        this.history.push(JSON.parse(JSON.stringify(this.state)));
        
        if (this.history.length > this.maxHistorySize) {
            this.history.shift();
        }
    }

    /**
     * 撤銷上一個操作
     */
    undo() {
        if (this.history.length === 0) return false;
        
        const previousState = this.history.pop();
        this.state = previousState;
        
        eventManager.emit('state:undo', { state: this.state });
        return true;
    }

    /**
     * 獲取計時器狀態
     */
    getTimerState() {
        return {
            duration: this.get('timer.duration'),
            currentTime: this.get('timer.currentTime'),
            isRunning: this.get('timer.isRunning'),
            timeScale: this.get('timer.timeScale')
        };
    }

    /**
     * 更新計時器狀態
     * @param {Object} timerState - 計時器狀態
     */
    updateTimerState(timerState) {
        const updates = {};
        Object.entries(timerState).forEach(([key, value]) => {
            updates[`timer.${key}`] = value;
        });
        this.update(updates);
    }

    /**
     * 獲取音效狀態
     */
    getAudioState() {
        return {
            tickSound: this.get('sound.tickSound'),
            alarmSound: this.get('sound.alarmSound')
        };
    }

    /**
     * 更新音效狀態
     * @param {Object} audioState - 音效狀態
     */
    updateAudioState(audioState) {
        const updates = {};
        Object.entries(audioState).forEach(([key, value]) => {
            updates[`sound.${key}`] = value;
        });
        this.update(updates);
    }

    /**
     * 獲取UI狀態
     */
    getUIState() {
        return {
            customText: this.get('ui.customText'),
            settingsPanelVisible: this.get('ui.settingsPanelVisible'),
            isTouchDevice: this.get('ui.isTouchDevice')
        };
    }

    /**
     * 更新UI狀態
     * @param {Object} uiState - UI狀態
     */
    updateUIState(uiState) {
        const updates = {};
        Object.entries(uiState).forEach(([key, value]) => {
            updates[`ui.${key}`] = value;
        });
        this.update(updates);
    }

    /**
     * 獲取主題狀態
     */
    getThemeState() {
        return {
            current: this.get('theme.current')
        };
    }

    /**
     * 更新主題狀態
     * @param {string} theme - 主題名稱
     */
    updateThemeState(theme) {
        this.set('theme.current', theme);
    }

    /**
     * 獲取相機狀態
     */
    getCameraState() {
        return {
            position: this.get('camera.position'),
            rotation: this.get('camera.rotation')
        };
    }

    /**
     * 更新相機狀態
     * @param {Object} cameraState - 相機狀態
     */
    updateCameraState(cameraState) {
        const updates = {};
        Object.entries(cameraState).forEach(([key, value]) => {
            updates[`camera.${key}`] = value;
        });
        this.update(updates);
    }

    /**
     * 序列化狀態
     * @returns {string} JSON字符串
     */
    serialize() {
        return JSON.stringify(this.state);
    }

    /**
     * 反序列化狀態
     * @param {string} jsonString - JSON字符串
     */
    deserialize(jsonString) {
        try {
            this.saveToHistory();
            this.state = JSON.parse(jsonString);
            eventManager.emit('state:deserialize', { state: this.state });
        } catch (error) {
            console.error('Failed to deserialize state:', error);
        }
    }
}

// 創建全局狀態管理器實例
export const stateManager = new StateManager();