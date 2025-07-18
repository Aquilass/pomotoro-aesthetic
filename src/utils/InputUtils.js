/**
 * 輸入工具類
 */
export class InputUtils {
    /**
     * 檢測是否為觸控設備
     * @returns {boolean} 是否為觸控設備
     */
    static isTouchDevice() {
        return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    }

    /**
     * 檢測是否為移動設備
     * @param {number} breakpoint - 斷點寬度
     * @returns {boolean} 是否為移動設備
     */
    static isMobile(breakpoint = 768) {
        return window.innerWidth < breakpoint;
    }

    /**
     * 獲取鼠標或觸控點的標準化坐標
     * @param {Event} event - 事件對象
     * @param {HTMLElement} element - 目標元素
     * @returns {Object} 包含x, y的標準化坐標 (-1 到 1)
     */
    static getNormalizedCoordinates(event, element) {
        const rect = element.getBoundingClientRect();
        let clientX, clientY;

        if (event.touches && event.touches.length > 0) {
            // 觸控事件
            clientX = event.touches[0].clientX;
            clientY = event.touches[0].clientY;
        } else {
            // 鼠標事件
            clientX = event.clientX;
            clientY = event.clientY;
        }

        const x = ((clientX - rect.left) / rect.width) * 2 - 1;
        const y = -((clientY - rect.top) / rect.height) * 2 + 1;

        return { x, y };
    }

    /**
     * 獲取相對於窗口的標準化坐標
     * @param {Event} event - 事件對象
     * @returns {Object} 包含x, y的標準化坐標 (-1 到 1)
     */
    static getWindowNormalizedCoordinates(event) {
        let clientX, clientY;

        if (event.touches && event.touches.length > 0) {
            clientX = event.touches[0].clientX;
            clientY = event.touches[0].clientY;
        } else {
            clientX = event.clientX;
            clientY = event.clientY;
        }

        const x = (clientX / window.innerWidth) * 2 - 1;
        const y = -(clientY / window.innerHeight) * 2 + 1;

        return { x, y };
    }

    /**
     * 節流函數
     * @param {Function} func - 要節流的函數
     * @param {number} wait - 等待時間（毫秒）
     * @returns {Function} 節流後的函數
     */
    static throttle(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * 防抖函數
     * @param {Function} func - 要防抖的函數
     * @param {number} wait - 等待時間（毫秒）
     * @returns {Function} 防抖後的函數
     */
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * 創建統一的事件監聽器
     * @param {HTMLElement} element - 目標元素
     * @param {string} eventType - 事件類型 ('start', 'move', 'end')
     * @param {Function} handler - 事件處理函數
     * @param {Object} options - 選項
     */
    static addUnifiedEventListener(element, eventType, handler, options = {}) {
        const isTouchDevice = this.isTouchDevice();
        let events = [];

        switch (eventType) {
            case 'start':
                events = isTouchDevice ? ['touchstart'] : ['mousedown'];
                break;
            case 'move':
                events = isTouchDevice ? ['touchmove'] : ['mousemove'];
                break;
            case 'end':
                events = isTouchDevice ? ['touchend'] : ['mouseup'];
                break;
        }

        events.forEach(event => {
            element.addEventListener(event, handler, options);
        });

        return () => {
            events.forEach(event => {
                element.removeEventListener(event, handler, options);
            });
        };
    }

    /**
     * 檢測雙擊事件
     * @param {Function} callback - 雙擊回調函數
     * @param {number} delay - 雙擊間隔時間（毫秒）
     * @returns {Function} 事件處理函數
     */
    static createDoubleClickHandler(callback, delay = 300) {
        let lastClickTime = 0;
        
        return function(event) {
            const currentTime = Date.now();
            if (currentTime - lastClickTime < delay) {
                callback(event);
                lastClickTime = 0;
            } else {
                lastClickTime = currentTime;
            }
        };
    }

    /**
     * 檢測長按事件
     * @param {Function} callback - 長按回調函數
     * @param {number} duration - 長按持續時間（毫秒）
     * @returns {Object} 包含start和end處理函數的對象
     */
    static createLongPressHandler(callback, duration = 500) {
        let pressTimer;
        
        return {
            start: function(event) {
                pressTimer = setTimeout(() => {
                    callback(event);
                }, duration);
            },
            end: function() {
                clearTimeout(pressTimer);
            }
        };
    }

    /**
     * 獲取滾輪事件的標準化數據
     * @param {WheelEvent} event - 滾輪事件
     * @returns {Object} 包含deltaX, deltaY的標準化數據
     */
    static getNormalizedWheelData(event) {
        let deltaX = event.deltaX;
        let deltaY = event.deltaY;

        // 標準化不同瀏覽器的滾輪數據
        if (event.deltaMode === 1) {
            // DOM_DELTA_LINE
            deltaX *= 40;
            deltaY *= 40;
        } else if (event.deltaMode === 2) {
            // DOM_DELTA_PAGE
            deltaX *= 800;
            deltaY *= 800;
        }

        return { deltaX, deltaY };
    }

    /**
     * 阻止默認行為並停止事件傳播
     * @param {Event} event - 事件對象
     */
    static preventDefault(event) {
        if (event.preventDefault) {
            event.preventDefault();
        }
        if (event.stopPropagation) {
            event.stopPropagation();
        }
    }

    /**
     * 檢測鍵盤修飾鍵
     * @param {KeyboardEvent} event - 鍵盤事件
     * @returns {Object} 包含各修飾鍵狀態的對象
     */
    static getModifierKeys(event) {
        return {
            ctrl: event.ctrlKey,
            alt: event.altKey,
            shift: event.shiftKey,
            meta: event.metaKey
        };
    }
}