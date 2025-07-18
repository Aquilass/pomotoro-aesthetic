import * as THREE from 'three';
import { eventManager, EVENTS } from '../core/EventManager.js';
import { stateManager } from '../core/StateManager.js';
import { sceneManager } from '../scene/SceneManager.js';
import { InputUtils } from '../utils/InputUtils.js';
import { MathUtils } from '../utils/MathUtils.js';

/**
 * 交互系統 - 處理所有3D場景交互
 */
export class InteractionSystem {
    constructor() {
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.isDragging = false;
        this.isHovering = false;
        this.interactableObjects = [];
        this.currentHoverObject = null;
        
        this.init();
        this.setupEventListeners();
    }

    /**
     * 初始化交互系統
     */
    init() {
        this.setupRaycaster();
    }

    /**
     * 設置射線檢測器
     */
    setupRaycaster() {
        this.raycaster = new THREE.Raycaster();
    }

    /**
     * 設置事件監聽器
     */
    setupEventListeners() {
        // 監聽場景交互事件
        eventManager.on(EVENTS.SCENE_INTERACTION, (data) => {
            this.handleSceneInteraction(data);
        });

        // 監聽系統準備就緒事件
        eventManager.on(EVENTS.SYSTEM_READY, (data) => {
            if (data.manager === 'app') {
                this.collectInteractableObjects();
            }
        });
    }

    /**
     * 收集可交互物件
     */
    collectInteractableObjects() {
        const scene = sceneManager.getScene();
        this.interactableObjects = [];
        
        // 遞歸收集所有可交互物件
        scene.traverse((object) => {
            if (object.userData && (object.userData.isButton || object.userData.isClickable)) {
                this.interactableObjects.push(object);
            }
        });
        
        console.log('Found interactable objects:', this.interactableObjects.length);
    }

    /**
     * 處理場景交互
     */
    handleSceneInteraction(data) {
        const { type, coordinates, originalEvent } = data;
        
        switch (type) {
            case 'mousedown':
            case 'touchstart':
                this.handlePointerDown(coordinates, originalEvent);
                break;
            case 'mousemove':
            case 'touchmove':
                this.handlePointerMove(coordinates, originalEvent);
                break;
            case 'mouseup':
            case 'touchend':
                this.handlePointerUp(coordinates, originalEvent);
                break;
        }
    }

    /**
     * 處理指標按下
     */
    handlePointerDown(coordinates, originalEvent) {
        if (originalEvent) {
            originalEvent.preventDefault();
        }

        this.mouse.copy(coordinates);
        this.updateRaycaster();
        
        const intersects = this.raycaster.intersectObjects(this.interactableObjects, true);
        
        if (intersects.length > 0) {
            const object = intersects[0].object;
            
            if (object.userData.isButton) {
                this.handleButtonClick(object.userData.buttonType);
                return;
            }
            
            if (object.userData.isClickable) {
                this.handleRingClick(intersects[0]);
                return;
            }
        }
        
        // 檢查是否點擊了刻度或數字
        const allIntersects = this.raycaster.intersectObjects(this.getAllSceneObjects(), true);
        if (allIntersects.length > 0) {
            this.handleGeneralClick(allIntersects[0]);
        }
    }

    /**
     * 處理指標移動
     */
    handlePointerMove(coordinates, originalEvent) {
        this.mouse.copy(coordinates);
        this.updateRaycaster();
        
        if (this.isDragging) {
            this.handleDragMove(coordinates);
        } else {
            this.handleHover();
        }
    }

    /**
     * 處理指標釋放
     */
    handlePointerUp(coordinates, originalEvent) {
        if (this.isDragging) {
            this.isDragging = false;
            sceneManager.setControlsEnabled(true);
            eventManager.emit(EVENTS.DRAG_END);
        }
    }

    /**
     * 更新射線檢測器
     */
    updateRaycaster() {
        const camera = sceneManager.getCamera();
        this.raycaster.setFromCamera(this.mouse, camera);
    }

