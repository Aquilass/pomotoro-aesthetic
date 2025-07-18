import { stateManager } from '../core/StateManager.js';
import { eventManager, EVENTS } from '../core/EventManager.js';
import { TIMER_CONFIG } from '../config/constants.js';
import { MathUtils } from '../utils/MathUtils.js';

/**
 * 計時器系統 - 管理計時器邏輯
 */
export class TimerSystem {
    constructor() {
        this.lastTime = 0;
        this.animationId = null;
        this.tickControl = {
            lastTickTime: 0,
            nextTickTime: 0,
            interval: TIMER_CONFIG.UPDATE_INTERVAL
        };
        
        this.setupEventListeners();
        this.init();
    }

    /**
     * 初始化計時器系統
     */
    init() {
        const timerState = stateManager.getTimerState();
        this.updateTimerDisplay(timerState.currentTime);
    }

    /**
     * 設置事件監聽器
     */
    setupEventListeners() {
        // 監聽計時器狀態變更
        stateManager.watch('timer.isRunning', (isRunning, oldValue) => {
            if (isRunning && !oldValue) {
                this.start();
            } else if (!isRunning && oldValue) {
                this.stop();
            }
        });

        stateManager.watch('timer.currentTime', (currentTime) => {
            this.updateTimerDisplay(currentTime);
            
            // 檢查是否時間到了
            if (currentTime <= 0) {
                this.onTimerComplete();
            }
        });

        stateManager.watch('timer.duration', (duration) => {
            this.resetTimer(duration);
        });
    }

    /**
     * 開始計時
     */
    start() {
        if (!this.animationId) {
            this.lastTime = Date.now();
            this.tickControl.nextTickTime = 0;
            this.animate();
            eventManager.emit(EVENTS.TIMER_START, {
                duration: stateManager.get('timer.duration'),
                currentTime: stateManager.get('timer.currentTime')
            });
        }
    }

