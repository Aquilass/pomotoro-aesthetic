import { eventManager, EVENTS } from '../core/EventManager.js';
import { stateManager } from '../core/StateManager.js';
import { themeSystem } from '../systems/ThemeSystem.js';
import { audioSystem } from '../systems/AudioSystem.js';
import { CAMERA_CONFIG } from '../config/constants.js';
import { InputUtils } from '../utils/InputUtils.js';

/**
 * 設定面板UI組件
 */
export class SettingsPanel {
    constructor() {
        this.panel = null;
        this.isVisible = false;
        this.isTouchDevice = InputUtils.isTouchDevice();
        
        this.init();
        this.setupEventListeners();
    }

    /**
     * 初始化設定面板
     */
    init() {
        this.createPanel();
        // 延遲設置事件綁定以確保DOM元素存在
        setTimeout(() => {
            this.setupEventBindings();
        }, 100);
    }

    /**
     * 創建設定面板
     */
    createPanel() {
        // 創建設定面板容器
        this.panel = document.createElement('div');
        this.panel.className = 'settings-panel';
        this.panel.innerHTML = this.getSettingsPanelHTML();
        
        // 添加樣式
        this.addStyles();
        
        document.body.appendChild(this.panel);
    }

    /**
     * 獲取設定面板HTML
     */
    getSettingsPanelHTML() {
        const currentTheme = themeSystem.getCurrentTheme();
        const audioState = audioSystem.getAudioState();
        const cameraState = stateManager.getCameraState();
        
        return `
            <div class="settings-content">
                <h3>🎛️ 設定面板</h3>
                
                <!-- 主題設定 -->
                <div class="settings-section">
                    <h4>🎨 主題設定</h4>
                    <select id="themeSelect">
                        <option value="GREEN" ${currentTheme === 'GREEN' ? 'selected' : ''}>🟢 綠色主題</option>
                        <option value="BLUE" ${currentTheme === 'BLUE' ? 'selected' : ''}>🔵 藍色主題</option>
                        <option value="DARK" ${currentTheme === 'DARK' ? 'selected' : ''}>⚫ 深色主題</option>
                    </select>
                </div>
                
                <!-- 計時器設定 -->
                <div class="settings-section">
                    <h4>⏰ 計時器設定</h4>
                    <div class="input-group">
                        <label>預設時間：</label>
                        <input type="number" id="defaultTime" min="1" max="60" value="25">
                        <span>分鐘</span>
                        <button id="setDefaultTime">設定</button>
                    </div>
                    <div class="input-group">
                        <label>時間倍速：</label>
                        <input type="range" id="timeScale" min="1" max="100" value="1">
                        <span id="timeScaleValue">1x</span>
                    </div>
                </div>
                
                <!-- 音效設定 -->
                <div class="settings-section">
                    <h4>🔊 音效設定</h4>
                    <div class="input-group">
                        <label>
                            <input type="checkbox" id="tickSoundEnabled" ${audioState.tickSound?.enabled ? 'checked' : ''}>
                            滴答聲
                        </label>
                        <label>
                            <input type="checkbox" id="tickSoundMuted" ${audioState.tickSound?.muted ? 'checked' : ''}>
                            靜音
                        </label>
                    </div>
                    <div class="input-group">
                        <label>
                            <input type="checkbox" id="alarmSoundEnabled" ${audioState.alarmSound?.enabled ? 'checked' : ''}>
                            警報聲
                        </label>
                        <label>
                            <input type="checkbox" id="alarmSoundMuted" ${audioState.alarmSound?.muted ? 'checked' : ''}>
                            靜音
                        </label>
                    </div>
                </div>
                
                <!-- 相機設定 -->
                <div class="settings-section">
                    <h4>📷 相機設定</h4>
                    <div class="input-group">
                        <label>X 位置：</label>
                        <input type="range" id="cameraX" min="-5" max="5" step="0.1" value="${cameraState.position.x}">
                        <span id="cameraXValue">${cameraState.position.x.toFixed(2)}</span>
                    </div>
                    <div class="input-group">
                        <label>Y 位置：</label>
                        <input type="range" id="cameraY" min="0" max="5" step="0.1" value="${cameraState.position.y}">
                        <span id="cameraYValue">${cameraState.position.y.toFixed(2)}</span>
                    </div>
                    <div class="input-group">
                        <label>Z 位置：</label>
                        <input type="range" id="cameraZ" min="0" max="5" step="0.1" value="${cameraState.position.z}">
                        <span id="cameraZValue">${cameraState.position.z.toFixed(2)}</span>
                    </div>
                    <button id="resetCamera">重置相機</button>
                </div>
                
                <!-- 自訂文字 -->
                <div class="settings-section">
                    <h4>✏️ 自訂文字</h4>
                    <div class="input-group">
                        <input type="text" id="customText" placeholder="輸入自訂文字" value="${stateManager.get('ui.customText') || 'Oscar Dev'}">
                        <button id="setCustomText">設定</button>
                    </div>
                </div>
                
                <!-- 系統資訊 -->
                <div class="settings-section">
                    <h4>ℹ️ 系統資訊</h4>
                    <div class="system-info">
                        <div>裝置類型: ${this.isTouchDevice ? '觸控裝置' : '桌面裝置'}</div>
                        <div>螢幕解析度: ${window.innerWidth}x${window.innerHeight}</div>
                        <div>WebGL支援: ${this.checkWebGLSupport() ? '✅' : '❌'}</div>
                        <div>音效支援: ${audioSystem.isSupported() ? '✅' : '❌'}</div>
                    </div>
                </div>
                
                <!-- 控制按鈕 -->
                <div class="settings-section">
                    <h4>🎮 快捷控制</h4>
                    <div class="control-buttons">
                        <button id="startTimer" class="control-btn start">開始計時</button>
                        <button id="pauseTimer" class="control-btn pause">暫停計時</button>
                        <button id="resetTimer" class="control-btn reset">重置計時</button>
                        <button id="exportSettings" class="control-btn export">匯出設定</button>
                        <button id="importSettings" class="control-btn import">匯入設定</button>
                    </div>
                </div>
            </div>
            
            <!-- 設定按鈕 -->
            <button id="settingsToggle" class="settings-toggle">
                ⚙️ 設定
            </button>
        `;
    }