    /**
     * 處理按鈕點擊
     */
    handleButtonClick(buttonType) {
        switch (buttonType) {
            case 'green':
                eventManager.emit(EVENTS.BUTTON_GREEN_CLICK);
                break;
            case 'orange':
                eventManager.emit(EVENTS.BUTTON_ORANGE_CLICK);
                break;
            case 'back':
                eventManager.emit(EVENTS.BUTTON_BACK_CLICK);
                break;
        }
    }

    /**
     * 處理環形點擊
     */
    handleRingClick(intersection) {
        // 停止警報聲和閃爍
        eventManager.emit(EVENTS.FLASH_STOP);
        
        const point = intersection.point;
        const timerBody = this.findTimerBody(intersection.object);
        
        if (timerBody) {
            const localPoint = timerBody.worldToLocal(point.clone());
            const angle = Math.atan2(localPoint.y, localPoint.x);
            // 轉換為從12點開始的順時針角度（使用舊代碼的正確公式）
            let normalizedAngle = (-angle + Math.PI / 2) % (Math.PI * 2);
            if (normalizedAngle < 0) normalizedAngle += Math.PI * 2;
            
            // 角度吸附到30秒間隔（舊代碼的關鍵特性）
            const snapAngle = Math.round(normalizedAngle / (Math.PI / 60)) * (Math.PI / 60);
            
            // 計算時間（每個刻度代蠆30秒）
            const totalSeconds = Math.floor((snapAngle / (Math.PI * 2)) * 3600);
            const snappedSeconds = Math.round(totalSeconds / 30) * 30;
            const duration = Math.min(snappedSeconds, 3600);
            
            // 更新計時器
            stateManager.update({
                'timer.duration': duration,
                'timer.currentTime': duration,
                'timer.isRunning': false,
                'state.isInitialState': false
            });
            
            // 開始拖拽
            this.isDragging = true;
            sceneManager.setControlsEnabled(false);
            eventManager.emit(EVENTS.DRAG_START, { duration });
        }
    }

    /**
     * 處理拖拽移動
     */
    handleDragMove(coordinates) {
        // 創建平面與計時器表面平行
        const timerBody = this.findTimerBodyInScene();
        if (!timerBody) return;
        
        const plane = new THREE.Plane(
            new THREE.Vector3(0, 0, 1).applyQuaternion(timerBody.quaternion)
        );
        
        // 計算射線與平面的交點
        const intersection = new THREE.Vector3();
        this.raycaster.ray.intersectPlane(plane, intersection);
        
        // 轉換到本地坐標系
        const localPoint = timerBody.worldToLocal(intersection);
        
        // 計算角度
        const angle = Math.atan2(localPoint.y, localPoint.x);
        // 轉換為從12點開始的順時針角度（使用舊代碼的正確公式）
        let normalizedAngle = (-angle + Math.PI / 2) % (Math.PI * 2);
        if (normalizedAngle < 0) normalizedAngle += Math.PI * 2;
        
        // 角度吸附到30秒間隔（舊代碼的關鍵特性）
        const snapAngle = Math.round(normalizedAngle / (Math.PI / 60)) * (Math.PI / 60);
        
        // 計算時間（每個刻度代蠆30秒）
        const totalSeconds = Math.floor((snapAngle / (Math.PI * 2)) * 3600);
        const snappedSeconds = Math.round(totalSeconds / 30) * 30;
        const duration = Math.min(snappedSeconds, 3600);
        
        // 更新狀態
        stateManager.update({
            'timer.duration': duration,
            'timer.currentTime': duration
        });
        
        eventManager.emit(EVENTS.DRAG_MOVE, { duration });
    }

    /**
     * 處理懸停
     */
    handleHover() {
        const intersects = this.raycaster.intersectObjects(this.interactableObjects, true);
        const ringObject = intersects.find(intersect => 
            intersect.object.userData.isClickable
        );
        
        const wasHovering = this.isHovering;
        this.isHovering = !!ringObject;
        
        if (wasHovering !== this.isHovering) {
            eventManager.emit(EVENTS.RING_HOVER, { isHovering: this.isHovering });
            
            // 更新游標
            document.body.style.cursor = this.isHovering ? 'pointer' : 'default';
        }
    }

