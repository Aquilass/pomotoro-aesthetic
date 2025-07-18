import { stateManager } from './StateManager.js';
import { eventManager, EVENTS } from './EventManager.js';
import { sceneManager } from '../scene/SceneManager.js';
import { createRenderLoop } from '../scene/RenderLoop.js';
import { timerSystem } from '../systems/TimerSystem.js';
import { audioSystem } from '../systems/AudioSystem.js';
import { themeSystem } from '../systems/ThemeSystem.js';
import { createTimerBody } from '../components/TimerBody.js';
import { createDialFace } from '../components/DialFace.js';
import { createHandAndKnob } from '../components/HandAndKnob.js';
import { createButtons } from '../components/Buttons.js';
import { interactionSystem } from '../systems/InteractionSystem.js';
import { createTimeDisplay } from '../ui/TimeDisplay.js';
import { createSimpleSettingsPanel } from '../ui/SimpleSettingsPanel.js';
import { InputUtils } from '../utils/InputUtils.js';
import { DEFAULT_SETTINGS } from '../config/defaults.js';

/**
 * 主應用程式類 - 協調所有模組和系統
 */
export class PomodoroApp {
    constructor() {
        this.isInitialized = false;
        this.components = {};
        this.systems = {};
        this.renderLoop = null;
        
        this.init();
    }

    /**
     * 初始化應用程式
     */
    async init() {
        try {
            // 初始化狀態管理器
            this.initializeState();
            
            // 初始化系統
            this.initializeSystems();
            
            // 初始化場景
            await this.initializeScene();
            
            // 初始化組件
            await this.initializeComponents();
            
            // 初始化事件處理
            this.initializeEventHandlers();
            
            // 初始化UI
            this.initializeUI();
            
            // 啟動渲染循環
            this.startRenderLoop();
            
            this.isInitialized = true;
            
            // 發布應用準備就緒事件
            eventManager.emit(EVENTS.SYSTEM_READY, { 
                manager: 'app',
                message: 'Pomodoro App initialized successfully'
            });
            
            console.log('✅ Pomodoro App initialized successfully');
            
        } catch (error) {
            console.error('❌ Failed to initialize Pomodoro App:', error);
            eventManager.emit(EVENTS.SYSTEM_ERROR, { 
                error: error.message,
                source: 'PomodoroApp.init'
            });
        }
    }

    /**
     * 初始化狀態管理器
     */
    initializeState() {
        // 檢測設備類型
        const isTouchDevice = InputUtils.isTouchDevice();
        const isMobile = InputUtils.isMobile();
        
        // 更新設備相關狀態
        stateManager.updateUIState({
            isTouchDevice,
            isMobile
        });
        
        console.log('✅ State Manager initialized');
    }

    /**
     * 初始化系統
     */
    initializeSystems() {
        // 系統已經在導入時自動初始化
        this.systems = {
            timer: timerSystem,
            audio: audioSystem,
            theme: themeSystem,
            interaction: interactionSystem
        };
        
        console.log('✅ Systems initialized');
    }

    /**
     * 初始化場景
     */
    async initializeScene() {
        // 場景管理器已經在導入時自動初始化
        this.sceneManager = sceneManager;
        
        console.log('✅ Scene Manager initialized');
    }

    /**
     * 初始化組件
     */
    async initializeComponents() {
        // 創建計時器主體
        this.components.timerBody = createTimerBody(this.sceneManager);
        
        // 標記計時器主體為可識別
        this.components.timerBody.getObject().userData.isTimerBody = true;
        
        // 創建表盤
        this.components.dialFace = createDialFace(this.components.timerBody);
        
        // 創建指針和旋鈕
        this.components.handAndKnob = createHandAndKnob(this.components.timerBody);
        
        // 創建按鈕
        this.components.buttons = createButtons(this.components.timerBody);
        
        console.log('✅ Components initialized');
    }

