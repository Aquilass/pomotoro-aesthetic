import * as THREE from 'three';
import {
    SIZE, RADIUS, Z_INDEX, POSITION_OFFSET, BUTTON_EFFECTS, FLASH,
    INITIAL_ROTATION, CUSTOM_TEXT, BUTTON_COLORS, RING_HOVER_COLOR,
    COLOR_THEMES, TIMER
} from './config.js';

// 3D 番茄鐘模型：機身、表盤、刻度、指針、按鈕、進度扇形、自訂文字
export class TimerModel {
    constructor(scene) {
        this.scene = scene;
        this.currentTheme = 'GREEN';
        this.customText = CUSTOM_TEXT.DEFAULT;

        // 指針初始狀態：第一次設定時間前維持出廠角度
        this.isInitialState = true;

        // 閃爍狀態
        this.isFlashing = false;
        this.flashStartTime = 0;
        this.lastBlinkTime = 0;

        this.isHovering = false;

        this.buttons = { green: null, orange: null, back: null };
        this.tickMaterials = [];
        this.numberEntries = []; // { ctx, texture, material, minute }

        this.createBody();
        this.createDialFace();
        this.createProgress();
        this.createClickableRing();
        this.createTicksAndNumbers();
        this.createHandAndKnob();
        this.createButtons();
        this.createCustomText();
    }

    get theme() {
        return COLOR_THEMES[this.currentTheme];
    }

    createRoundedRectShape(width, height, radius) {
        const shape = new THREE.Shape();
        shape.moveTo(-width / 2 + radius, -height / 2);
        shape.lineTo(width / 2 - radius, -height / 2);
        shape.quadraticCurveTo(width / 2, -height / 2, width / 2, -height / 2 + radius);
        shape.lineTo(width / 2, height / 2 - radius);
        shape.quadraticCurveTo(width / 2, height / 2, width / 2 - radius, height / 2);
        shape.lineTo(-width / 2 + radius, height / 2);
        shape.quadraticCurveTo(-width / 2, height / 2, -width / 2, height / 2 - radius);
        shape.lineTo(-width / 2, -height / 2 + radius);
        shape.quadraticCurveTo(-width / 2, -height / 2, -width / 2 + radius, -height / 2);
        return shape;
    }

    createBody() {
        const shape = this.createRoundedRectShape(
            SIZE.BOX.WIDTH - 0.1,  // 減小一點以補償斜角
            SIZE.BOX.HEIGHT - 0.1,
            0.15
        );

        const bodyGeometry = new THREE.ExtrudeGeometry(shape, {
            steps: 1,
            depth: SIZE.BOX.DEPTH,
            bevelEnabled: true,
            bevelThickness: 0.05,
            bevelSize: 0.05,
            bevelOffset: 0,
            bevelSegments: 5
        });

        const bodyMaterial = new THREE.MeshPhongMaterial({
            color: this.theme.SCHEME.BOX,
            shininess: 30,
            specular: 0x444444
        });

        this.timerBody = new THREE.Mesh(bodyGeometry, bodyMaterial);
        this.timerBody.position.z = -SIZE.BOX.DEPTH / 2;
        this.timerBody.rotation.set(
            INITIAL_ROTATION.X, INITIAL_ROTATION.Y, INITIAL_ROTATION.Z
        );
        this.scene.add(this.timerBody);
    }

    createDialFace() {
        const faceGeometry = new THREE.CircleGeometry(RADIUS.FACE, 64);
        const faceMaterial = new THREE.MeshPhongMaterial({
            color: this.theme.SCHEME.FACE,
            side: THREE.DoubleSide,
            emissive: 0xFFFFFF,
            emissiveIntensity: 0
        });
        this.greyFace = new THREE.Mesh(faceGeometry, faceMaterial);
        this.greyFace.position.z = Z_INDEX.GREY_FACE;
        this.timerBody.add(this.greyFace);

        const backgroundRingGeometry = new THREE.RingGeometry(
            RADIUS.BACKGROUND_RING.INNER, RADIUS.BACKGROUND_RING.OUTER, 64
        );
        const backgroundRingMaterial = new THREE.MeshPhongMaterial({
            color: this.theme.SCHEME.BACKGROUND_RING,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 1,
            depthWrite: false
        });
        this.backgroundRing = new THREE.Mesh(backgroundRingGeometry, backgroundRingMaterial);
        this.backgroundRing.position.z = Z_INDEX.BACKGROUND_RING;
        this.timerBody.add(this.backgroundRing);
    }