    /**
     * 添加樣式
     */
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .settings-panel {
                position: fixed;
                top: 20px;
                right: 20px;
                width: 320px;
                max-height: 80vh;
                background: rgba(255, 255, 255, 0.95);
                border-radius: 12px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
                z-index: 1000;
                font-family: Arial, sans-serif;
                overflow-y: auto;
                backdrop-filter: blur(10px);
                display: none;
            }
            
            .settings-content {
                padding: 20px;
            }
            
            .settings-content h3 {
                margin: 0 0 20px 0;
                color: #333;
                text-align: center;
                font-size: 18px;
            }
            
            .settings-section {
                margin-bottom: 20px;
                padding: 15px;
                background: rgba(255, 255, 255, 0.7);
                border-radius: 8px;
                border: 1px solid rgba(0, 0, 0, 0.1);
            }
            
            .settings-section h4 {
                margin: 0 0 10px 0;
                color: #555;
                font-size: 14px;
            }
            
            .input-group {
                margin-bottom: 10px;
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 13px;
            }
            
            .input-group label {
                min-width: 80px;
                font-size: 12px;
            }
            
            .input-group input[type="range"] {
                flex: 1;
                min-width: 100px;
            }
            
            .input-group input[type="text"],
            .input-group input[type="number"] {
                flex: 1;
                padding: 4px 8px;
                border: 1px solid #ccc;
                border-radius: 4px;
                font-size: 12px;
            }
            
            .input-group select {
                flex: 1;
                padding: 4px 8px;
                border: 1px solid #ccc;
                border-radius: 4px;
                font-size: 12px;
            }
            
            .input-group button {
                padding: 4px 12px;
                border: none;
                border-radius: 4px;
                background: #007bff;
                color: white;
                cursor: pointer;
                font-size: 12px;
            }
            
            .input-group button:hover {
                background: #0056b3;
            }
            
            .system-info {
                font-size: 11px;
                color: #666;
                line-height: 1.4;
            }
            
            .control-buttons {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 8px;
            }
            
            .control-btn {
                padding: 8px 12px;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                font-size: 12px;
                font-weight: bold;
                transition: all 0.2s;
            }
            
