import * as THREE from 'three';
import { eventManager, EVENTS } from '../core/EventManager.js';
import { stateManager } from '../core/StateManager.js';
import { themeSystem } from '../systems/ThemeSystem.js';
import { MathUtils } from '../utils/MathUtils.js';
import { SIZES, RADIUS, Z_INDEX } from '../config/constants.js';

/**
 * 指針和中心旋鈕組件
 */
export class HandAndKnob {
    constructor(timerBody) {
        this.timerBody = timerBody;
        this.handGroup = null;
        this.hand = null;
        this.center = null;
        this.isInitialState = true;
        
        this.init();
        this.setupEventListeners();
    }

    /**
     * 初始化指針和旋鈕
     */
    init() {
        this.createHandGroup();
        this.createHand();
        this.createCenterKnob();
        this.registerWithThemeSystem();
    }

    /**
     * 設置事件監聽器
     */
    setupEventListeners() {
        // 監聽主題變更
        eventManager.on(EVENTS.THEME_APPLY, () => {
            this.updateTheme();
        });

        // 監聽計時器更新
        eventManager.on(EVENTS.TIMER_TICK, (data) => {
            this.updateHandPosition(data.currentTime, data.duration);
        });

        // 監聽計時器重置
        eventManager.on(EVENTS.TIMER_RESET, (data) => {
            this.resetToInitialState();
            if (data.duration) {
                this.updateHandFromDuration(data.duration);
            }
        });

        // 監聽拖拽事件
        eventManager.on(EVENTS.DRAG_START, () => {
            if (this.isInitialState) {
                this.exitInitialState();
            }
        });

        // 監聽拖拽移動事件
        eventManager.on(EVENTS.DRAG_MOVE, (data) => {
            this.updateHandFromDuration(data.duration);
        });
    }

    /**
     * 創建指針組
     */
    createHandGroup() {
        this.handGroup = new THREE.Group();
        this.handGroup.position.z = Z_INDEX.HAND_GROUP;
        this.timerBody.addChild(this.handGroup);
    }

    /**
     * 創建指針
     */
    createHand() {
        const handGeometry = new THREE.BoxGeometry(
            RADIUS.HAND,
            SIZES.HAND.WIDTH,
            SIZES.HAND.DEPTH
        );
        
        const currentTheme = themeSystem.getCurrentThemeConfig();
        const handMaterial = new THREE.MeshPhongMaterial({
            color: currentTheme.SCHEME.HAND
        });

        this.hand = new THREE.Mesh(handGeometry, handMaterial);
        this.hand.geometry.translate(-RADIUS.HAND / 2, 0, 0);
        this.hand.rotation.z = -Math.PI / 2;
        this.handGroup.add(this.hand);
    }

    /**
     * 創建中心旋鈕
     */
    createCenterKnob() {
        const centerGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.02, 32);
        const currentTheme = themeSystem.getCurrentThemeConfig();
        const centerMaterial = new THREE.MeshPhongMaterial({
            color: currentTheme.SCHEME.CENTER_KNOB
        });

        this.center = new THREE.Mesh(centerGeometry, centerMaterial);
        this.center.rotation.x = Math.PI / 2;
        this.handGroup.add(this.center);
    }

    /**
     * 更新指針位置
     */
    updateHandPosition(currentTime, duration) {
        if (!this.handGroup) return;

        const angle = MathUtils.calculateTimeAngle(currentTime, duration);
        this.handGroup.rotation.z = angle;
    }

    /**
     * 根據持續時間更新指針位置
     */
    updateHandFromDuration(duration) {
        if (!this.handGroup) return;

        // 計算指針應該指向的位置（使用舊代碼的正確公式）
        // 與 initializeProgress 中的邏輯一致
        const maxAngle = Math.PI * 2;
        const timePosition = (duration / 3600) * maxAngle;
        const initialAngle = Math.PI / 2 - timePosition; // 使用舊代碼的公式
        
        this.handGroup.rotation.z = initialAngle;
    }

    /**
     * 設置指針角度
     */
    setHandAngle(angle) {
        if (this.handGroup) {
            this.handGroup.rotation.z = angle;
        }
    }

    /**
     * 重置到初始狀態
     */
    resetToInitialState() {
        this.isInitialState = true;
        if (this.hand) {
            this.hand.rotation.z = -Math.PI / 2;
        }
    }

    /**
     * 退出初始狀態
     */
    exitInitialState() {
        if (this.isInitialState) {
            this.isInitialState = false;
            if (this.hand) {
                this.hand.rotation.z = Math.PI;
            }
        }
    }

    /**
     * 更新主題
     */
    updateTheme() {
        const currentTheme = themeSystem.getCurrentThemeConfig();
        
        if (this.hand) {
            this.hand.material.color.setHex(currentTheme.SCHEME.HAND);
        }
        
        if (this.center) {
            this.center.material.color.setHex(currentTheme.SCHEME.CENTER_KNOB);
        }
    }

    /**
     * 註冊到主題系統
     */
    registerWithThemeSystem() {
        themeSystem.registerThemeObject('hand', this.hand, 'HAND');
        themeSystem.registerThemeObject('centerKnob', this.center, 'CENTER_KNOB');
    }

    /**
     * 獲取指針組
     */
    getHandGroup() {
        return this.handGroup;
    }

    /**
     * 獲取指針
     */
    getHand() {
        return this.hand;
    }

    /**
     * 獲取中心旋鈕
     */
    getCenterKnob() {
        return this.center;
    }

    /**
     * 是否為初始狀態
     */
    isInInitialState() {
        return this.isInitialState;
    }

    /**
     * 銷毀指針和旋鈕
     */
    destroy() {
        if (this.hand) {
            this.hand.geometry.dispose();
            this.hand.material.dispose();
        }
        
        if (this.center) {
            this.center.geometry.dispose();
            this.center.material.dispose();
        }
        
        themeSystem.unregisterThemeObject('hand');
        themeSystem.unregisterThemeObject('centerKnob');
    }
}

export function createHandAndKnob(timerBody) {
    return new HandAndKnob(timerBody);
}