import * as THREE from 'three';
import { eventManager, EVENTS } from '../core/EventManager.js';
import { stateManager } from '../core/StateManager.js';
import { themeSystem } from '../systems/ThemeSystem.js';
import { GeometryUtils } from '../utils/GeometryUtils.js';
import { SIZES, POSITION_OFFSET, Z_INDEX, BUTTON_EFFECTS } from '../config/constants.js';
import { BUTTON_COLORS } from '../config/themes.js';

/**
 * 按鈕組件 - 管理所有按鈕
 */
export class Buttons {
    constructor(timerBody) {
        this.timerBody = timerBody;
        this.buttons = {
            green: null,
            orange: null,
            back: null
        };
        this.buttonStates = {
            green: false,
            orange: false
        };
        
        this.init();
        this.setupEventListeners();
    }

    /**
     * 初始化按鈕
     */
    init() {
        this.createGreenButton();
        this.createOrangeButton();
        this.createBackButton();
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

        // 監聽按鈕點擊事件
        eventManager.on(EVENTS.BUTTON_GREEN_CLICK, () => {
            this.handleGreenButtonClick();
        });

        eventManager.on(EVENTS.BUTTON_ORANGE_CLICK, () => {
            this.handleOrangeButtonClick();
        });

        eventManager.on(EVENTS.BUTTON_BACK_CLICK, () => {
            this.handleBackButtonClick();
        });

        // 監聽音效狀態變更
        stateManager.watch('sound.alarmSound.muted', (isMuted) => {
            this.updateBackButtonColor(isMuted);
        });
    }

    /**
     * 創建綠色按鈕
     */
    createGreenButton() {
        const greenShape = GeometryUtils.createRoundedRectShape(
            SIZES.BUTTONS.GREEN.WIDTH,
            SIZES.BUTTONS.GREEN.HEIGHT,
            0.08
        );

        const greenExtrudeSettings = GeometryUtils.createExtrudeSettings(
            SIZES.BUTTONS.GREEN.DEPTH,
            0.03,
            0.03,
            5
        );

        const greenButtonGeometry = new THREE.ExtrudeGeometry(greenShape, greenExtrudeSettings);
        const greenButtonMaterial = GeometryUtils.createButtonMaterial(
            BUTTON_COLORS.GREEN.BASE,
            BUTTON_COLORS.GREEN.EMISSIVE,
            0
        );

        this.buttons.green = new THREE.Mesh(greenButtonGeometry, greenButtonMaterial);
        this.buttons.green.position.set(
            POSITION_OFFSET.BUTTONS.X.GREEN,
            POSITION_OFFSET.BUTTONS.Y.GREEN,
            POSITION_OFFSET.BUTTONS.Z.GREEN
        );
        this.buttons.green.rotation.x = Math.PI;
        this.buttons.green.userData.isButton = true;
        this.buttons.green.userData.buttonType = 'green';
        
        this.timerBody.addChild(this.buttons.green);
    }

    /**
     * 創建橙色按鈕
     */
    createOrangeButton() {
        const orangeButtonGeometry = new THREE.CylinderGeometry(
            SIZES.BUTTONS.ORANGE.RADIUS,
            SIZES.BUTTONS.ORANGE.RADIUS,
            SIZES.BUTTONS.ORANGE.HEIGHT,
            32
        );

        const orangeButtonMaterial = GeometryUtils.createButtonMaterial(
            BUTTON_COLORS.ORANGE.BASE,
            BUTTON_COLORS.ORANGE.EMISSIVE,
            0
        );

        this.buttons.orange = new THREE.Mesh(orangeButtonGeometry, orangeButtonMaterial);
        this.buttons.orange.position.set(
            POSITION_OFFSET.BUTTONS.X.ORANGE,
            POSITION_OFFSET.BUTTONS.Y.ORANGE,
            POSITION_OFFSET.BUTTONS.Z.ORANGE
        );
        this.buttons.orange.userData.isButton = true;
        this.buttons.orange.userData.buttonType = 'orange';
        
        this.timerBody.addChild(this.buttons.orange);
    }

    /**
     * 創建背面按鈕
     */
    createBackButton() {
        const shape = GeometryUtils.createRoundedRectShape(
            SIZES.BUTTONS.BACK.WIDTH,
            SIZES.BUTTONS.BACK.HEIGHT,
            0.05
        );

        const extrudeSettings = GeometryUtils.createExtrudeSettings(
            SIZES.BUTTONS.BACK.DEPTH,
            0.02,
            0.02,
            5
        );

        const backButtonGeometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        const isMuted = stateManager.get('sound.alarmSound.muted');
        const backButtonMaterial = GeometryUtils.createButtonMaterial(
            isMuted ? BUTTON_COLORS.BACK.BASE.MUTED : BUTTON_COLORS.BACK.BASE.UNMUTED,
            isMuted ? BUTTON_COLORS.BACK.EMISSIVE.MUTED : BUTTON_COLORS.BACK.EMISSIVE.UNMUTED,
            0
        );

        this.buttons.back = new THREE.Mesh(backButtonGeometry, backButtonMaterial);
        this.buttons.back.position.set(
            POSITION_OFFSET.BUTTONS.X.BACK,
            POSITION_OFFSET.BUTTONS.Y.BACK,
            POSITION_OFFSET.BUTTONS.Z.BACK
        );
        this.buttons.back.rotation.x = Math.PI;
        this.buttons.back.userData.isButton = true;
        this.buttons.back.userData.buttonType = 'back';
        
        this.timerBody.addChild(this.buttons.back);
    }