    /**
     * 停止計時
     */
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
            eventManager.emit(EVENTS.TIMER_STOP, {
                currentTime: stateManager.get('timer.currentTime')
            });
        }
    }

    /**
     * 暫停計時
     */
    pause() {
        stateManager.set('timer.isRunning', false);
        eventManager.emit(EVENTS.TIMER_PAUSE, {
            currentTime: stateManager.get('timer.currentTime')
        });
    }

    /**
     * 繼續計時
     */
    resume() {
        const currentTime = stateManager.get('timer.currentTime');
        if (currentTime > 0) {
            stateManager.set('timer.isRunning', true);
            eventManager.emit(EVENTS.TIMER_RESUME, {
                currentTime: currentTime
            });
        }
    }

    /**
     * 重置計時器
     * @param {number} duration - 持續時間（秒）
     */
    resetTimer(duration) {
        this.stop();
        
        const newDuration = duration || stateManager.get('timer.duration');
        stateManager.update({
            'timer.duration': newDuration,
            'timer.currentTime': newDuration,
            'timer.isRunning': false
        });

        // 重置狀態
        stateManager.update({
            'state.isInitialState': true,
            'state.isFlashing': false,
            'state.flashStartTime': 0,
            'state.buttonStates.orange': false
        });

        this.tickControl.nextTickTime = 0;
        
        eventManager.emit(EVENTS.TIMER_RESET, {
            duration: newDuration,
            currentTime: newDuration
        });
    }

    /**
     * 設置計時器時間
     * @param {number} duration - 持續時間（秒）
     */
    setDuration(duration) {
        const clampedDuration = MathUtils.clamp(duration, 60, TIMER_CONFIG.MAX_DURATION);
        this.resetTimer(clampedDuration);
    }

    /**
     * 設置時間（分鐘）
     * @param {number} minutes - 分鐘數
     */
    setMinutes(minutes) {
        const seconds = minutes * 60;
        this.setDuration(seconds);
    }

    /**
     * 動畫循環
     */
    animate() {
        const now = Date.now();
        const delta = now - this.lastTime;
        
        if (delta >= TIMER_CONFIG.UPDATE_INTERVAL) {
            this.lastTime = now - (delta % TIMER_CONFIG.UPDATE_INTERVAL);
            
            const timeScale = stateManager.get('timer.timeScale');
            const timeDecrement = (TIMER_CONFIG.UPDATE_INTERVAL / 1000) * timeScale;
            const currentTime = stateManager.get('timer.currentTime');
            const newTime = Math.max(0, currentTime - timeDecrement);
            
            stateManager.set('timer.currentTime', newTime);
            
            // 發布計時器更新事件
            eventManager.emit(EVENTS.TIMER_TICK, {
                currentTime: newTime,
                duration: stateManager.get('timer.duration'),
                progress: MathUtils.calculateProgress(newTime, stateManager.get('timer.duration'))
            });

            // 播放滴答聲
            if (newTime > 0) {
                this.playTick();
            }
        }
        
        if (stateManager.get('timer.isRunning')) {
            this.animationId = requestAnimationFrame(() => this.animate());
        }
    }

    /**
     * 播放滴答聲
     */
    playTick() {
        const now = Date.now();
        if (now >= this.tickControl.nextTickTime) {
            eventManager.emit(EVENTS.AUDIO_TICK);
            this.tickControl.nextTickTime = now + this.tickControl.interval;
        }
    }

    /**
     * 計時器完成處理
     */
    onTimerComplete() {
        this.stop();
        
        // 設置閃爍狀態
        stateManager.update({
            'state.isFlashing': true,
            'state.flashStartTime': Date.now()
        });
        
        // 發布計時器完成事件
        eventManager.emit(EVENTS.TIMER_COMPLETE, {
            duration: stateManager.get('timer.duration')
        });
        
        // 播放警報聲
        eventManager.emit(EVENTS.AUDIO_ALARM);
        
        // 開始閃爍效果
        eventManager.emit(EVENTS.FLASH_START);
    }

    /**
     * 更新時間顯示
     * @param {number} currentTime - 當前時間（秒）
     */
    updateTimerDisplay(currentTime) {
        const formattedTime = MathUtils.formatTime(currentTime);
        eventManager.emit(EVENTS.UI_TIME_DISPLAY_UPDATE, {
            formattedTime: formattedTime,
            currentTime: currentTime
        });
    }

    /**
     * 切換計時器狀態
     */
    toggle() {
        const isRunning = stateManager.get('timer.isRunning');
        const currentTime = stateManager.get('timer.currentTime');
        
        if (isRunning) {
            this.pause();
        } else if (currentTime > 0) {
            this.resume();
        }
    }

    /**
     * 獲取當前進度
     * @returns {number} 進度百分比 (0-1)
     */
    getProgress() {
        const currentTime = stateManager.get('timer.currentTime');
        const duration = stateManager.get('timer.duration');
        return MathUtils.calculateProgress(currentTime, duration);
    }

    /**
     * 獲取剩餘時間
     * @returns {number} 剩餘時間（秒）
     */
    getRemainingTime() {
        return stateManager.get('timer.currentTime');
    }

    /**
     * 獲取總時間
     * @returns {number} 總時間（秒）
     */
    getTotalTime() {
        return stateManager.get('timer.duration');
    }

    /**
     * 是否正在運行
     * @returns {boolean} 是否正在運行
     */
    isRunning() {
        return stateManager.get('timer.isRunning');
    }

    /**
     * 設置時間倍速
     * @param {number} scale - 時間倍速
     */
    setTimeScale(scale) {
        const clampedScale = MathUtils.clamp(scale, 1, 100);
        stateManager.set('timer.timeScale', clampedScale);
    }

    /**
     * 獲取時間倍速
     * @returns {number} 時間倍速
     */
    getTimeScale() {
        return stateManager.get('timer.timeScale');
    }

    /**
     * 獲取計時器狀態
     * @returns {Object} 計時器狀態
     */
    getTimerState() {
        return stateManager.getTimerState();
    }

    /**
     * 銷毀計時器系統
     */
    destroy() {
        this.stop();
        // 清理事件監聽器
        stateManager.listeners.clear();
    }
}

// 創建全局計時器系統實例
export const timerSystem = new TimerSystem();