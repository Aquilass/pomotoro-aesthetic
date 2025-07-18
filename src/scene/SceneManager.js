import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { stateManager } from '../core/StateManager.js';
import { eventManager, EVENTS } from '../core/EventManager.js';
import { CAMERA_CONFIG, CONTROLS_CONFIG, INITIAL_ROTATION } from '../config/constants.js';
import { InputUtils } from '../utils/InputUtils.js';

/**
 * 場景管理器 - 管理3D場景、相機和渲染器
 */
export class SceneManager {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.canvas = null;
        
        this.isInitialized = false;
        this.animationId = null;
        
        this.init();
        this.setupEventListeners();
    }

    /**
     * 初始化場景
     */
    init() {
        this.createScene();
        this.createCamera();
        this.createRenderer();
        this.createControls();
        this.setupLights();
        this.setupEventHandlers();
        
        this.isInitialized = true;
        eventManager.emit(EVENTS.SYSTEM_READY, { manager: 'scene' });
    }

    /**
     * 創建場景
     */
    createScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xFFF4D9);
        
        // 監聽背景色更新
        eventManager.on('scene:background:update', (data) => {
            this.scene.background = new THREE.Color(data.color);
        });
    }

    /**
     * 創建相機
     */
    createCamera() {
        this.camera = new THREE.PerspectiveCamera(
            CAMERA_CONFIG.FOV,
            window.innerWidth / window.innerHeight,
            CAMERA_CONFIG.NEAR,
            CAMERA_CONFIG.FAR
        );
        
        // 設置初始位置
        const cameraState = stateManager.getCameraState();
        this.camera.position.set(
            cameraState.position.x,
            cameraState.position.y,
            cameraState.position.z
        );
        
        this.camera.lookAt(0, 0, 0);
    }

    /**
     * 創建渲染器
     */
    createRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        
        // 啟用陰影
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        this.canvas = this.renderer.domElement;
        document.body.appendChild(this.canvas);
    }

    /**
     * 創建控制器
     */
    createControls() {
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        
        // 配置控制器
        this.controls.enableDamping = CONTROLS_CONFIG.ENABLE_DAMPING;
        this.controls.dampingFactor = CONTROLS_CONFIG.DAMPING_FACTOR;
        this.controls.enableZoom = CONTROLS_CONFIG.ENABLE_ZOOM;
        this.controls.enablePan = CONTROLS_CONFIG.ENABLE_PAN;
        this.controls.enableRotate = CONTROLS_CONFIG.ENABLE_ROTATE;
        this.controls.minPolarAngle = CONTROLS_CONFIG.MIN_POLAR_ANGLE;
        this.controls.maxPolarAngle = CONTROLS_CONFIG.MAX_POLAR_ANGLE;
        this.controls.minAzimuthAngle = CONTROLS_CONFIG.MIN_AZIMUTH_ANGLE;
        this.controls.maxAzimuthAngle = CONTROLS_CONFIG.MAX_AZIMUTH_ANGLE;
        this.controls.minDistance = CONTROLS_CONFIG.MIN_DISTANCE;
        this.controls.maxDistance = CONTROLS_CONFIG.MAX_DISTANCE;
        this.controls.target.set(0, 0, 0);
    }

    /**
     * 設置燈光
     */
    setupLights() {
        // 環境光
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        // 主要方向光
        const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
        mainLight.position.set(2, 4, 2);
        mainLight.castShadow = true;
        
        // 設置陰影參數
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        mainLight.shadow.camera.near = 0.5;
        mainLight.shadow.camera.far = 500;
        mainLight.shadow.camera.left = -10;
        mainLight.shadow.camera.right = 10;
        mainLight.shadow.camera.top = 10;
        mainLight.shadow.camera.bottom = -10;
        
        this.scene.add(mainLight);

        // 填充光
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
        fillLight.position.set(-2, 4, -2);
        this.scene.add(fillLight);
    }

    /**
     * 設置事件處理器
     */
    setupEventHandlers() {
        // 窗口大小調整
        window.addEventListener('resize', this.onWindowResize.bind(this));
        
        // 相機控制事件
        this.controls.addEventListener('change', () => {
            eventManager.emit(EVENTS.SCENE_CAMERA_MOVE, {
                position: this.camera.position.clone(),
                target: this.controls.target.clone()
            });
        });
    }

    /**
     * 設置事件監聽器
     */
    setupEventListeners() {
        // 監聽相機狀態變更
        stateManager.watch('camera.position', (position) => {
            this.updateCameraPosition(position);
        });

        // 監聽場景渲染事件
        eventManager.on(EVENTS.SCENE_RENDER, () => {
            this.render();
        });

        // 監聽場景大小調整事件
        eventManager.on(EVENTS.SCENE_RESIZE, (data) => {
            this.onWindowResize(data);
        });
    }

    /**
     * 窗口大小調整處理
     */
    onWindowResize(data) {
        const width = data?.width || window.innerWidth;
        const height = data?.height || window.innerHeight;
        
        // 響應式調整
        const isMobile = InputUtils.isMobile();
        const scale = isMobile ? 0.7 : 1;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
        
        // 移動設備調整相機位置
        if (isMobile) {
            const cameraState = stateManager.getCameraState();
            this.camera.position.set(
                cameraState.position.x * scale,
                cameraState.position.y * scale,
                cameraState.position.z * scale
            );
        }
        
        eventManager.emit(EVENTS.SYSTEM_RESIZE, { width, height, scale });
    }

    /**
     * 更新相機位置
     * @param {Object} position - 位置對象
     */
    updateCameraPosition(position) {
        if (this.camera) {
            this.camera.position.set(position.x, position.y, position.z);
            this.camera.lookAt(0, 0, 0);
        }
    }

    /**
     * 重置相機位置
     */
    resetCamera() {
        const defaultPosition = CAMERA_CONFIG.POSITION.DEFAULT;
        this.camera.position.set(
            defaultPosition.X,
            defaultPosition.Y,
            defaultPosition.Z
        );
        this.camera.lookAt(0, 0, 0);
        
        // 更新狀態
        stateManager.updateCameraState({
            position: {
                x: defaultPosition.X,
                y: defaultPosition.Y,
                z: defaultPosition.Z
            }
        });
    }

    /**
     * 添加物件到場景
     * @param {THREE.Object3D} object - 3D物件
     */
    addObject(object) {
        if (this.scene) {
            this.scene.add(object);
        }
    }

    /**
     * 從場景移除物件
     * @param {THREE.Object3D} object - 3D物件
     */
    removeObject(object) {
        if (this.scene) {
            this.scene.remove(object);
        }
    }

    /**
     * 啟用/禁用控制器
     * @param {boolean} enabled - 是否啟用
     */
    setControlsEnabled(enabled) {
        if (this.controls) {
            this.controls.enabled = enabled;
            stateManager.set('controls.enabled', enabled);
        }
    }

    /**
     * 獲取場景物件
     * @returns {THREE.Scene} 場景物件
     */
    getScene() {
        return this.scene;
    }

    /**
     * 獲取相機
     * @returns {THREE.PerspectiveCamera} 相機物件
     */
    getCamera() {
        return this.camera;
    }

    /**
     * 獲取渲染器
     * @returns {THREE.WebGLRenderer} 渲染器物件
     */
    getRenderer() {
        return this.renderer;
    }

    /**
     * 獲取控制器
     * @returns {OrbitControls} 控制器物件
     */
    getControls() {
        return this.controls;
    }

    /**
     * 獲取畫布
     * @returns {HTMLCanvasElement} 畫布元素
     */
    getCanvas() {
        return this.canvas;
    }

    /**
     * 渲染場景
     */
    render() {
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }

    /**
     * 更新控制器
     */
    updateControls() {
        if (this.controls && this.controls.enabled) {
            this.controls.update();
        }
    }

    /**
     * 開始動畫循環
     */
    startAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        const animate = () => {
            this.animationId = requestAnimationFrame(animate);
            this.updateControls();
            this.render();
        };
        
        animate();
    }

    /**
     * 停止動畫循環
     */
    stopAnimation() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    /**
     * 射線檢測
     * @param {THREE.Vector2} mousePosition - 鼠標位置
     * @param {THREE.Object3D[]} objects - 檢測物件數組
     * @returns {THREE.Intersection[]} 相交結果
     */
    raycast(mousePosition, objects) {
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mousePosition, this.camera);
        return raycaster.intersectObjects(objects, true);
    }

    /**
     * 截圖
     * @returns {string} 圖片數據URL
     */
    screenshot() {
        this.render();
        return this.renderer.domElement.toDataURL();
    }

    /**
     * 銷毀場景管理器
     */
    destroy() {
        this.stopAnimation();
        
        if (this.controls) {
            this.controls.dispose();
        }
        
        if (this.renderer) {
            this.renderer.dispose();
            if (this.canvas && this.canvas.parentNode) {
                this.canvas.parentNode.removeChild(this.canvas);
            }
        }
        
        if (this.scene) {
            this.scene.clear();
        }
        
        // 移除事件監聽器
        window.removeEventListener('resize', this.onWindowResize.bind(this));
        
        this.isInitialized = false;
    }
}

// 創建全局場景管理器實例
export const sceneManager = new SceneManager();