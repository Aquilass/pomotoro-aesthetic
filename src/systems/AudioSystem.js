import { stateManager } from '../core/StateManager.js';
import { eventManager, EVENTS } from '../core/EventManager.js';
import { SOUND_CONFIG } from '../config/constants.js';

/**
 * 音效系統 - 管理所有音效功能
 */
export class AudioSystem {
    constructor() {
        this.audioContext = null;
        this.currentAlarmNodes = [];
        this.isContextInitialized = false;
        
        this.initAudioContext();
        this.setupEventListeners();
    }

    /**
     * 初始化音效上下文
     */
    async initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // 處理瀏覽器自動播放策略
            if (this.audioContext.state === 'suspended') {
                // 等待用戶交互後再啟動
                document.addEventListener('click', this.resumeAudioContext.bind(this), { once: true });
                document.addEventListener('touchstart', this.resumeAudioContext.bind(this), { once: true });
            } else {
                this.isContextInitialized = true;
            }
        } catch (error) {
            console.error('Failed to initialize audio context:', error);
        }
    }

    /**
     * 恢復音效上下文
     */
    async resumeAudioContext() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            try {
                await this.audioContext.resume();
                this.isContextInitialized = true;
            } catch (error) {
                console.error('Failed to resume audio context:', error);
            }
        }
    }

    /**
     * 設置事件監聽器
     */
    setupEventListeners() {
        // 監聽音效相關事件
        eventManager.on(EVENTS.AUDIO_TICK, () => {
            this.playTickSound();
        });

        eventManager.on(EVENTS.AUDIO_ALARM, () => {
            this.playAlarmSound();
        });

        eventManager.on(EVENTS.AUDIO_MUTE, () => {
            this.muteAlarmSound();
        });

        eventManager.on(EVENTS.AUDIO_UNMUTE, () => {
            this.unmuteAlarmSound();
        });

        // 監聽計時器完成事件
        eventManager.on(EVENTS.TIMER_COMPLETE, () => {
            this.stopAlarmSound();
        });

        // 監聽按鈕事件來停止音效
        eventManager.on(EVENTS.BUTTON_GREEN_CLICK, () => {
            this.stopAlarmSound();
        });

        eventManager.on(EVENTS.BUTTON_ORANGE_CLICK, () => {
            this.stopAlarmSound();
        });

        eventManager.on(EVENTS.BUTTON_BACK_CLICK, () => {
            this.toggleAlarmMute();
        });

        // 監聽拖拽事件來停止音效
        eventManager.on(EVENTS.DRAG_START, () => {
            this.stopAlarmSound();
        });
    }

    /**
     * 播放滴答聲
     */
    playTickSound() {
        if (!this.canPlaySound('tickSound')) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = SOUND_CONFIG.TICK.frequency;
            gainNode.gain.value = 0.05;
            
            gainNode.gain.exponentialRampToValueAtTime(
                0.01,
                this.audioContext.currentTime + SOUND_CONFIG.TICK.duration
            );
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + SOUND_CONFIG.TICK.duration);
            
        } catch (error) {
            console.error('Failed to play tick sound:', error);
        }
    }

    /**
     * 播放警報聲
     */
    playAlarmSound() {
        if (!this.canPlaySound('alarmSound')) return;

        // 停止現有的警報聲
        this.stopAlarmSound();

        try {
            let startTime = this.audioContext.currentTime;
            const endTime = startTime + (SOUND_CONFIG.ALARM.totalDuration / 1000);
            
            // 計算需要重複次數以達到設定的持續時間
            const cycleTime = SOUND_CONFIG.ALARM.interval * 2;
            const cycles = Math.ceil((SOUND_CONFIG.ALARM.totalDuration / 1000) / cycleTime);
            
            for (let i = 0; i < cycles; i++) {
                SOUND_CONFIG.ALARM.frequencies.forEach((freq, index) => {
                    const oscillator = this.audioContext.createOscillator();
                    const gainNode = this.audioContext.createGain();
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(this.audioContext.destination);
                    
                    oscillator.frequency.value = freq;
                    gainNode.gain.value = 0.2;
                    
                    const time = startTime + (i * cycleTime) + (index * SOUND_CONFIG.ALARM.interval);
                    
                    if (time < endTime) {
                        gainNode.gain.setValueAtTime(0, time);
                        gainNode.gain.linearRampToValueAtTime(0.2, time + 0.01);
                        gainNode.gain.exponentialRampToValueAtTime(
                            0.01,
                            time + SOUND_CONFIG.ALARM.duration
                        );
                        
                        oscillator.start(time);
                        oscillator.stop(time + SOUND_CONFIG.ALARM.duration);
                        
                        // 儲存節點以便之後停止
                        this.currentAlarmNodes.push(oscillator);
                    }
                });
            }
            
        } catch (error) {
            console.error('Failed to play alarm sound:', error);
        }
    }

    /**
     * 停止警報聲
     */
    stopAlarmSound() {
        try {
            this.currentAlarmNodes.forEach(node => {
                if (node.stop) {
                    node.stop();
                }
                if (node.disconnect) {
                    node.disconnect();
                }
            });
            this.currentAlarmNodes = [];
        } catch (error) {
            console.error('Failed to stop alarm sound:', error);
        }
    }

    /**
     * 靜音警報聲
     */
    muteAlarmSound() {
        stateManager.set('sound.alarmSound.muted', true);
        this.stopAlarmSound();
        
        eventManager.emit(EVENTS.UI_NOTIFICATION_SHOW, {
            message: '已靜音提醒音效',
            subMessage: 'Alarm Sound Muted',
            type: 'mute'
        });
    }

    /**
     * 取消靜音警報聲
     */
    unmuteAlarmSound() {
        stateManager.set('sound.alarmSound.muted', false);
        
        eventManager.emit(EVENTS.UI_NOTIFICATION_SHOW, {
            message: '開啟提醒音效',
            subMessage: 'Alarm Sound Unmuted',
            type: 'unmute'
        });
    }

    /**
     * 切換警報聲靜音狀態
     */
    toggleAlarmMute() {
        const isMuted = stateManager.get('sound.alarmSound.muted');
        
        if (isMuted) {
            this.unmuteAlarmSound();
        } else {
            this.muteAlarmSound();
        }
    }

    /**
     * 靜音滴答聲
     */
    muteTickSound() {
        stateManager.set('sound.tickSound.muted', true);
    }

    /**
     * 取消靜音滴答聲
     */
    unmuteTickSound() {
        stateManager.set('sound.tickSound.muted', false);
    }

    /**
     * 切換滴答聲靜音狀態
     */
    toggleTickMute() {
        const isMuted = stateManager.get('sound.tickSound.muted');
        
        if (isMuted) {
            this.unmuteTickSound();
        } else {
            this.muteTickSound();
        }
    }

    /**
     * 檢查是否可以播放特定音效
     * @param {string} soundType - 音效類型
     * @returns {boolean} 是否可以播放
     */
    canPlaySound(soundType) {
        if (!this.isContextInitialized || !this.audioContext) {
            return false;
        }

        const audioState = stateManager.getAudioState();
        const soundSettings = audioState[soundType];
        
        return soundSettings && soundSettings.enabled && !soundSettings.muted;
    }

    /**
     * 設置音效啟用狀態
     * @param {string} soundType - 音效類型
     * @param {boolean} enabled - 是否啟用
     */
    setSoundEnabled(soundType, enabled) {
        stateManager.set(`sound.${soundType}.enabled`, enabled);
    }

    /**
     * 設置音效靜音狀態
     * @param {string} soundType - 音效類型
     * @param {boolean} muted - 是否靜音
     */
    setSoundMuted(soundType, muted) {
        stateManager.set(`sound.${soundType}.muted`, muted);
    }

    /**
     * 獲取音效狀態
     * @returns {Object} 音效狀態
     */
    getAudioState() {
        return stateManager.getAudioState();
    }

    /**
     * 獲取音效系統狀態
     * @returns {Object} 音效系統狀態
     */
    getSystemState() {
        return {
            isSupported: this.isSupported(),
            contextState: this.getContextState(),
            audioState: this.getAudioState()
        };
    }

    /**
     * 是否支援音效
     * @returns {boolean} 是否支援
     */
    isSupported() {
        return !!(window.AudioContext || window.webkitAudioContext);
    }

    /**
     * 獲取音效上下文狀態
     * @returns {string} 狀態
     */
    getContextState() {
        return this.audioContext ? this.audioContext.state : 'not_initialized';
    }

    /**
     * 銷毀音效系統
     */
    destroy() {
        this.stopAlarmSound();
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        
        this.isContextInitialized = false;
    }
}

// 創建全局音效系統實例
export const audioSystem = new AudioSystem();