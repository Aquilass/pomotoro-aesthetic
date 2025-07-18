import * as THREE from 'three';
import { eventManager, EVENTS } from '../core/EventManager.js';
import { themeSystem } from '../systems/ThemeSystem.js';
import { GeometryUtils } from '../utils/GeometryUtils.js';
import { SIZES, INITIAL_ROTATION } from '../config/constants.js';

/**
 * 計時器主體組件 - 管理3D計時器主體
 */
export class TimerBody {
    constructor(sceneManager) {
        this.sceneManager = sceneManager;
        this.timerBody = null;
        this.material = null;
        
        this.init();
        this.setupEventListeners();
    }

    /**
     * 初始化計時器主體
     */
    init() {
        this.createTimerBody();
        this.registerWithThemeSystem();
    }

    /**
     * 設置事件監聽器
     */
    setupEventListeners() {
        // 監聽主題變更事件
        eventManager.on(EVENTS.THEME_APPLY, () => {
            this.updateTheme();
        });
    }

    /**
     * 創建計時器主體
     */
    createTimerBody() {
        // 創建圓角矩形形狀
        const shape = GeometryUtils.createRoundedRectShape(
            SIZES.BOX.WIDTH - 0.1,  // 減小一點以補償斜角
            SIZES.BOX.HEIGHT - 0.1,
            0.15  // 較大的圓角半徑
        );

        // 設置擠出參數
        const extrudeSettings = GeometryUtils.createExtrudeSettings(
            SIZES.BOX.DEPTH,
            0.05,  // 較大的斜角厚度
            0.05,  // 較大的斜角大小
            5      // 斜角分段數
        );

        // 創建幾何體
        const bodyGeometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);

        // 獲取當前主題顏色
        const currentTheme = themeSystem.getCurrentThemeConfig();
        
        // 創建材質
        this.material = GeometryUtils.createBasicMaterial(
            currentTheme.SCHEME.BOX,
            {
                flatShading: false,
                shininess: 30,
                specular: 0x444444,
                metalness: 0.1,
                roughness: 0.5,
                transparent: true,
                opacity: 1
            }
        );

        // 創建網格
        this.timerBody = new THREE.Mesh(bodyGeometry, this.material);

        // 設置位置和旋轉
        this.timerBody.position.z = -SIZES.BOX.DEPTH / 2;
        this.timerBody.rotation.x = INITIAL_ROTATION.X;
        this.timerBody.rotation.y = INITIAL_ROTATION.Y;
        this.timerBody.rotation.z = INITIAL_ROTATION.Z;

        // 啟用陰影
        this.timerBody.castShadow = true;
        this.timerBody.receiveShadow = true;

