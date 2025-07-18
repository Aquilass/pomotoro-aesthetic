import { eventManager, EVENTS } from '../core/EventManager.js';
import { stateManager } from '../core/StateManager.js';
import { themeSystem } from '../systems/ThemeSystem.js';

/**
 * 簡單設定面板
 */
export class SimpleSettingsPanel {
    constructor() {
        this.isVisible = false;
        this.currentTheme = 'GREEN';
        this.themes = ['GREEN', 'BLUE', 'DARK'];
        
        this.createPanel();
        this.setupEventListeners();
    }

    /**
     * 創建面板
     */
    createPanel() {
        // 創建設定按鈕
        this.settingsButton = document.createElement('button');
        this.settingsButton.innerHTML = '⚙️ 設定';
        this.settingsButton.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1001;
            padding: 12px 16px;
            background: rgba(255, 255, 255, 0.9);
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 14px;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
            backdrop-filter: blur(10px);
        `;
        document.body.appendChild(this.settingsButton);

        // 創建設定面板
        this.panel = document.createElement('div');
        this.panel.style.cssText = `
            position: fixed;
            top: 70px;
            right: 20px;
            width: 280px;
            background: rgba(255, 255, 255, 0.95);
            border-radius: 12px;
            padding: 20px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            font-family: Arial, sans-serif;
            backdrop-filter: blur(10px);
            display: none;
        `;

        this.updatePanelContent();
        document.body.appendChild(this.panel);

        // 設定按鈕事件
        this.settingsButton.addEventListener('click', () => {
            this.togglePanel();
        });
    }

    /**
     * 更新面板內容
     */
    updatePanelContent() {
        const audioState = stateManager.get('sound.alarmSound.muted');
        const currentTime = stateManager.get('timer.currentTime');
        const minutes = Math.floor(currentTime / 60);
        const seconds = Math.floor(currentTime % 60);
        
        this.panel.innerHTML = `
            <h3 style="margin: 0 0 15px 0; text-align: center; color: #333;">⚙️ 設定面板</h3>
            
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">🎨 主題:</label>
                <select id="themeSelect" style="width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                    <option value="GREEN" ${this.currentTheme === 'GREEN' ? 'selected' : ''}>🟢 綠色主題</option>
                    <option value="BLUE" ${this.currentTheme === 'BLUE' ? 'selected' : ''}>🔵 藍色主題</option>
                    <option value="DARK" ${this.currentTheme === 'DARK' ? 'selected' : ''}>⚫ 深色主題</option>
                </select>
            </div>
            
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">⏰ 時間設定:</label>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <input type="number" id="timeInput" min="1" max="60" value="${minutes}" style="width: 60px; padding: 4px; border: 1px solid #ccc; border-radius: 4px;">
                    <span>分鐘</span>
                    <button id="setTimeBtn" style="padding: 4px 8px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">設定</button>
                </div>
            </div>
            
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">🔊 音效:</label>
                <button id="muteBtn" style="width: 100%; padding: 8px; background: ${audioState ? '#dc3545' : '#28a745'}; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    ${audioState ? '🔇 已靜音' : '🔊 開啟音效'}
                </button>
            </div>
            
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: bold;">🎮 快捷控制:</label>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                    <button id="startBtn" style="padding: 6px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer;">開始</button>
                    <button id="pauseBtn" style="padding: 6px; background: #ffc107; color: #212529; border: none; border-radius: 4px; cursor: pointer;">暫停</button>
                    <button id="resetBtn" style="padding: 6px; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer;">重置</button>
                    <button id="themeBtn" style="padding: 6px; background: #17a2b8; color: white; border: none; border-radius: 4px; cursor: pointer;">切換主題</button>
                </div>
            </div>
            
            <div style="font-size: 12px; color: #666; text-align: center; margin-top: 15px;">
                💡 提示：點擊刻度或數字也可以設定時間！
            </div>
        `;

        // 重新綁定事件
        this.bindEvents();
    }

    /**
     * 綁定事件
     */
    bindEvents() {
        // 主題選擇
        const themeSelect = document.getElementById('themeSelect');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                this.currentTheme = e.target.value;
                eventManager.emit(EVENTS.THEME_CHANGE, { theme: e.target.value });
                setTimeout(() => this.updatePanelContent(), 100);
            });
        }

        // 時間設定
        const setTimeBtn = document.getElementById('setTimeBtn');
        const timeInput = document.getElementById('timeInput');
        if (setTimeBtn && timeInput) {
            setTimeBtn.addEventListener('click', () => {
                const minutes = parseInt(timeInput.value);
                if (minutes >= 1 && minutes <= 60) {
                    const duration = minutes * 60;
                    stateManager.update({
                        'timer.duration': duration,
                        'timer.currentTime': duration,
                        'timer.isRunning': false
                    });
                    eventManager.emit(EVENTS.TIMER_RESET, { duration });
                    setTimeout(() => this.updatePanelContent(), 100);
                }
            });
        }

        // 音效切換
        const muteBtn = document.getElementById('muteBtn');
        if (muteBtn) {
            muteBtn.addEventListener('click', () => {
                const currentMuted = stateManager.get('sound.alarmSound.muted');
                stateManager.set('sound.alarmSound.muted', !currentMuted);
                eventManager.emit(EVENTS.AUDIO_MUTE);
                setTimeout(() => this.updatePanelContent(), 100);
            });
        }

        // 控制按鈕
        const startBtn = document.getElementById('startBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const resetBtn = document.getElementById('resetBtn');
        const themeBtn = document.getElementById('themeBtn');

        if (startBtn) {
            startBtn.addEventListener('click', () => {
                stateManager.set('timer.isRunning', true);
                eventManager.emit(EVENTS.TIMER_START);
            });
        }

        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                stateManager.set('timer.isRunning', false);
                eventManager.emit(EVENTS.TIMER_PAUSE);
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                const duration = stateManager.get('timer.duration');
                stateManager.update({
                    'timer.currentTime': duration,
                    'timer.isRunning': false
                });
                eventManager.emit(EVENTS.TIMER_RESET, { duration });
                setTimeout(() => this.updatePanelContent(), 100);
            });
        }

        if (themeBtn) {
            themeBtn.addEventListener('click', () => {
                const currentIndex = this.themes.indexOf(this.currentTheme);
                const nextIndex = (currentIndex + 1) % this.themes.length;
                this.currentTheme = this.themes[nextIndex];
                eventManager.emit(EVENTS.THEME_CHANGE, { theme: this.currentTheme });
                setTimeout(() => this.updatePanelContent(), 100);
            });
        }
    }

    /**
     * 設置事件監聽器
     */
    setupEventListeners() {
        // 監聽主題變更
        eventManager.on(EVENTS.THEME_APPLY, (data) => {
            this.currentTheme = data.theme;
            if (this.isVisible) {
                this.updatePanelContent();
            }
        });

        // 監聽計時器更新
        eventManager.on(EVENTS.TIMER_TICK, () => {
            if (this.isVisible) {
                this.updatePanelContent();
            }
        });

        // 監聽狀態變更
        stateManager.watch('timer.currentTime', () => {
            if (this.isVisible) {
                this.updatePanelContent();
            }
        });
    }

    /**
     * 切換面板
     */
    togglePanel() {
        this.isVisible = !this.isVisible;
        this.panel.style.display = this.isVisible ? 'block' : 'none';
        
        if (this.isVisible) {
            this.updatePanelContent();
        }
    }

    /**
     * 設置可見性
     */
    setVisible(visible) {
        this.isVisible = visible;
        this.panel.style.display = visible ? 'block' : 'none';
        
        if (visible) {
            this.updatePanelContent();
        }
    }

    /**
     * 銷毀面板
     */
    destroy() {
        if (this.settingsButton && this.settingsButton.parentNode) {
            this.settingsButton.parentNode.removeChild(this.settingsButton);
        }
        
        if (this.panel && this.panel.parentNode) {
            this.panel.parentNode.removeChild(this.panel);
        }
    }
}

export function createSimpleSettingsPanel() {
    return new SimpleSettingsPanel();
}