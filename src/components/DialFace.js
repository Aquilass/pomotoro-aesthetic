import * as THREE from 'three';
import { eventManager, EVENTS } from '../core/EventManager.js';
import { stateManager } from '../core/StateManager.js';
import { themeSystem } from '../systems/ThemeSystem.js';
import { GeometryUtils } from '../utils/GeometryUtils.js';
import { RADIUS, Z_INDEX } from '../config/constants.js';

/**
 * 表盤組件 - 管理3D表盤面板
 */
export class DialFace {
    constructor(timerBody) {
        this.timerBody = timerBody;
        this.greyFace = null;
        this.backgroundRing = null;
        this.progressSegments = [];
        this.clickableRing = null;
        this.isHovering = false;
        
        this.init();
        this.setupEventListeners();
    }

    /**
     * 初始化表盤
     */
    init() {
        this.createDialFace();
        this.createBackgroundRing();
        this.createProgressSegments();
        this.createClickableRing();
        this.createTicks();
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
            this.updateProgress(data.currentTime, data.duration);
        });

        // 監聽拖拽移動
        eventManager.on(EVENTS.DRAG_MOVE, (data) => {
            this.updateProgressFromDuration(data.duration);
        });

        // 監聽閃爍效果
        eventManager.on(EVENTS.FLASH_START, () => {
            this.startFlashing();
        });

        eventManager.on(EVENTS.FLASH_STOP, () => {
            this.stopFlashing();
        });
    }

    /**
     * 創建表盤面
     */
    createDialFace() {
        const faceGeometry = new THREE.CircleGeometry(0.9, 64);
        const currentTheme = themeSystem.getCurrentThemeConfig();
        
        const greyMaterial = new THREE.MeshPhongMaterial({
            color: currentTheme.SCHEME.FACE,
            side: THREE.DoubleSide,
            depthWrite: true,
            depthTest: true,
            emissive: 0xFFFFFF,
            emissiveIntensity: 0
        });

        this.greyFace = new THREE.Mesh(faceGeometry, greyMaterial);
        this.greyFace.position.z = Z_INDEX.GREY_FACE;
        this.timerBody.addChild(this.greyFace);
    }

    /**
     * 創建背景環
     */
    createBackgroundRing() {
        const backgroundRingGeometry = new THREE.RingGeometry(
            RADIUS.BACKGROUND_RING.INNER,
            RADIUS.BACKGROUND_RING.OUTER,
            64
        );
        
        const currentTheme = themeSystem.getCurrentThemeConfig();
        const backgroundRingMaterial = new THREE.MeshPhongMaterial({
            color: currentTheme.SCHEME.BACKGROUND_RING,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 1,
            depthWrite: false,
            depthTest: true,
            blending: THREE.NormalBlending
        });

        this.backgroundRing = new THREE.Mesh(backgroundRingGeometry, backgroundRingMaterial);
        this.backgroundRing.position.z = Z_INDEX.BACKGROUND_RING;
        this.timerBody.addChild(this.backgroundRing);
    }

    /**
     * 創建進度段
     */
    createProgressSegments() {
        const segments = 3600;
        const currentTheme = themeSystem.getCurrentThemeConfig();
        
        for (let i = 0; i < segments; i++) {
            const startAngle = -(i / segments) * Math.PI * 2 + Math.PI / 2;
            const segmentGeometry = new THREE.CircleGeometry(0.9, 1, 
                startAngle,
                -(1 / segments) * Math.PI * 2);
            
            const segmentMaterial = new THREE.MeshPhongMaterial({
                color: currentTheme.SCHEME.PROGRESS,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.8,
                depthWrite: false,
                depthTest: true,
                emissive: 0xFFFFFF,
                emissiveIntensity: 0
            });

            const segment = new THREE.Mesh(segmentGeometry, segmentMaterial);
            segment.position.z = Z_INDEX.PROGRESS_SEGMENTS;
            segment.visible = false;
            this.progressSegments.push(segment);
            this.timerBody.addChild(segment);
        }
    }

    /**
     * 創建可點擊環
     */
    createClickableRing() {
        const ringGeometry = new THREE.RingGeometry(
            RADIUS.RING.INNER,
            RADIUS.RING.OUTER,
            64
        );
        
        const ringMaterial = GeometryUtils.createRingMaterial(0xFF9800, 0);
        this.clickableRing = new THREE.Mesh(ringGeometry, ringMaterial);
        this.clickableRing.position.z = Z_INDEX.CLICKABLE_RING;
        this.clickableRing.userData.isClickable = true;
        
        // 懸停效果
        this.clickableRing.onBeforeRender = () => {
            if (this.isHovering) {
                this.clickableRing.material.opacity = 0.3;
                this.clickableRing.material.color.setHex(0xFF9800);
            } else {
                this.clickableRing.material.opacity = 0;
            }
        };
        
        this.timerBody.addChild(this.clickableRing);
    }

    /**
     * 創建刻度
     */
    createTicks() {
        const currentTheme = themeSystem.getCurrentThemeConfig();
        
        for (let i = 0; i < 60; i++) {
            const isMainTick = i % 5 === 0;
            
            const tickGeometry = new THREE.BoxGeometry(
                0.02,
                isMainTick ? 0.15 : 0.1,
                0.01
            );
            
            const tickMaterial = new THREE.MeshPhongMaterial({
                color: currentTheme.TIMER.HEX,
                transparent: !isMainTick,
                opacity: isMainTick ? 1 : 0.5
            });

            const tick = new THREE.Mesh(tickGeometry, tickMaterial);
            
            const angle = (i / 60) * Math.PI * 2;
            const radius = RADIUS.TICKS;
            
            tick.position.set(
                Math.sin(angle) * radius,
                Math.cos(angle) * radius,
                Z_INDEX.TICKS
            );
            
            tick.rotation.z = -angle;
            this.timerBody.addChild(tick);

            // 添加數字（每5分鐘）
            if (isMainTick) {
                const displayMinutes = i === 0 ? 60 : i; // 0分鐘位置顯示為60
                this.createNumberLabel(displayMinutes, angle);
            }
        }
    }

    /**
     * 創建數字標籤
     */
    createNumberLabel(minutes, angle) {
        const texture = GeometryUtils.createTextTexture(minutes.toString(), {
            width: 256,
            height: 256,
            font: '900 96px Arial',
            color: themeSystem.getCurrentThemeConfig().TIMER.CSS,
            align: 'center',
            baseline: 'middle',
            strokeWidth: 4
        });

        const textGeometry = new THREE.PlaneGeometry(0.15, 0.15);
        const textMaterial = new THREE.MeshLambertMaterial({
            map: texture,
            transparent: true,
            opacity: 1,
            side: THREE.DoubleSide,
            depthTest: false,
            depthWrite: false
        });

        const textMesh = new THREE.Mesh(textGeometry, textMaterial);
        textMesh.renderOrder = 9999;

        const textRadius = RADIUS.NUMBERS;
        textMesh.position.set(
            Math.sin(angle) * textRadius,
            Math.cos(angle) * textRadius,
            Z_INDEX.NUMBERS + 0.01
        );

        // 補償整體傾斜角度
        textMesh.rotation.x = -(-Math.PI / 11);
        textMesh.rotation.y = -(-Math.PI / 360);
        textMesh.rotation.z = 0;

        this.timerBody.addChild(textMesh);
    }

    /**
     * 更新進度
     */
    updateProgress(currentTime, duration) {
        const totalSegments = this.progressSegments.length;
        const visibleSegments = Math.floor((currentTime / 3600) * totalSegments);
        
        this.progressSegments.forEach((segment, index) => {
            segment.visible = index < visibleSegments;
        });
    }

    /**
     * 根據持續時間更新進度
     */
    updateProgressFromDuration(duration) {
        const totalSegments = this.progressSegments.length;
        const visibleSegments = Math.floor((duration / 3600) * totalSegments);
        
        this.progressSegments.forEach((segment, index) => {
            segment.visible = index < visibleSegments;
        });
    }

    /**
     * 更新主題
     */
    updateTheme() {
        const currentTheme = themeSystem.getCurrentThemeConfig();
        
        if (this.greyFace) {
            this.greyFace.material.color.setHex(currentTheme.SCHEME.FACE);
        }
        
        if (this.backgroundRing) {
            this.backgroundRing.material.color.setHex(currentTheme.SCHEME.BACKGROUND_RING);
        }
        
        this.progressSegments.forEach(segment => {
            segment.material.color.setHex(currentTheme.SCHEME.PROGRESS);
        });
    }

    /**
     * 註冊到主題系統
     */
    registerWithThemeSystem() {
        themeSystem.registerThemeObject('dialFace', this.greyFace, 'FACE');
        themeSystem.registerThemeObject('backgroundRing', this.backgroundRing, 'BACKGROUND_RING');
        themeSystem.registerThemeObject('progressSegments', this.progressSegments, 'PROGRESS');
    }

    /**
     * 設置懸停狀態
     */
    setHovering(hovering) {
        this.isHovering = hovering;
    }

    /**
     * 獲取可點擊環
     */
    getClickableRing() {
        return this.clickableRing;
    }

    /**
     * 開始閃爍
     */
    startFlashing() {
        if (this.greyFace) {
            this.greyFace.material.emissive = new THREE.Color(0xFFFFFF);
        }
    }

    /**
     * 停止閃爍
     */
    stopFlashing() {
        if (this.greyFace) {
            this.greyFace.material.emissiveIntensity = 0;
        }
        
        this.progressSegments.forEach(segment => {
            segment.material.emissiveIntensity = 0;
        });
    }

    /**
     * 銷毀表盤
     */
    destroy() {
        // 清理所有3D物件
        if (this.greyFace) {
            this.greyFace.geometry.dispose();
            this.greyFace.material.dispose();
        }
        
        if (this.backgroundRing) {
            this.backgroundRing.geometry.dispose();
            this.backgroundRing.material.dispose();
        }
        
        this.progressSegments.forEach(segment => {
            segment.geometry.dispose();
            segment.material.dispose();
        });
        
        if (this.clickableRing) {
            this.clickableRing.geometry.dispose();
            this.clickableRing.material.dispose();
        }
        
        themeSystem.unregisterThemeObject('dialFace');
        themeSystem.unregisterThemeObject('backgroundRing');
        themeSystem.unregisterThemeObject('progressSegments');
    }
}

export function createDialFace(timerBody) {
    return new DialFace(timerBody);
}