        // 添加到場景
        this.sceneManager.addObject(this.timerBody);
    }

    /**
     * 註冊到主題系統
     */
    registerWithThemeSystem() {
        themeSystem.registerThemeObject('timerBody', this.timerBody, 'BOX');
    }

    /**
     * 更新主題
     */
    updateTheme() {
        const currentTheme = themeSystem.getCurrentThemeConfig();
        if (this.material) {
            this.material.color.setHex(currentTheme.SCHEME.BOX);
        }
    }

    /**
     * 設置透明度
     * @param {number} opacity - 透明度 (0-1)
     */
    setOpacity(opacity) {
        if (this.material) {
            this.material.opacity = opacity;
            this.material.transparent = opacity < 1;
        }
    }

    /**
     * 獲取透明度
     * @returns {number} 透明度
     */
    getOpacity() {
        return this.material ? this.material.opacity : 1;
    }

    /**
     * 設置可見性
     * @param {boolean} visible - 是否可見
     */
    setVisible(visible) {
        if (this.timerBody) {
            this.timerBody.visible = visible;
        }
    }

    /**
     * 獲取可見性
     * @returns {boolean} 是否可見
     */
    getVisible() {
        return this.timerBody ? this.timerBody.visible : false;
    }

    /**
     * 設置位置
     * @param {number} x - X座標
     * @param {number} y - Y座標
     * @param {number} z - Z座標
     */
    setPosition(x, y, z) {
        if (this.timerBody) {
            this.timerBody.position.set(x, y, z);
        }
    }

    /**
     * 獲取位置
     * @returns {THREE.Vector3} 位置向量
     */
    getPosition() {
        return this.timerBody ? this.timerBody.position.clone() : new THREE.Vector3();
    }

    /**
     * 設置旋轉
     * @param {number} x - X軸旋轉
     * @param {number} y - Y軸旋轉
     * @param {number} z - Z軸旋轉
     */
    setRotation(x, y, z) {
        if (this.timerBody) {
            this.timerBody.rotation.set(x, y, z);
        }
    }

    /**
     * 獲取旋轉
     * @returns {THREE.Euler} 旋轉歐拉角
     */
    getRotation() {
        return this.timerBody ? this.timerBody.rotation.clone() : new THREE.Euler();
    }

    /**
     * 設置縮放
     * @param {number} x - X軸縮放
     * @param {number} y - Y軸縮放
     * @param {number} z - Z軸縮放
     */
    setScale(x, y, z) {
        if (this.timerBody) {
            this.timerBody.scale.set(x, y, z);
        }
    }

    /**
     * 獲取縮放
     * @returns {THREE.Vector3} 縮放向量
     */
    getScale() {
        return this.timerBody ? this.timerBody.scale.clone() : new THREE.Vector3(1, 1, 1);
    }

    /**
     * 添加子物件
     * @param {THREE.Object3D} child - 子物件
     */
    addChild(child) {
        if (this.timerBody) {
            this.timerBody.add(child);
        }
    }

    /**
     * 移除子物件
     * @param {THREE.Object3D} child - 子物件
     */
    removeChild(child) {
        if (this.timerBody) {
            this.timerBody.remove(child);
        }
    }

    /**
     * 獲取所有子物件
     * @returns {THREE.Object3D[]} 子物件數組
     */
    getChildren() {
        return this.timerBody ? this.timerBody.children : [];
    }

    /**
     * 世界座標轉本地座標
     * @param {THREE.Vector3} worldPosition - 世界座標
     * @returns {THREE.Vector3} 本地座標
     */
    worldToLocal(worldPosition) {
        if (this.timerBody) {
            return this.timerBody.worldToLocal(worldPosition);
        }
        return worldPosition.clone();
    }

    /**
     * 本地座標轉世界座標
     * @param {THREE.Vector3} localPosition - 本地座標
     * @returns {THREE.Vector3} 世界座標
     */
    localToWorld(localPosition) {
        if (this.timerBody) {
            return this.timerBody.localToWorld(localPosition);
        }
        return localPosition.clone();
    }

    /**
     * 獲取3D物件
     * @returns {THREE.Mesh} 3D物件
     */
    getObject() {
        return this.timerBody;
    }

    /**
     * 獲取材質
     * @returns {THREE.Material} 材質
     */
    getMaterial() {
        return this.material;
    }

    /**
     * 設置材質
     * @param {THREE.Material} material - 新材質
     */
    setMaterial(material) {
        if (this.timerBody) {
            this.material = material;
            this.timerBody.material = material;
        }
    }

    /**
     * 更新材質屬性
     * @param {Object} properties - 材質屬性
     */
    updateMaterialProperties(properties) {
        if (this.material) {
            Object.assign(this.material, properties);
            this.material.needsUpdate = true;
        }
    }

    /**
     * 計算邊界框
     * @returns {THREE.Box3} 邊界框
     */
    getBoundingBox() {
        if (this.timerBody) {
            const box = new THREE.Box3();
            box.setFromObject(this.timerBody);
            return box;
        }
        return new THREE.Box3();
    }

    /**
     * 計算邊界球
     * @returns {THREE.Sphere} 邊界球
     */
    getBoundingSphere() {
        if (this.timerBody) {
            const sphere = new THREE.Sphere();
            sphere.setFromPoints(this.timerBody.geometry.attributes.position.array);
            return sphere;
        }
        return new THREE.Sphere();
    }

    /**
     * 銷毀計時器主體
     */
    destroy() {
        if (this.timerBody) {
            // 移除所有子物件
            while (this.timerBody.children.length > 0) {
                this.timerBody.remove(this.timerBody.children[0]);
            }
            
            // 從場景中移除
            this.sceneManager.removeObject(this.timerBody);
            
            // 清理幾何體和材質
            if (this.timerBody.geometry) {
                this.timerBody.geometry.dispose();
            }
            
            if (this.material) {
                this.material.dispose();
            }
        }
        
        // 從主題系統中取消註冊
        themeSystem.unregisterThemeObject('timerBody');
        
        this.timerBody = null;
        this.material = null;
    }
}

// 導出創建函數
export function createTimerBody(sceneManager) {
    return new TimerBody(sceneManager);
}