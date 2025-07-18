import { eventManager, EVENTS } from '../core/EventManager.js';
import { stateManager } from '../core/StateManager.js';
import { MathUtils } from '../utils/MathUtils.js';

/**
 * 時間顯示UI組件
 */
export class TimeDisplay {
    constructor() {
        this.container = null;
        this.timeElement = null;
        this.currentTime = 25 * 60; // 預設25分鐘
        
        this.init();
        this.setupEventListeners();
    }

    /**
     * 初始化時間顯示
     */
    init() {
        this.createTimeDisplay();
        this.updateDisplay();
    }

    /**
     * 創建時間顯示元素
     */
    createTimeDisplay() {
        this.container = document.createElement('div');
        this.container.style.cssText = `
            position: fixed;
            top: 20px;
            left: 20px;
            background: rgba(255, 255, 255, 0.9);
            padding: 15px 20px;
            border-radius: 10px;
            font-family: 'Arial', sans-serif;
            font-size: 32px;
            font-weight: bold;
            color: #333;
            z-index: 1000;
            min-width: 120px;
            text-align: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        `;

        this.timeElement = document.createElement('div');
        this.container.appendChild(this.timeElement);
        
        document.body.appendChild(this.container);
    }

    /**
     * 設置事件監聽器
     */
    setupEventListeners() {
        // 監聽計時器更新
        eventManager.on(EVENTS.TIMER_TICK, (data) => {
            this.currentTime = data.currentTime;
            this.updateDisplay();
        });

        // 監聽計時器重置
        eventManager.on(EVENTS.TIMER_RESET, (data) => {
            this.currentTime = data.currentTime;
            this.updateDisplay();
        });

        // 監聽狀態變更
        stateManager.watch('timer.currentTime', (currentTime) => {
            this.currentTime = currentTime;
            this.updateDisplay();
        });

        // 監聽計時器完成
        eventManager.on(EVENTS.TIMER_COMPLETE, () => {
            this.updateDisplay();
            this.showCompletionEffect();
        });
    }

    /**
     * 更新顯示
     */
    updateDisplay() {
        if (this.timeElement) {
            const formattedTime = MathUtils.formatTime(this.currentTime);
            this.timeElement.textContent = formattedTime;
            
            // 根據時間變化顏色
            if (this.currentTime <= 0) {
                this.timeElement.style.color = '#ff4444';
            } else if (this.currentTime <= 300) { // 5分鐘內
                this.timeElement.style.color = '#ff8800';
            } else {
                this.timeElement.style.color = '#333';
            }
        }
    }

    /**
     * 顯示完成效果
     */
    showCompletionEffect() {
        if (this.container) {
            this.container.style.animation = 'pulse 0.5s ease-in-out infinite alternate';
            
            // 添加脈衝動畫
            const style = document.createElement('style');
            style.textContent = `
                @keyframes pulse {
                    0% { transform: scale(1); opacity: 1; }
                    100% { transform: scale(1.1); opacity: 0.8; }
                }
            `;
            document.head.appendChild(style);
            
            // 10秒後停止動畫
            setTimeout(() => {
                this.container.style.animation = '';
            }, 10000);
        }
    }

    /**
     * 設置可見性
     */
    setVisible(visible) {
        if (this.container) {
            this.container.style.display = visible ? 'block' : 'none';
        }
    }

    /**
     * 銷毀時間顯示
     */
    destroy() {
        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
        this.container = null;
        this.timeElement = null;
    }
}

export function createTimeDisplay() {
    return new TimeDisplay();
}