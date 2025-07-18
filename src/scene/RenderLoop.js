import { eventManager, EVENTS } from '../core/EventManager.js';
import { stateManager } from '../core/StateManager.js';
import { FLASH_CONFIG } from '../config/constants.js';

/**
 * 渲染循環管理器 - 管理動畫循環和渲染更新
 */
export class RenderLoop {
    constructor(sceneManager) {
        this.sceneManager = sceneManager;
        this.isRunning = false;
        this.animationId = null;
        this.lastFrameTime = 0;
        this.frameCount = 0;
        this.fps = 0;
        this.lastFPSUpdate = 0;
        
        // 閃爍效果相關
        this.flashObjects = [];
        this.lastBlinkTime = 0;
        
        this.setupEventListeners();
    }

    /**
     * 設置事件監聽器
     */
    setupEventListeners() {
        // 監聽閃爍效果事件
        eventManager.on(EVENTS.FLASH_START, () => {
            this.startFlashing();
        });

        eventManager.on(EVENTS.FLASH_STOP, () => {
            this.stopFlashing();
        });

        // 監聽系統準備就緒事件
        eventManager.on(EVENTS.SYSTEM_READY, (data) => {
            if (data.manager === 'app') {
                this.start();
            }
        });

        // 監聽狀態變更
        stateManager.watch('state.isFlashing', (isFlashing, oldValue) => {
            if (isFlashing && !oldValue) {
                this.startFlashing();
            } else if (!isFlashing && oldValue) {
                this.stopFlashing();
            }
        });
    }

    /**
     * 開始渲染循環
     */
    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.lastFrameTime = performance.now();
            this.animate();
        }
    }

    /**
     * 停止渲染循環
     */
    stop() {
        if (this.isRunning) {
            this.isRunning = false;
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
                this.animationId = null;
            }
        }
    }

    /**
     * 主動畫循環
     */
    animate() {
        if (!this.isRunning) return;

        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;

        // 更新FPS計算
        this.updateFPS(currentTime);

        // 更新各種動畫效果
        this.updateFlashing(currentTime);
        this.updateAnimations(deltaTime);

        // 更新控制器
        this.sceneManager.updateControls();

        // 渲染場景
        this.sceneManager.render();

        // 發布渲染事件
        eventManager.emit(EVENTS.SCENE_RENDER, {
            deltaTime,
            fps: this.fps,
            frameCount: this.frameCount
        });

        // 請求下一幀
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    /**
     * 更新FPS計算
     * @param {number} currentTime - 當前時間
     */
    updateFPS(currentTime) {
        this.frameCount++;
        
        if (currentTime - this.lastFPSUpdate >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastFPSUpdate = currentTime;
        }
    }

    /**
     * 更新閃爍效果
     * @param {number} currentTime - 當前時間
     */
    updateFlashing(currentTime) {
        const isFlashing = stateManager.get('state.isFlashing');
        
        if (!isFlashing) return;

        const flashStartTime = stateManager.get('state.flashStartTime');
        const flashElapsed = currentTime - flashStartTime;
        
        if (flashElapsed < FLASH_CONFIG.DURATION) {
            // 計算閃爍狀態
            if (currentTime - this.lastBlinkTime >= FLASH_CONFIG.BLINK_INTERVAL) {
                this.lastBlinkTime = currentTime;
                this.toggleFlashObjects();
            }
        } else {
            // 結束閃爍效果
            this.stopFlashing();
        }
    }

    /**
     * 更新其他動畫
     * @param {number} deltaTime - 時間差
     */
    updateAnimations(deltaTime) {
        // 這裡可以添加其他動畫更新邏輯
        // 例如：平滑的過渡動畫、粒子效果等
        
        // 發布動畫更新事件
        eventManager.emit('animation:update', { deltaTime });
    }

    /**
     * 開始閃爍效果
     */
    startFlashing() {
        const now = performance.now();
        if (!stateManager.get('state.isFlashing')) {
            stateManager.update({
                'state.isFlashing': true,
                'state.flashStartTime': now
            });
        }
        
        this.lastBlinkTime = now;
    }

    /**
     * 停止閃爍效果
     */
    stopFlashing() {
        if (stateManager.get('state.isFlashing')) {
            stateManager.update({
                'state.isFlashing': false,
                'state.flashStartTime': 0
            });
        }
        
        // 重置所有閃爍物件的發光強度
        this.flashObjects.forEach(obj => {
            if (obj.material && obj.material.emissiveIntensity !== undefined) {
                obj.material.emissiveIntensity = FLASH_CONFIG.INTENSITY.NORMAL;
            }
        });
    }

    /**
     * 切換閃爍物件狀態
     */
    toggleFlashObjects() {
        this.flashObjects.forEach(obj => {
            if (obj.material && obj.material.emissiveIntensity !== undefined) {
                const currentIntensity = obj.material.emissiveIntensity;
                obj.material.emissiveIntensity = currentIntensity > 0 ? 
                    FLASH_CONFIG.INTENSITY.NORMAL : 
                    FLASH_CONFIG.INTENSITY.FLASH;
            }
        });
    }

    /**
     * 添加閃爍物件
     * @param {THREE.Object3D} object - 3D物件
     */
    addFlashObject(object) {
        if (!this.flashObjects.includes(object)) {
            this.flashObjects.push(object);
        }
    }

    /**
     * 移除閃爍物件
     * @param {THREE.Object3D} object - 3D物件
     */
    removeFlashObject(object) {
        const index = this.flashObjects.indexOf(object);
        if (index !== -1) {
            this.flashObjects.splice(index, 1);
        }
    }

    /**
     * 清空所有閃爍物件
     */
    clearFlashObjects() {
        this.flashObjects = [];
    }

    /**
     * 獲取當前FPS
     * @returns {number} 當前FPS
     */
    getCurrentFPS() {
        return this.fps;
    }

    /**
     * 獲取渲染統計信息
     * @returns {Object} 統計信息
     */
    getRenderStats() {
        const renderer = this.sceneManager.getRenderer();
        const info = renderer.info;
        
        return {
            fps: this.fps,
            frameCount: this.frameCount,
            geometries: info.memory.geometries,
            textures: info.memory.textures,
            calls: info.render.calls,
            triangles: info.render.triangles,
            points: info.render.points,
            lines: info.render.lines
        };
    }

    /**
     * 設置目標FPS
     * @param {number} targetFPS - 目標FPS
     */
    setTargetFPS(targetFPS) {
        this.targetFPS = targetFPS;
        this.frameInterval = 1000 / targetFPS;
    }

    /**
     * 暫停渲染循環
     */
    pause() {
        this.isRunning = false;
    }

    /**
     * 恢復渲染循環
     */
    resume() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.lastFrameTime = performance.now();
            this.animate();
        }
    }

    /**
     * 單幀渲染
     */
    renderSingle() {
        this.sceneManager.updateControls();
        this.sceneManager.render();
    }

    /**
     * 銷毀渲染循環
     */
    destroy() {
        this.stop();
        this.clearFlashObjects();
        this.sceneManager = null;
    }
}

// 導出創建函數
export function createRenderLoop(sceneManager) {
    return new RenderLoop(sceneManager);
}