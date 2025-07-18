/**
 * 主入口文件 - 重構後的模組化3D番茄鐘應用程式
 * 
 * 重構架構說明：
 * - 採用模組化設計，分離關注點
 * - 使用事件驅動架構進行組件通信
 * - 實現狀態管理和主題系統
 * - 提供完整的音效和UI系統
 * 
 * 主要改進：
 * - 更好的可維護性和可擴展性
 * - 模組化的組件設計
 * - 統一的事件管理
 * - 響應式設計支持
 * - 完整的錯誤處理
 */

import { pomodoroApp } from './core/PomodoroApp.js';
import { eventManager, EVENTS } from './core/EventManager.js';
import { stateManager } from './core/StateManager.js';

/**
 * 應用程式初始化
 */
async function initializeApp() {
    try {
        console.log('🚀 Starting Pomodoro Timer App...');
        
        // 等待應用程式初始化完成
        await new Promise((resolve) => {
            eventManager.once(EVENTS.SYSTEM_READY, (data) => {
                if (data.manager === 'app') {
                    resolve();
                }
            });
        });
        
        console.log('✅ Pomodoro Timer App is ready!');
        
        // 顯示應用程式狀態
        const appState = pomodoroApp.getAppState();
        console.log('📊 App State:', appState);
        
        // 添加開發者工具（僅在開發模式）
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            addDeveloperTools();
        }
        
    } catch (error) {
        console.error('❌ Failed to initialize app:', error);
        showErrorMessage('應用程式初始化失敗', error.message);
    }
}

/**
 * 添加開發者工具
 */
function addDeveloperTools() {
    // 添加全局變數供開發者使用
    window.pomodoroApp = pomodoroApp;
    window.eventManager = eventManager;
    window.stateManager = stateManager;
    
    // 添加開發者快捷鍵
    document.addEventListener('keydown', (event) => {
        if (event.ctrlKey && event.shiftKey) {
            switch (event.key) {
                case 'R':
                    // Ctrl+Shift+R: 重置應用程式
                    event.preventDefault();
                    pomodoroApp.reset();
                    console.log('🔄 App reset');
                    break;
                case 'S':
                    // Ctrl+Shift+S: 顯示狀態
                    event.preventDefault();
                    console.log('📊 Current State:', stateManager.get());
                    break;
                case 'T':
                    // Ctrl+Shift+T: 切換主題
                    event.preventDefault();
                    const themes = ['GREEN', 'BLUE', 'DARK'];
                    const currentTheme = stateManager.get('theme.current');
                    const nextIndex = (themes.indexOf(currentTheme) + 1) % themes.length;
                    eventManager.emit(EVENTS.THEME_CHANGE, { theme: themes[nextIndex] });
                    console.log('🎨 Theme changed to:', themes[nextIndex]);
                    break;
            }
        }
    });
    
    console.log('🛠️ Developer tools loaded');
    console.log('📋 Available shortcuts:');
    console.log('  - Ctrl+Shift+R: Reset app');
    console.log('  - Ctrl+Shift+S: Show state');
    console.log('  - Ctrl+Shift+T: Toggle theme');
}

/**
 * 顯示錯誤訊息
 */
function showErrorMessage(title, message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #ff4444;
        color: white;
        padding: 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        text-align: center;
        font-family: Arial, sans-serif;
    `;
    
    errorDiv.innerHTML = `
        <h3 style="margin: 0 0 10px 0;">${title}</h3>
        <p style="margin: 0;">${message}</p>
        <button onclick="location.reload()" style="margin-top: 15px; padding: 8px 16px; background: white; color: #ff4444; border: none; border-radius: 4px; cursor: pointer;">
            重新載入
        </button>
    `;
    
    document.body.appendChild(errorDiv);
}

/**
 * 全局錯誤處理
 */
window.addEventListener('error', (event) => {
    console.error('Global Error:', event.error);
    eventManager.emit(EVENTS.SYSTEM_ERROR, {
        error: event.error.message,
        source: 'window.error',
        filename: event.filename,
        lineno: event.lineno
    });
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled Promise Rejection:', event.reason);
    eventManager.emit(EVENTS.SYSTEM_ERROR, {
        error: event.reason.message || event.reason,
        source: 'unhandledrejection'
    });
});

/**
 * 頁面載入完成後初始化應用程式
 */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// 導出供測試使用
export { pomodoroApp, eventManager, stateManager };