    // 進度扇形：單一 CircleGeometry，從12點鐘順時針，透過 drawRange 控制顯示比例
    // （取代舊版 3600 個獨立 mesh 的做法）
    createProgress() {
        const geometry = new THREE.CircleGeometry(
            RADIUS.FACE, TIMER.PROGRESS_SEGMENTS, Math.PI / 2, -Math.PI * 2
        );
        const material = new THREE.MeshPhongMaterial({
            color: this.theme.SCHEME.PROGRESS,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8,
            depthWrite: false,
            emissive: 0xFFFFFF,
            emissiveIntensity: 0
        });
        this.progress = new THREE.Mesh(geometry, material);
        this.progress.position.z = Z_INDEX.PROGRESS;
        this.timerBody.add(this.progress);

        this.setProgress(0);
    }

    // seconds: 0～3600，顯示對應比例的扇形
    setProgress(seconds) {
        const visibleSegments = Math.floor(
            (seconds / TIMER.MAX_DURATION) * TIMER.PROGRESS_SEGMENTS
        );
        // CircleGeometry 是索引三角形，每個分段佔 3 個索引
        this.progress.geometry.setDrawRange(0, visibleSegments * 3);
        this.progress.visible = visibleSegments > 0;
    }

    createClickableRing() {
        const ringGeometry = new THREE.RingGeometry(
            RADIUS.RING.INNER, RADIUS.RING.OUTER, 64
        );
        const ringMaterial = new THREE.MeshPhongMaterial({
            color: RING_HOVER_COLOR,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false,
            depthTest: false,
            blending: THREE.AdditiveBlending
        });
        this.clickableRing = new THREE.Mesh(ringGeometry, ringMaterial);
        this.clickableRing.position.z = Z_INDEX.CLICKABLE_RING;
        this.clickableRing.userData.isClickable = true;
        this.timerBody.add(this.clickableRing);
    }

    setHovering(hovering) {
        if (this.isHovering === hovering) return;
        this.isHovering = hovering;
        this.clickableRing.material.opacity = hovering ? 0.3 : 0;
    }

    createTicksAndNumbers() {
        this.ticksGroup = new THREE.Group();
        this.numbersGroup = new THREE.Group();
        this.timerBody.add(this.ticksGroup);
        this.timerBody.add(this.numbersGroup);

        for (let i = 0; i < 60; i++) {
            const isMainTick = i % 5 === 0;
            const angle = (i / 60) * Math.PI * 2;

            const tickGeometry = new THREE.BoxGeometry(
                0.02, isMainTick ? 0.15 : 0.1, 0.01
            );
            const tickMaterial = new THREE.MeshPhongMaterial({
                color: this.theme.TIMER.HEX,
                transparent: !isMainTick,
                opacity: isMainTick ? 1 : 0.5
            });
            this.tickMaterials.push(tickMaterial);

            const tick = new THREE.Mesh(tickGeometry, tickMaterial);
            tick.position.set(
                Math.sin(angle) * RADIUS.TICKS,
                Math.cos(angle) * RADIUS.TICKS,
                Z_INDEX.TICKS
            );
            tick.rotation.z = -angle;
            this.ticksGroup.add(tick);

            if (isMainTick) {
                this.createNumber(i, angle);
            }
        }
    }

