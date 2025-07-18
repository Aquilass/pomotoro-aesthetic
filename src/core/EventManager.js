/**
 * 事件管理器 - 實現發布訂閱模式
 */
export class EventManager {
    constructor() {
        this.events = new Map();
        this.middlewares = [];
    }

    /**
     * 訂閱事件
     * @param {string} eventType - 事件類型
     * @param {Function} handler - 事件處理函數
     * @param {Object} options - 選項
     */
    on(eventType, handler, options = {}) {
        if (!this.events.has(eventType)) {
            this.events.set(eventType, []);
        }

        const listeners = this.events.get(eventType);
        listeners.push({
            handler,
            once: options.once || false,
            priority: options.priority || 0,
            context: options.context || null
        });

        // 按優先級排序
        listeners.sort((a, b) => b.priority - a.priority);
    }

    /**
     * 取消訂閱事件
     * @param {string} eventType - 事件類型
     * @param {Function} handler - 事件處理函數
     */
    off(eventType, handler) {
        if (!this.events.has(eventType)) {
            return;
        }

        const listeners = this.events.get(eventType);
        const index = listeners.findIndex(listener => listener.handler === handler);
        
        if (index !== -1) {
            listeners.splice(index, 1);
        }

        if (listeners.length === 0) {
            this.events.delete(eventType);
        }
    }

    /**
     * 一次性訂閱事件
     * @param {string} eventType - 事件類型
     * @param {Function} handler - 事件處理函數
     */
    once(eventType, handler) {
        this.on(eventType, handler, { once: true });
    }

    /**
     * 發布事件
     * @param {string} eventType - 事件類型
     * @param {any} data - 事件數據
     */
    emit(eventType, data) {
        // 處理中間件
        const processedData = this.processMiddlewares(eventType, data);
        
        if (!this.events.has(eventType)) {
            return;
        }

        const listeners = this.events.get(eventType);
        const toRemove = [];

        listeners.forEach((listener, index) => {
            try {
                if (listener.context) {
                    listener.handler.call(listener.context, processedData);
                } else {
                    listener.handler(processedData);
                }

                if (listener.once) {
                    toRemove.push(index);
                }
            } catch (error) {
                console.error(`Error in event handler for ${eventType}:`, error);
            }
        });

        // 移除一次性監聽器
        toRemove.reverse().forEach(index => {
            listeners.splice(index, 1);
        });
    }

    /**
     * 添加中間件
     * @param {Function} middleware - 中間件函數
     */
    use(middleware) {
        this.middlewares.push(middleware);
    }

    /**
     * 處理中間件
     * @param {string} eventType - 事件類型
     * @param {any} data - 事件數據
     * @returns {any} 處理後的數據
     */
    processMiddlewares(eventType, data) {
        return this.middlewares.reduce((processedData, middleware) => {
            return middleware(eventType, processedData);
        }, data);
    }

    /**
     * 移除所有監聽器
     */
    removeAllListeners() {
        this.events.clear();
    }

    /**
     * 獲取事件監聽器數量
     * @param {string} eventType - 事件類型
     * @returns {number} 監聽器數量
     */
    listenerCount(eventType) {
        return this.events.has(eventType) ? this.events.get(eventType).length : 0;
    }

    /**
     * 獲取所有事件類型
     * @returns {string[]} 事件類型數組
     */
    eventNames() {
        return Array.from(this.events.keys());
    }
}

// 預定義事件類型
export const EVENTS = {
    // 計時器事件
    TIMER_START: 'timer:start',
    TIMER_STOP: 'timer:stop',
    TIMER_PAUSE: 'timer:pause',
    TIMER_RESUME: 'timer:resume',
    TIMER_RESET: 'timer:reset',
    TIMER_COMPLETE: 'timer:complete',
    TIMER_TICK: 'timer:tick',
    TIMER_UPDATE: 'timer:update',

    // 按鈕事件
    BUTTON_GREEN_CLICK: 'button:green:click',
    BUTTON_ORANGE_CLICK: 'button:orange:click',
    BUTTON_BACK_CLICK: 'button:back:click',
    BUTTON_PRESS: 'button:press',
    BUTTON_RELEASE: 'button:release',

    // 音效事件
    AUDIO_TICK: 'audio:tick',
    AUDIO_ALARM: 'audio:alarm',
    AUDIO_MUTE: 'audio:mute',
    AUDIO_UNMUTE: 'audio:unmute',

    // UI事件
    UI_SETTINGS_OPEN: 'ui:settings:open',
    UI_SETTINGS_CLOSE: 'ui:settings:close',
    UI_THEME_CHANGE: 'ui:theme:change',
    UI_TIME_DISPLAY_UPDATE: 'ui:time:display:update',
    UI_NOTIFICATION_SHOW: 'ui:notification:show',

    // 3D場景事件
    SCENE_CAMERA_MOVE: 'scene:camera:move',
    SCENE_RENDER: 'scene:render',
    SCENE_RESIZE: 'scene:resize',
    SCENE_INTERACTION: 'scene:interaction',

    // 拖拽事件
    DRAG_START: 'drag:start',
    DRAG_MOVE: 'drag:move',
    DRAG_END: 'drag:end',
    RING_HOVER: 'ring:hover',
    RING_CLICK: 'ring:click',

    // 系統事件
    SYSTEM_READY: 'system:ready',
    SYSTEM_ERROR: 'system:error',
    SYSTEM_RESIZE: 'system:resize',

    // 主題事件
    THEME_APPLY: 'theme:apply',
    THEME_CHANGE: 'theme:change',

    // 閃爍效果事件
    FLASH_START: 'flash:start',
    FLASH_STOP: 'flash:stop'
};

// 創建全局事件管理器實例
export const eventManager = new EventManager();