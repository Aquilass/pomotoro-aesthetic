import * as THREE from 'three';
import { TIMER } from './config.js';

// 互動處理：射線檢測、轉盤點擊／拖曳設定時間、按鈕點擊、觸控對應
export class InteractionManager {
    constructor(sceneManager, model, callbacks) {
        this.sceneManager = sceneManager;
        this.model = model;
        // callbacks: { onRingSelect(seconds), onRingRelease(), onButtonClick(type) }
        this.callbacks = callbacks;

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.isDragging = false;

        // 滑鼠與觸控都綁定：觸控筆電可能同時有兩種輸入，
        // 觸控事件的 preventDefault 會阻止合成滑鼠事件，不會重複觸發
        const canvas = sceneManager.renderer.domElement;
        canvas.addEventListener('mousedown', (e) => this.onPointerDown(e.clientX, e.clientY, e));
        canvas.addEventListener('mousemove', (e) => this.onPointerMove(e.clientX, e.clientY));
        canvas.addEventListener('mouseup', () => this.onPointerUp());

        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.onPointerDown(touch.clientX, touch.clientY, e);
        }, { passive: false });
        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.onPointerMove(touch.clientX, touch.clientY);
        }, { passive: false });
        canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.onPointerUp();
        }, { passive: false });
    }

    updateMouse(clientX, clientY) {
        this.mouse.x = (clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(clientY / window.innerHeight) * 2 + 1;
    }

    // 將表盤本地座標轉為吸附後的秒數（每30秒一格）
    localPointToSeconds(localPoint) {
        const angle = Math.atan2(localPoint.y, localPoint.x);
        let normalized = (-angle + Math.PI / 2) % (Math.PI * 2);
        if (normalized < 0) normalized += Math.PI * 2;

        const snapAngle = Math.round(normalized / (Math.PI / 60)) * (Math.PI / 60);
        const totalSeconds = Math.floor((snapAngle / (Math.PI * 2)) * TIMER.MAX_DURATION);
        const snapped = Math.round(totalSeconds / TIMER.SNAP_SECONDS) * TIMER.SNAP_SECONDS;
        return Math.min(snapped, TIMER.MAX_DURATION);
    }

    onPointerDown(clientX, clientY, event) {
        if (event && event.preventDefault) event.preventDefault();
        this.updateMouse(clientX, clientY);

        this.raycaster.setFromCamera(this.mouse, this.sceneManager.camera);
        const intersects = this.raycaster.intersectObjects(
            this.sceneManager.scene.children, true
        );
        if (intersects.length === 0) return;

        const object = intersects[0].object;

        if (object.userData.isButton) {
            this.callbacks.onButtonClick(object.userData.buttonType);
            return;
        }

        if (object === this.model.clickableRing) {
            const localPoint = this.model.timerBody.worldToLocal(intersects[0].point.clone());
            const seconds = this.localPointToSeconds(localPoint);

            this.isDragging = true;
            // 拖曳轉盤時暫停相機控制，避免同時旋轉視角
            this.sceneManager.controls.enabled = false;
            this.callbacks.onRingSelect(seconds);
        }
    }

    onPointerMove(clientX, clientY) {
        if (this.isDragging) {
            const rect = this.sceneManager.renderer.domElement.getBoundingClientRect();
            const x = (clientX / rect.width) * 2 - 1;
            const y = -(clientY / rect.height) * 2 + 1;

            this.raycaster.setFromCamera(new THREE.Vector2(x, y), this.sceneManager.camera);

            // 建立與表盤平行的平面，計算射線交點
            const plane = new THREE.Plane(
                new THREE.Vector3(0, 0, 1).applyQuaternion(this.model.timerBody.quaternion)
            );
            const intersection = new THREE.Vector3();
            if (this.raycaster.ray.intersectPlane(plane, intersection)) {
                const localPoint = this.model.timerBody.worldToLocal(intersection);
                const seconds = this.localPointToSeconds(localPoint);
                this.callbacks.onRingSelect(seconds);
            }
        }

        // 懸停偵測
        this.updateMouse(clientX, clientY);
        this.raycaster.setFromCamera(this.mouse, this.sceneManager.camera);
        const hovering = this.raycaster.intersectObject(this.model.clickableRing).length > 0;
        this.model.setHovering(hovering);
        document.body.style.cursor = hovering ? 'pointer' : 'default';
    }

    onPointerUp() {
        if (this.isDragging) {
            this.isDragging = false;
            this.callbacks.onRingRelease();
        }
        this.sceneManager.controls.enabled = true;
    }
}