    createNumber(minute, angle) {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        const texture = new THREE.CanvasTexture(canvas);
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;

        const material = new THREE.MeshLambertMaterial({
            map: texture,
            transparent: true,
            side: THREE.DoubleSide,
            depthTest: false,
            depthWrite: false,
            color: new THREE.Color(this.theme.TIMER.HEX),
            emissive: new THREE.Color(this.theme.TIMER.HEX),
            emissiveIntensity: 0.1
        });

        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), material);
        mesh.renderOrder = 9999;
        mesh.position.set(
            Math.sin(angle) * RADIUS.NUMBERS,
            Math.cos(angle) * RADIUS.NUMBERS,
            Z_INDEX.NUMBERS + 0.01
        );
        // 補償機身傾斜，讓數字面向鏡頭
        mesh.rotation.x = -INITIAL_ROTATION.X;
        mesh.rotation.y = -INITIAL_ROTATION.Y;
        this.numbersGroup.add(mesh);

        this.numberEntries.push({ ctx, texture, material, minute });
        this.drawNumber(this.numberEntries[this.numberEntries.length - 1]);
    }

    drawNumber(entry) {
        const { ctx, texture, minute } = entry;
        ctx.clearRect(0, 0, 256, 256);
        ctx.fillStyle = this.theme.TIMER.CSS;
        ctx.strokeStyle = this.theme.TIMER.CSS;
        ctx.font = '900 96px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 4;
        ctx.strokeText(minute.toString(), 128, 128);
        ctx.fillText(minute.toString(), 128, 128);
        texture.needsUpdate = true;
    }

    createHandAndKnob() {
        this.handGroup = new THREE.Group();
        this.handGroup.position.z = Z_INDEX.HAND_GROUP;
        this.timerBody.add(this.handGroup);

        const handGeometry = new THREE.BoxGeometry(
            RADIUS.HAND, SIZE.HAND.WIDTH, SIZE.HAND.DEPTH
        );
        handGeometry.translate(-RADIUS.HAND / 2, 0, 0);
        const handMaterial = new THREE.MeshPhongMaterial({
            color: this.theme.SCHEME.HAND
        });
        this.hand = new THREE.Mesh(handGeometry, handMaterial);
        this.hand.rotation.z = -Math.PI / 2;
        this.handGroup.add(this.hand);

        const centerGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.02, 32);
        const centerMaterial = new THREE.MeshPhongMaterial({
            color: this.theme.SCHEME.CENTER_KNOB
        });
        this.centerKnob = new THREE.Mesh(centerGeometry, centerMaterial);
        this.centerKnob.rotation.x = Math.PI / 2;
        this.handGroup.add(this.centerKnob);
    }

    // 第一次設定時間時，把指針從出廠角度切換為運轉角度
    activateHand() {
        if (!this.isInitialState) return;
        this.isInitialState = false;
        this.hand.rotation.z = Math.PI;
    }

    // 依剩餘時間與總時長更新指針與扇形
    updateHand(currentTime, duration) {
        const progress = duration > 0 ? currentTime / duration : 0;
        const timePosition = (duration / TIMER.MAX_DURATION) * Math.PI * 2;
        this.handGroup.rotation.z = Math.PI / 2 - timePosition * progress;
        this.setProgress(currentTime);
    }

    createButtons() {
        // 綠色按鈕（暫停／繼續）：圓角矩形擠出
        const greenShape = this.createRoundedRectShape(
            SIZE.BUTTONS.GREEN.WIDTH, SIZE.BUTTONS.GREEN.HEIGHT, 0.08
        );
        const greenGeometry = new THREE.ExtrudeGeometry(greenShape, {
            steps: 1,
            depth: SIZE.BUTTONS.GREEN.DEPTH,
            bevelEnabled: true,
            bevelThickness: 0.03,
            bevelSize: 0.03,
            bevelOffset: 0,
            bevelSegments: 5
        });
        const greenMaterial = new THREE.MeshPhongMaterial({
            color: BUTTON_COLORS.GREEN.BASE,
            emissive: BUTTON_COLORS.GREEN.EMISSIVE,
            emissiveIntensity: 0,
            shininess: 30,
            specular: 0x444444
        });
        this.buttons.green = new THREE.Mesh(greenGeometry, greenMaterial);
        this.setButtonPosition('green', 0);
        this.buttons.green.rotation.x = Math.PI; // 翻轉使凸起面朝上
        this.buttons.green.userData = { isButton: true, buttonType: 'green' };
        this.timerBody.add(this.buttons.green);

        // 橙色按鈕（設定並開始）：圓柱體
        const orangeGeometry = new THREE.CylinderGeometry(
            SIZE.BUTTONS.ORANGE.RADIUS, SIZE.BUTTONS.ORANGE.RADIUS,
            SIZE.BUTTONS.ORANGE.HEIGHT, 32
        );
        const orangeMaterial = new THREE.MeshPhongMaterial({
            color: BUTTON_COLORS.ORANGE.BASE,
            emissive: BUTTON_COLORS.ORANGE.EMISSIVE,
            emissiveIntensity: 0,
            shininess: 30,
            specular: 0x444444
        });
        this.buttons.orange = new THREE.Mesh(orangeGeometry, orangeMaterial);
        this.setButtonPosition('orange', 0);
        this.buttons.orange.userData = { isButton: true, buttonType: 'orange' };
        this.timerBody.add(this.buttons.orange);

        // 背面按鈕（靜音切換）
        const backShape = this.createRoundedRectShape(
            SIZE.BUTTONS.BACK.WIDTH, SIZE.BUTTONS.BACK.HEIGHT, 0.05
        );
        const backGeometry = new THREE.ExtrudeGeometry(backShape, {
            steps: 1,
            depth: SIZE.BUTTONS.BACK.DEPTH,
            bevelEnabled: true,
            bevelThickness: 0.02,
            bevelSize: 0.02,
            bevelOffset: 0,
            bevelSegments: 5
        });
        const backMaterial = new THREE.MeshPhongMaterial({
            color: BUTTON_COLORS.BACK.BASE.MUTED, // 預設靜音
            emissive: BUTTON_COLORS.BACK.EMISSIVE.MUTED,
            emissiveIntensity: 0
        });
        this.buttons.back = new THREE.Mesh(backGeometry, backMaterial);
        this.setButtonPosition('back', 0);
        this.buttons.back.rotation.x = Math.PI;
        this.buttons.back.userData = { isButton: true, buttonType: 'back' };
        this.timerBody.add(this.buttons.back);
    }

    setButtonPosition(name, yOffset) {
        const offset = POSITION_OFFSET.BUTTONS[name.toUpperCase()];
        this.buttons[name].position.set(offset.X, offset.Y + yOffset, offset.Z);
    }

    // 綠色按鈕的按下／彈起視覺狀態
    setGreenButtonPressed(pressed) {
        const effect = pressed ? BUTTON_EFFECTS.DOWN : BUTTON_EFFECTS.UP;
        this.setButtonPosition('green', effect.Y_OFFSET);
        this.buttons.green.material.emissiveIntensity = effect.INTENSITY;
    }

    // 橙色按鈕按下後短暫彈起的動畫
    pressOrangeButton() {
        this.setButtonPosition('orange', BUTTON_EFFECTS.DOWN.Y_OFFSET);
        this.buttons.orange.material.emissiveIntensity = BUTTON_EFFECTS.DOWN.INTENSITY;
        setTimeout(() => {
            this.setButtonPosition('orange', 0);
            this.buttons.orange.material.emissiveIntensity = 0;
        }, 100);
    }

    // 背面按鈕依靜音狀態變色，並短暫發光回饋
    setBackButtonMuted(isMuted) {
        const base = isMuted
            ? BUTTON_COLORS.BACK.BASE.MUTED
            : BUTTON_COLORS.BACK.BASE.UNMUTED;
        const emissive = isMuted
            ? BUTTON_COLORS.BACK.EMISSIVE.MUTED
            : BUTTON_COLORS.BACK.EMISSIVE.UNMUTED;

        this.buttons.back.material.color.setHex(base);
        this.buttons.back.material.emissive.setHex(emissive);
        this.buttons.back.material.emissiveIntensity = 0.5;
        setTimeout(() => {
            this.buttons.back.material.emissiveIntensity = 0;
        }, 100);
    }

    createCustomText() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        this.customTextCtx = canvas.getContext('2d');

        this.customTextTexture = new THREE.CanvasTexture(canvas);
        const material = new THREE.MeshLambertMaterial({
            map: this.customTextTexture,
            transparent: true,
            side: THREE.DoubleSide,
            depthTest: false,
            depthWrite: false,
            color: new THREE.Color(this.theme.TIMER.HEX),
            emissive: new THREE.Color(this.theme.TIMER.HEX),
            emissiveIntensity: 0.1
        });

        this.customTextMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(CUSTOM_TEXT.SIZE.WIDTH, CUSTOM_TEXT.SIZE.HEIGHT),
            material
        );
        this.customTextMesh.renderOrder = 9999;
        this.customTextMesh.position.set(
            CUSTOM_TEXT.POSITION.X, CUSTOM_TEXT.POSITION.Y, CUSTOM_TEXT.POSITION.Z
        );
        this.timerBody.add(this.customTextMesh);

        this.drawCustomText();
    }

    setCustomText(text) {
        this.customText = text;
        this.drawCustomText();
    }

    drawCustomText() {
        const ctx = this.customTextCtx;
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.fillStyle = this.theme.TIMER.CSS;
        ctx.strokeStyle = this.theme.TIMER.CSS;
        ctx.font = CUSTOM_TEXT.FONT;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.customText, 10, ctx.canvas.height / 2);
        ctx.lineWidth = 2;
        ctx.strokeText(this.customText, 10, ctx.canvas.height / 2);
        this.customTextTexture.needsUpdate = true;
    }

    // 機身旋轉（設定面板的後傾／右轉滑桿）
    setBodyRotation(rotX, rotY) {
        this.timerBody.rotation.x = rotX;
        this.timerBody.rotation.y = rotY;
    }

    startFlashing() {
        this.isFlashing = true;
        this.flashStartTime = Date.now();
        this.lastBlinkTime = Date.now();
    }

    stopFlashing() {
        this.isFlashing = false;
        this.greyFace.material.emissiveIntensity = 0;
        this.progress.material.emissiveIntensity = 0;
    }

    // 每一影格呼叫，處理計時結束的閃爍效果
    updateFlash() {
        if (!this.isFlashing) return;

        const now = Date.now();
        if (now - this.flashStartTime >= FLASH.DURATION) {
            this.stopFlashing();
            return;
        }

        if (now - this.lastBlinkTime >= FLASH.BLINK_INTERVAL) {
            this.lastBlinkTime = now;
            const intensity = this.greyFace.material.emissiveIntensity > 0
                ? FLASH.INTENSITY.NORMAL
                : FLASH.INTENSITY.FLASH;
            this.greyFace.material.emissiveIntensity = intensity;
            this.progress.material.emissiveIntensity = intensity;
        }
    }

    // 套用顏色主題：更新場景中所有需要變色的元件（含刻度與數字）
    applyTheme(themeName, sceneManager) {
        if (!COLOR_THEMES[themeName]) return;
        this.currentTheme = themeName;
        const scheme = this.theme.SCHEME;

        sceneManager.setBackground(scheme.BACKGROUND);
        this.timerBody.material.color.setHex(scheme.BOX);
        this.greyFace.material.color.setHex(scheme.FACE);
        this.backgroundRing.material.color.setHex(scheme.BACKGROUND_RING);
        this.progress.material.color.setHex(scheme.PROGRESS);
        this.hand.material.color.setHex(scheme.HAND);
        this.centerKnob.material.color.setHex(scheme.CENTER_KNOB);

        this.tickMaterials.forEach((material) => {
            material.color.setHex(this.theme.TIMER.HEX);
        });

        this.numberEntries.forEach((entry) => {
            entry.material.color.setHex(this.theme.TIMER.HEX);
            entry.material.emissive.setHex(this.theme.TIMER.HEX);
            this.drawNumber(entry);
        });

        this.customTextMesh.material.color.setHex(this.theme.TIMER.HEX);
        this.customTextMesh.material.emissive.setHex(this.theme.TIMER.HEX);
        this.drawCustomText();
    }
}
