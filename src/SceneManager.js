import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { CAMERA, INITIAL_BACKGROUND, RESPONSIVE } from './config.js';

// 場景管理：scene、camera、renderer、OrbitControls、燈光、視窗縮放
export class SceneManager {
    constructor() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(INITIAL_BACKGROUND);

        this.camera = new THREE.PerspectiveCamera(
            75, window.innerWidth / window.innerHeight, 0.1, 1000
        );
        // 使用者透過設定面板調整的相機位置（縮放計算的基準）
        this.userPosition = new THREE.Vector3(
            CAMERA.DEFAULT.X, CAMERA.DEFAULT.Y, CAMERA.DEFAULT.Z
        );

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        document.body.appendChild(this.renderer.domElement);

        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.enableZoom = true;
        this.controls.enablePan = false;
        this.controls.enableRotate = true;
        this.controls.minPolarAngle = Math.PI / 4;
        this.controls.maxPolarAngle = Math.PI / 2.2;
        this.controls.minAzimuthAngle = -Math.PI / 4;
        this.controls.maxAzimuthAngle = Math.PI / 4;
        this.controls.minDistance = 2;
        this.controls.maxDistance = 5;
        this.controls.target.set(0, 0, 0);

        this.addLights();
        this.applyCameraPosition();

        window.addEventListener('resize', () => this.onResize());
    }

    addLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
        mainLight.position.set(2, 4, 2);
        mainLight.castShadow = true;
        this.scene.add(mainLight);

        const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
        fillLight.position.set(-2, 4, -2);
        this.scene.add(fillLight);
    }

    // 依螢幕寬度取得縮放比例（手機拉遠一點）
    getResponsiveScale() {
        return window.innerWidth < RESPONSIVE.BREAKPOINT
            ? RESPONSIVE.SCALE.MOBILE
            : RESPONSIVE.SCALE.DESKTOP;
    }

    applyCameraPosition() {
        // 以 userPosition 為基準套用縮放，避免多次 resize 時比例累乘
        // 手機時相機拉近，讓計時器在小螢幕上佔滿畫面
        const scale = this.getResponsiveScale();
        this.camera.position.copy(this.userPosition).multiplyScalar(scale);
        this.camera.lookAt(0, 0, 0);
    }

    setCameraPosition(x, y, z) {
        this.userPosition.set(x, y, z);
        this.applyCameraPosition();
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.applyCameraPosition();
    }

    setBackground(hex) {
        this.scene.background.setHex(hex);
    }

    render() {
        if (this.controls.enabled) {
            this.controls.update();
        }
        this.renderer.render(this.scene, this.camera);
    }
}