    /**
     * 尋找計時器主體
     */
    findTimerBody(object) {
        let current = object;
        while (current && current.parent) {
            if (current.userData && current.userData.isTimerBody) {
                return current;
            }
            current = current.parent;
        }
        return null;
    }

    /**
     * 在場景中尋找計時器主體
     */
    findTimerBodyInScene() {
        const scene = sceneManager.getScene();
        let timerBody = null;
        
        scene.traverse((object) => {
            if (object.userData && object.userData.isTimerBody) {
                timerBody = object;
            }
        });
        
        return timerBody;
    }

    /**
     * 添加可交互物件
     */
    addInteractableObject(object) {
        if (!this.interactableObjects.includes(object)) {
            this.interactableObjects.push(object);
        }
    }

    /**
     * 移除可交互物件
     */
    removeInteractableObject(object) {
        const index = this.interactableObjects.indexOf(object);
        if (index !== -1) {
            this.interactableObjects.splice(index, 1);
        }
    }

    /**
     * 清除所有可交互物件
     */
    clearInteractableObjects() {
        this.interactableObjects = [];
    }

    /**
     * 獲取當前懸停狀態
     */
    getHoverState() {
        return this.isHovering;
    }

    /**
     * 獲取拖拽狀態
     */
    getDragState() {
        return this.isDragging;
    }

    /**
     * 強制停止拖拽
     */
    stopDragging() {
        if (this.isDragging) {
            this.isDragging = false;
            sceneManager.setControlsEnabled(true);
            eventManager.emit(EVENTS.DRAG_END);
        }
    }

    /**
     * 獲取所有場景物件
     */
    getAllSceneObjects() {
        const scene = sceneManager.getScene();
        const objects = [];
        
        scene.traverse((object) => {
            if (object.isMesh) {
                objects.push(object);
            }
        });
        
        return objects;
    }

    /**
     * 處理一般點擊（刻度、數字等）
     */
    handleGeneralClick(intersection) {
        const object = intersection.object;
        const point = intersection.point;
        
        // 檢查是否點擊了計時器相關物件
        const timerBody = this.findTimerBody(object);
        if (timerBody) {
            // 將點擊位置轉換為時間
            const localPoint = timerBody.worldToLocal(point.clone());
            const distance = Math.sqrt(localPoint.x * localPoint.x + localPoint.y * localPoint.y);
            
            // 如果點擊在合理的範圍內（刻度區域）
            if (distance >= 0.8 && distance <= 1.3) {
                // 計算點擊的角度
                const angle = Math.atan2(localPoint.y, localPoint.x);
                // 轉換為從12點開始的順時針角度（使用舊代碼的正確公式）
                let normalizedAngle = (-angle + Math.PI / 2) % (Math.PI * 2);
                if (normalizedAngle < 0) normalizedAngle += Math.PI * 2;
                
                // 角度吸附到30秒間隔（舊代碼的關鍵特性）
                const snapAngle = Math.round(normalizedAngle / (Math.PI / 60)) * (Math.PI / 60);
                
                // 計算時間（每個刻度代蠆30秒）
                const totalSeconds = Math.floor((snapAngle / (Math.PI * 2)) * 3600);
                const snappedSeconds = Math.round(totalSeconds / 30) * 30;
                const duration = Math.min(snappedSeconds, 3600);
                
                if (duration > 0 && duration <= 3600) {
                    // 停止警報聲和閃爍
                    eventManager.emit(EVENTS.FLASH_STOP);
                    
                    // 更新計時器
                    stateManager.update({
                        'timer.duration': duration,
                        'timer.currentTime': duration,
                        'timer.isRunning': false,
                        'state.isInitialState': false
                    });
                    
                    eventManager.emit(EVENTS.TIMER_RESET, { duration });
                    
                    console.log(`點擊刻度設置時間: ${Math.floor(duration/60)}分鐘 (角度: ${(snapAngle * 180 / Math.PI).toFixed(1)}°)`);
                }
            }
        }
    }

    /**
     * 銷毀交互系統
     */
    destroy() {
        this.clearInteractableObjects();
        this.stopDragging();
        document.body.style.cursor = 'default';
    }
}

// 創建全局交互系統實例
export const interactionSystem = new InteractionSystem();