    /**
     * 處理綠色按鈕點擊
     */
    handleGreenButtonClick() {
        this.buttonStates.green = !this.buttonStates.green;
        
        if (this.buttonStates.green) {
            // 按下狀態
            this.buttons.green.position.set(
                POSITION_OFFSET.BUTTONS.X.GREEN,
                POSITION_OFFSET.BUTTONS.Y.GREEN + BUTTON_EFFECTS.DOWN.Y_OFFSET,
                POSITION_OFFSET.BUTTONS.Z.GREEN
            );
            this.buttons.green.material.emissiveIntensity = BUTTON_EFFECTS.DOWN.INTENSITY;
            
            // 暫停計時器
            eventManager.emit(EVENTS.TIMER_PAUSE);
        } else {
            // 彈起狀態
            this.buttons.green.position.set(
                POSITION_OFFSET.BUTTONS.X.GREEN,
                POSITION_OFFSET.BUTTONS.Y.GREEN,
                POSITION_OFFSET.BUTTONS.Z.GREEN
            );
            this.buttons.green.material.emissiveIntensity = 0;
            
            // 恢復計時器
            const currentTime = stateManager.get('timer.currentTime');
            if (currentTime > 0) {
                eventManager.emit(EVENTS.TIMER_RESUME);
            }
        }
    }

    /**
     * 處理橙色按鈕點擊
     */
    handleOrangeButtonClick() {
        // 按下效果
        this.buttons.orange.position.set(
            POSITION_OFFSET.BUTTONS.X.ORANGE,
            POSITION_OFFSET.BUTTONS.Y.ORANGE + BUTTON_EFFECTS.DOWN.Y_OFFSET,
            POSITION_OFFSET.BUTTONS.Z.ORANGE
        );
        this.buttons.orange.material.emissiveIntensity = BUTTON_EFFECTS.DOWN.INTENSITY;
        
        // 設定預設時間並開始計時
        const defaultMinutes = 25;
        stateManager.set('timer.duration', defaultMinutes * 60);
        stateManager.set('timer.currentTime', defaultMinutes * 60);
        eventManager.emit(EVENTS.TIMER_START);
        
        // 100ms 後彈起
        setTimeout(() => {
            this.buttons.orange.position.set(
                POSITION_OFFSET.BUTTONS.X.ORANGE,
                POSITION_OFFSET.BUTTONS.Y.ORANGE,
                POSITION_OFFSET.BUTTONS.Z.ORANGE
            );
            this.buttons.orange.material.emissiveIntensity = 0;
        }, 100);
    }

    /**
     * 處理背面按鈕點擊
     */
    handleBackButtonClick() {
        eventManager.emit(EVENTS.AUDIO_MUTE);
    }

    /**
     * 更新背面按鈕顏色
     */
    updateBackButtonColor(isMuted) {
        if (this.buttons.back) {
            const color = isMuted ? BUTTON_COLORS.BACK.BASE.MUTED : BUTTON_COLORS.BACK.BASE.UNMUTED;
            const emissive = isMuted ? BUTTON_COLORS.BACK.EMISSIVE.MUTED : BUTTON_COLORS.BACK.EMISSIVE.UNMUTED;
            
            this.buttons.back.material.color.setHex(color);
            this.buttons.back.material.emissive.setHex(emissive);
        }
    }

    /**
     * 更新主題
     */
    updateTheme() {
        // 按鈕顏色通常不隨主題變化，但可以在這裡實現特殊的主題效果
    }

    /**
     * 註冊到主題系統
     */
    registerWithThemeSystem() {
        // 可以註冊按鈕到主題系統，如果需要的話
    }

    /**
     * 重置按鈕狀態
     */
    resetButtonStates() {
        this.buttonStates.green = false;
        this.buttonStates.orange = false;
        
        // 重置綠色按鈕位置
        this.buttons.green.position.set(
            POSITION_OFFSET.BUTTONS.X.GREEN,
            POSITION_OFFSET.BUTTONS.Y.GREEN,
            POSITION_OFFSET.BUTTONS.Z.GREEN
        );
        this.buttons.green.material.emissiveIntensity = 0;
        
        // 重置橙色按鈕位置
        this.buttons.orange.position.set(
            POSITION_OFFSET.BUTTONS.X.ORANGE,
            POSITION_OFFSET.BUTTONS.Y.ORANGE,
            POSITION_OFFSET.BUTTONS.Z.ORANGE
        );
        this.buttons.orange.material.emissiveIntensity = 0;
    }

    /**
     * 獲取按鈕
     */
    getButtons() {
        return this.buttons;
    }

    /**
     * 檢查是否為按鈕
     */
    isButton(object) {
        return object && object.userData && object.userData.isButton;
    }

    /**
     * 獲取按鈕類型
     */
    getButtonType(object) {
        return object && object.userData ? object.userData.buttonType : null;
    }

    /**
     * 銷毀按鈕
     */
    destroy() {
        Object.values(this.buttons).forEach(button => {
            if (button) {
                button.geometry.dispose();
                button.material.dispose();
            }
        });
    }
}

export function createButtons(timerBody) {
    return new Buttons(timerBody);
}