            .control-btn.start { background: #28a745; color: white; }
            .control-btn.pause { background: #ffc107; color: #212529; }
            .control-btn.reset { background: #dc3545; color: white; }
            .control-btn.export { background: #17a2b8; color: white; }
            .control-btn.import { background: #6c757d; color: white; }
            
            .control-btn:hover {
                transform: translateY(-1px);
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
            }
            
            .settings-toggle {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 1001;
                padding: 12px 16px;
                background: rgba(255, 255, 255, 0.9);
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-size: ${this.isTouchDevice ? '18px' : '14px'};
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
                backdrop-filter: blur(10px);
                transition: all 0.2s;
            }
            
            .settings-toggle:hover {
                background: rgba(255, 255, 255, 1);
                transform: translateY(-1px);
            }
            
            /* 手機版適配 */
            @media (max-width: 768px) {
                .settings-panel {
                    width: 90vw;
                    max-width: 350px;
                    right: 5vw;
                }
                
                .settings-toggle {
                    right: 5vw;
                }
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * 設置事件綁定
     */
    setupEventBindings() {
        // 設定切換按鈕
        const settingsToggle = document.getElementById('settingsToggle');
        if (settingsToggle) {
            settingsToggle.addEventListener('click', () => {
                this.togglePanel();
            });
        }

        // 主題選擇
        const themeSelect = document.getElementById('themeSelect');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                eventManager.emit(EVENTS.THEME_CHANGE, { theme: e.target.value });
            });
        }

        // 預設時間設定
        const setDefaultTime = document.getElementById('setDefaultTime');
        if (setDefaultTime) {
            setDefaultTime.addEventListener('click', () => {
                const defaultTimeInput = document.getElementById('defaultTime');
                if (defaultTimeInput) {
                    const minutes = parseInt(defaultTimeInput.value);
                    if (minutes >= 1 && minutes <= 60) {
                        const duration = minutes * 60;
                        stateManager.update({
                            'timer.duration': duration,
                            'timer.currentTime': duration
                        });
                        eventManager.emit(EVENTS.TIMER_RESET, { duration });
                    }
                }
            });
        }

        // 時間倍速
        const timeScale = document.getElementById('timeScale');
        const timeScaleValue = document.getElementById('timeScaleValue');
        if (timeScale && timeScaleValue) {
            timeScale.addEventListener('input', (e) => {
                const scale = parseInt(e.target.value);
                stateManager.set('timer.timeScale', scale);
                timeScaleValue.textContent = `${scale}x`;
            });
        }

        // 音效設定
        document.getElementById('tickSoundEnabled').addEventListener('change', (e) => {
            audioSystem.setSoundEnabled('tickSound', e.target.checked);
        });

        document.getElementById('tickSoundMuted').addEventListener('change', (e) => {
            audioSystem.setSoundMuted('tickSound', e.target.checked);
        });

        document.getElementById('alarmSoundEnabled').addEventListener('change', (e) => {
            audioSystem.setSoundEnabled('alarmSound', e.target.checked);
        });

        document.getElementById('alarmSoundMuted').addEventListener('change', (e) => {
            audioSystem.setSoundMuted('alarmSound', e.target.checked);
        });

        // 相機設定
        this.setupCameraControls();

        // 自訂文字
        document.getElementById('setCustomText').addEventListener('click', () => {
            const text = document.getElementById('customText').value;
            stateManager.set('ui.customText', text);
            eventManager.emit('ui:customtext:update', { text });
        });

        // 控制按鈕
        document.getElementById('startTimer').addEventListener('click', () => {
            eventManager.emit(EVENTS.TIMER_START);
        });

        document.getElementById('pauseTimer').addEventListener('click', () => {
            eventManager.emit(EVENTS.TIMER_PAUSE);
        });

        document.getElementById('resetTimer').addEventListener('click', () => {
            eventManager.emit(EVENTS.TIMER_RESET);
        });

        document.getElementById('exportSettings').addEventListener('click', () => {
            this.exportSettings();
        });

        document.getElementById('importSettings').addEventListener('click', () => {
            this.importSettings();
        });
    }

    /**
     * 設置相機控制
     */
    setupCameraControls() {
        const cameraX = document.getElementById('cameraX');
        const cameraY = document.getElementById('cameraY');
        const cameraZ = document.getElementById('cameraZ');
        const resetCamera = document.getElementById('resetCamera');

        const updateCameraPosition = () => {
            const x = parseFloat(cameraX.value);
            const y = parseFloat(cameraY.value);
            const z = parseFloat(cameraZ.value);
            
            stateManager.updateCameraState({
                position: { x, y, z }
            });
            
            document.getElementById('cameraXValue').textContent = x.toFixed(2);
            document.getElementById('cameraYValue').textContent = y.toFixed(2);
            document.getElementById('cameraZValue').textContent = z.toFixed(2);
        };

        cameraX.addEventListener('input', updateCameraPosition);
        cameraY.addEventListener('input', updateCameraPosition);
        cameraZ.addEventListener('input', updateCameraPosition);

        resetCamera.addEventListener('click', () => {
            const defaultPos = CAMERA_CONFIG.POSITION.DEFAULT;
            cameraX.value = defaultPos.X;
            cameraY.value = defaultPos.Y;
            cameraZ.value = defaultPos.Z;
            updateCameraPosition();
        });
    }

    /**
     * 設置事件監聽器
     */
    setupEventListeners() {
        // 監聽主題變更
        eventManager.on(EVENTS.THEME_APPLY, (data) => {
            const themeSelect = document.getElementById('themeSelect');
            if (themeSelect) {
                themeSelect.value = data.theme;
            }
        });

        // 監聽計時器狀態變更
        eventManager.on(EVENTS.TIMER_TICK, (data) => {
            // 可以在這裡更新一些狀態顯示
        });
    }

    /**
     * 切換面板顯示
     */
    togglePanel() {
        this.isVisible = !this.isVisible;
        this.panel.style.display = this.isVisible ? 'block' : 'none';
        
        if (this.isVisible) {
            this.updatePanelData();
        }
    }

    /**
     * 更新面板資料
     */
    updatePanelData() {
        // 更新當前狀態到面板
        const audioState = audioSystem.getAudioState();
        const cameraState = stateManager.getCameraState();
        
        // 更新音效狀態
        const tickEnabled = document.getElementById('tickSoundEnabled');
        const tickMuted = document.getElementById('tickSoundMuted');
        const alarmEnabled = document.getElementById('alarmSoundEnabled');
        const alarmMuted = document.getElementById('alarmSoundMuted');
        
        if (tickEnabled) tickEnabled.checked = audioState.tickSound?.enabled || false;
        if (tickMuted) tickMuted.checked = audioState.tickSound?.muted || false;
        if (alarmEnabled) alarmEnabled.checked = audioState.alarmSound?.enabled || false;
        if (alarmMuted) alarmMuted.checked = audioState.alarmSound?.muted || false;
    }

    /**
     * 匯出設定
     */
    exportSettings() {
        const settings = {
            state: stateManager.serialize(),
            timestamp: new Date().toISOString(),
            version: '1.0.0'
        };
        
        const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'pomodoro-settings.json';
        a.click();
        URL.revokeObjectURL(url);
    }

    /**
     * 匯入設定
     */
    importSettings() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const settings = JSON.parse(e.target.result);
                        if (settings.state) {
                            stateManager.deserialize(settings.state);
                            this.updatePanelData();
                            alert('設定匯入成功！');
                        }
                    } catch (error) {
                        alert('設定檔案格式錯誤！');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }

    /**
     * 檢查WebGL支援
     */
    checkWebGLSupport() {
        try {
            const canvas = document.createElement('canvas');
            return !!(window.WebGLRenderingContext && canvas.getContext('webgl'));
        } catch (e) {
            return false;
        }
    }

    /**
     * 設置可見性
     */
    setVisible(visible) {
        this.isVisible = visible;
        this.panel.style.display = visible ? 'block' : 'none';
    }

    /**
     * 銷毀設定面板
     */
    destroy() {
        if (this.panel && this.panel.parentNode) {
            this.panel.parentNode.removeChild(this.panel);
        }
        this.panel = null;
    }
}

export function createSettingsPanel() {
    return new SettingsPanel();
}