    /**
     * 初始化事件處理
     */
    initializeEventHandlers() {
        // 設置全局事件監聽器
        this.setupGlobalEventListeners();
        
        // 設置輸入事件監聽器
        this.setupInputEventListeners();
        
        // 設置窗口事件監聽器
        this.setupWindowEventListeners();
        
        console.log('✅ Event Handlers initialized');
    }

    /**
     * 設置全局事件監聽器
     */
    setupGlobalEventListeners() {
        // 監聽系統錯誤
        eventManager.on(EVENTS.SYSTEM_ERROR, (data) => {
            console.error('System Error:', data);
            this.handleSystemError(data);
        });

        // 監聽計時器完成
        eventManager.on(EVENTS.TIMER_COMPLETE, () => {
            console.log('Timer completed!');
        });

        // 監聽主題變更
        eventManager.on(EVENTS.THEME_APPLY, (data) => {
            console.log('Theme applied:', data.theme);
        });
    }

    /**
     * 設置輸入事件監聽器
     */
    setupInputEventListeners() {
        const canvas = this.sceneManager.getCanvas();
        
        if (InputUtils.isTouchDevice()) {
            // 觸控事件
            canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
            canvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
            canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));
        } else {
            // 鼠標事件
            canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
            canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
            canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
        }
    }

    /**
     * 設置窗口事件監聽器
     */
    setupWindowEventListeners() {
        // 窗口大小調整
        window.addEventListener('resize', this.handleWindowResize.bind(this));
        
        // 頁面可見性變化
        document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
        
        // 頁面卸載
        window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));
    }

    /**
     * 初始化UI
     */
    initializeUI() {
        // 創建基本UI結構
        this.createBaseUI();
        
        // 創建時間顯示
        this.components.timeDisplay = createTimeDisplay();
        
        // 創建設定面板
        this.components.settingsPanel = createSimpleSettingsPanel();
        
        // 設置UI事件監聽器
        this.setupUIEventListeners();
        
        console.log('✅ UI initialized');
    }

    /**
     * 創建基本UI結構
     */
    createBaseUI() {
        // 添加基本樣式
        const style = document.createElement('style');
        style.textContent = `
            body {
                margin: 0;
                overflow: hidden;
                background: #FFF4D9;
            }
            canvas {
                display: block;
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * 設置UI事件監聽器
     */
    setupUIEventListeners() {
        // 監聽時間顯示更新
        eventManager.on(EVENTS.UI_TIME_DISPLAY_UPDATE, (data) => {
            this.updateTimeDisplay(data);
        });

        // 監聽通知顯示
        eventManager.on(EVENTS.UI_NOTIFICATION_SHOW, (data) => {
            this.showNotification(data);
        });
    }

    /**
     * 啟動渲染循環
     */
    startRenderLoop() {
        this.renderLoop = createRenderLoop(this.sceneManager);
        this.renderLoop.start();
        
        console.log('✅ Render Loop started');
    }

    /**
     * 處理鼠標按下事件
     */
    handleMouseDown(event) {
        const coords = InputUtils.getWindowNormalizedCoordinates(event);
        eventManager.emit(EVENTS.SCENE_INTERACTION, {
            type: 'mousedown',
            coordinates: coords,
            originalEvent: event
        });
    }

    /**
     * 處理鼠標移動事件
     */
    handleMouseMove(event) {
        const coords = InputUtils.getWindowNormalizedCoordinates(event);
        eventManager.emit(EVENTS.SCENE_INTERACTION, {
            type: 'mousemove',
            coordinates: coords,
            originalEvent: event
        });
    }

    /**
     * 處理鼠標釋放事件
     */
    handleMouseUp(event) {
        const coords = InputUtils.getWindowNormalizedCoordinates(event);
        eventManager.emit(EVENTS.SCENE_INTERACTION, {
            type: 'mouseup',
            coordinates: coords,
            originalEvent: event
        });
    }

    /**
     * 處理觸控開始事件
     */
    handleTouchStart(event) {
        const coords = InputUtils.getWindowNormalizedCoordinates(event);
        eventManager.emit(EVENTS.SCENE_INTERACTION, {
            type: 'touchstart',
            coordinates: coords,
            originalEvent: event
        });
    }

    /**
     * 處理觸控移動事件
     */
    handleTouchMove(event) {
        const coords = InputUtils.getWindowNormalizedCoordinates(event);
        eventManager.emit(EVENTS.SCENE_INTERACTION, {
            type: 'touchmove',
            coordinates: coords,
            originalEvent: event
        });
    }

    /**
     * 處理觸控結束事件
     */
    handleTouchEnd(event) {
        eventManager.emit(EVENTS.SCENE_INTERACTION, {
            type: 'touchend',
            originalEvent: event
        });
    }

    /**
     * 處理窗口大小調整
     */
    handleWindowResize() {
        eventManager.emit(EVENTS.SCENE_RESIZE, {
            width: window.innerWidth,
            height: window.innerHeight
        });
    }

    /**
     * 處理頁面可見性變化
     */
    handleVisibilityChange() {
        if (document.hidden) {
            // 頁面隱藏時暫停渲染
            if (this.renderLoop) {
                this.renderLoop.pause();
            }
        } else {
            // 頁面顯示時恢復渲染
            if (this.renderLoop) {
                this.renderLoop.resume();
            }
        }
    }

    /**
     * 處理頁面卸載前
     */
    handleBeforeUnload() {
        this.destroy();
    }

    /**
     * 處理系統錯誤
     */
    handleSystemError(data) {
        // 可以實現錯誤恢復邏輯
        console.error('System Error Handler:', data);
    }

    /**
     * 更新時間顯示
     */
    updateTimeDisplay(data) {
        // 實現時間顯示更新邏輯
        console.log('Time Display Update:', data.formattedTime);
    }

    /**
     * 顯示通知
     */
    showNotification(data) {
        // 實現通知顯示邏輯
        console.log('Notification:', data.message);
    }

    /**
     * 獲取應用狀態
     */
    getAppState() {
        return {
            isInitialized: this.isInitialized,
            timerState: this.systems.timer ? this.systems.timer.getTimerState() : null,
            audioState: this.systems.audio ? this.systems.audio.getAudioState() : null,
            themeState: this.systems.theme ? this.systems.theme.getCurrentTheme() : null
        };
    }

    /**
     * 重置應用程式
     */
    reset() {
        // 重置所有系統
        this.systems.timer.resetTimer();
        stateManager.reset();
        
        eventManager.emit(EVENTS.SYSTEM_READY, { 
            manager: 'app',
            message: 'App reset completed'
        });
    }

    /**
     * 銷毀應用程式
     */
    destroy() {
        console.log('🔄 Destroying Pomodoro App...');
        
        // 停止渲染循環
        if (this.renderLoop) {
            this.renderLoop.destroy();
            this.renderLoop = null;
        }
        
        // 銷毀組件
        Object.values(this.components).forEach(component => {
            if (component && component.destroy) {
                component.destroy();
            }
        });
        
        // 銷毀系統
        Object.values(this.systems).forEach(system => {
            if (system && system.destroy) {
                system.destroy();
            }
        });
        
        // 銷毀場景管理器
        if (this.sceneManager) {
            this.sceneManager.destroy();
        }
        
        // 清理事件監聽器
        eventManager.removeAllListeners();
        
        // 移除窗口事件監聽器
        window.removeEventListener('resize', this.handleWindowResize.bind(this));
        window.removeEventListener('beforeunload', this.handleBeforeUnload.bind(this));
        document.removeEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
        
        this.isInitialized = false;
        
        console.log('✅ Pomodoro App destroyed');
    }
}

// 創建並導出全局應用實例
export const pomodoroApp = new PomodoroApp();