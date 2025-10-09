import * as THREE from 'three';
import { SceneManager } from './SceneManager.js';
import { Timer } from './Timer.js';
import { UI } from './UI.js';

const COLOR_THEMES = {
    GREEN: {
        TIMER: { HEX: 0x517561, CSS: '#517561' },
        SCHEME: { BACKGROUND: 0xdeb58a, BOX: 0xdbcdc7, FACE: 0xeeecef, PROGRESS: 0x517561, HAND: 0x202020, CENTER_KNOB: 0xdeb58a, BACKGROUND_RING: 0xeeecef }
    },
    BLUE: {
        TIMER: { HEX: 0x4a6b8a, CSS: '#4a6b8a' },
        SCHEME: { BACKGROUND: 0xf5e6d3, BOX: 0xe2e8f0, FACE: 0xffffff, PROGRESS: 0x4a6b8a, HAND: 0x2d3748, CENTER_KNOB: 0xb7a084, BACKGROUND_RING: 0xffffff }
    },
    DARK: {
        TIMER: { HEX: 0x6b7280, CSS: '#6b7280' },
        SCHEME: { BACKGROUND: 0x1a1a1a, BOX: 0x2d2d2d, FACE: 0x333333, PROGRESS: 0x6b7280, HAND: 0xffffff, CENTER_KNOB: 0x4a5568, BACKGROUND_RING: 0x333333 }
    }
};

class Pomodoro3D {
    constructor(scene) {
        this.scene = scene;
        this.timerBody = null;
        this.hand = null;
        this.progressBar = null;
        this.clickableRing = null;
        this.isFlashing = false;
        this.flashStartTime = 0;
        this.lastBlinkTime = 0;
        this.currentTheme = 'GREEN';

        this.init();
    }

    init() {
        this.createTimerBody();
        this.createDialFace();
        this.createHandAndKnob();
        this.createButtons();
        this.createCustomText();
    }

    createTimerBody() {
        const shape = new THREE.Shape();
        const width = 2.45, height = 2.45, radius = 0.15;
        shape.moveTo(-width / 2 + radius, -height / 2);
        shape.lineTo(width / 2 - radius, -height / 2);
        shape.quadraticCurveTo(width / 2, -height / 2, width / 2, -height / 2 + radius);
        shape.lineTo(width / 2, height / 2 - radius);
        shape.quadraticCurveTo(width / 2, height / 2, width / 2 - radius, height / 2);
        shape.lineTo(-width / 2 + radius, height / 2);
        shape.quadraticCurveTo(-width / 2, height / 2, -width / 2, height / 2 - radius);
        shape.lineTo(-width / 2, -height / 2 + radius);
        shape.quadraticCurveTo(-width / 2, -height / 2, -width / 2 + radius, -height / 2);

        const extrudeSettings = { depth: 1.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5 };
        const bodyGeometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        const bodyMaterial = new THREE.MeshPhongMaterial({ color: COLOR_THEMES.GREEN.SCHEME.BOX, shininess: 30 });

        this.timerBody = new THREE.Mesh(bodyGeometry, bodyMaterial);
        this.timerBody.name = "timerBody";
        this.timerBody.position.z = -0.6;
        this.timerBody.rotation.x = -Math.PI / 11;
        this.timerBody.rotation.y = -Math.PI / 360;
        this.scene.add(this.timerBody);
    }

    createDialFace() {
        const faceGeometry = new THREE.CircleGeometry(0.9, 64);
        const faceMaterial = new THREE.MeshPhongMaterial({ color: COLOR_THEMES.GREEN.SCHEME.FACE, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0 });
        const greyFace = new THREE.Mesh(faceGeometry, faceMaterial);
        greyFace.name = "greyFace";
        greyFace.position.z = 0.61;
        this.timerBody.add(greyFace);

        const ringGeo = new THREE.RingGeometry(1.1 - 0.125, 1.1 + 0.125, 64);
        const ringMat = new THREE.MeshPhongMaterial({ color: COLOR_THEMES.GREEN.SCHEME.BACKGROUND_RING, side: THREE.DoubleSide });
        const backgroundRing = new THREE.Mesh(ringGeo, ringMat);
        backgroundRing.name = "backgroundRing";
        backgroundRing.position.z = 0.60;
        this.timerBody.add(backgroundRing);

        this.createTicks();

        const progressGeometry = new THREE.RingGeometry(1.1 - 0.125, 1.1 + 0.125, 64, 1, Math.PI / 2, 0);
        const progressMaterial = new THREE.MeshPhongMaterial({ color: COLOR_THEMES.GREEN.SCHEME.PROGRESS, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
        this.progressBar = new THREE.Mesh(progressGeometry, progressMaterial);
        this.progressBar.position.z = 0.62;
        this.progressBar.rotation.z = Math.PI;
        this.timerBody.add(this.progressBar);

        const clickableRingGeometry = new THREE.RingGeometry(1.1 - 0.125, 1.1 + 0.125, 64);
        const clickableRingMaterial = new THREE.MeshPhongMaterial({ color: 0xFF9800, transparent: true, opacity: 0, side: THREE.DoubleSide });
        this.clickableRing = new THREE.Mesh(clickableRingGeometry, clickableRingMaterial);
        this.clickableRing.name = "clickableRing";
        this.clickableRing.position.z = 0.63;
        this.clickableRing.userData.isClickable = true;
        this.timerBody.add(this.clickableRing);
    }

    createTicks() {
        // Ensure numbersGroup exists
        let numbersGroup = this.timerBody.getObjectByName("numbersGroup");
        if (!numbersGroup) {
            numbersGroup = new THREE.Group();
            numbersGroup.name = "numbersGroup";
            this.timerBody.add(numbersGroup);
        }

        const theme = COLOR_THEMES[this.currentTheme];

        for (let i = 0; i < 60; i++) {
            const isMainTick = i % 5 === 0;
            const tickGeometry = new THREE.BoxGeometry(0.02, isMainTick ? 0.15 : 0.1, 0.01);
            const tickMaterial = new THREE.MeshPhongMaterial({ color: theme.TIMER.CSS, transparent: !isMainTick, opacity: isMainTick ? 1 : 0.5 });
            const tick = new THREE.Mesh(tickGeometry, tickMaterial);
            tick.userData.isTick = true; // Mark as a tick for easy removal
            const angle = (i / 60) * Math.PI * 2;
            tick.position.set(Math.sin(angle) * 1.1, Math.cos(angle) * 1.1, 0.64);
            tick.rotation.z = -angle;
            this.timerBody.add(tick);

            if (isMainTick) {
                const canvas = document.createElement('canvas');
                canvas.width = 256;
                canvas.height = 256;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = theme.TIMER.CSS;
                ctx.font = '900 96px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(i.toString(), 128, 128);

                const texture = new THREE.CanvasTexture(canvas);
                const textGeometry = new THREE.PlaneGeometry(0.15, 0.15);
                const textMaterial = new THREE.MeshLambertMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
                const textMesh = new THREE.Mesh(textGeometry, textMaterial);
                const textRadius = 0.95;
                textMesh.position.set(Math.sin(angle) * textRadius, Math.cos(angle) * textRadius, 0.65);
                numbersGroup.add(textMesh);
            }
        }
    }

    createHandAndKnob() {
        const handGroup = new THREE.Group();
        handGroup.position.z = 0.65;
        this.timerBody.add(handGroup);

        const handGeometry = new THREE.BoxGeometry(0.9, 0.015, 0.01);
        const handMaterial = new THREE.MeshPhongMaterial({ color: COLOR_THEMES.GREEN.SCHEME.HAND });
        this.hand = new THREE.Mesh(handGeometry, handMaterial);
        this.hand.name = "hand";
        this.hand.geometry.translate(0.45, 0, 0);
        this.hand.rotation.z = Math.PI / 2;
        handGroup.add(this.hand);

        const centerGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.02, 32);
        const centerMaterial = new THREE.MeshPhongMaterial({ color: COLOR_THEMES.GREEN.SCHEME.CENTER_KNOB });
        const center = new THREE.Mesh(centerGeometry, centerMaterial);
        center.name = "centerKnob";
        center.rotation.x = Math.PI / 2;
        handGroup.add(center);
    }

    createButtons() {
        const greenButtonGeo = new THREE.BoxGeometry(1, 0.4, 0.65);
        const greenButtonMat = new THREE.MeshPhongMaterial({ color: 0x517561, emissive: 0x517561, emissiveIntensity: 0 });
        const greenButton = new THREE.Mesh(greenButtonGeo, greenButtonMat);
        greenButton.name = "greenButton";
        greenButton.position.set(-0.5, 1.25, 0.9);
        greenButton.userData = { isButton: true, buttonType: 'green' };
        this.timerBody.add(greenButton);

        const orangeButtonGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.5, 32);
        const orangeButtonMat = new THREE.MeshPhongMaterial({ color: 0xe7961f, emissive: 0xe7961f, emissiveIntensity: 0 });
        const orangeButton = new THREE.Mesh(orangeButtonGeo, orangeButtonMat);
        orangeButton.name = "orangeButton";
        orangeButton.position.set(0.7, 1.25, 0.6);
        orangeButton.userData = { isButton: true, buttonType: 'orange' };
        this.timerBody.add(orangeButton);
    }

    createCustomText() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        this.customTextContext = canvas.getContext('2d');

        const texture = new THREE.CanvasTexture(canvas);
        const geometry = new THREE.PlaneGeometry(1, 0.25);
        const material = new THREE.MeshLambertMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });

        this.customTextMesh = new THREE.Mesh(geometry, material);
        this.customTextMesh.position.set(-0.65, 1.1, 0.66);
        this.timerBody.add(this.customTextMesh);

        this.updateCustomText("Oscar Dev");
    }

    updateCustomText(text) {
        const ctx = this.customTextContext;
        if (!ctx) return;
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        const theme = COLOR_THEMES[this.currentTheme];
        ctx.fillStyle = theme.TIMER.CSS;
        ctx.font = '48px Arial';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 10, ctx.canvas.height / 2);
        this.customTextMesh.material.map.needsUpdate = true;
    }

    updateHand(currentTime, duration) {
        const progress = currentTime / duration;
        const maxAngle = Math.PI * 2;
        const timePosition = (duration / 3600) * maxAngle;
        const angle = Math.PI / 2 - timePosition * progress;
        if (this.hand) {
            this.hand.parent.rotation.z = angle;
        }

        const progressAngle = (currentTime / 3600) * Math.PI * 2;
        if (this.progressBar) {
            this.progressBar.geometry.dispose();
            this.progressBar.geometry = new THREE.RingGeometry(1.1 - 0.125, 1.1 + 0.125, 64, 1, Math.PI / 2 - progressAngle, progressAngle);
        }
    }

    update(ui) {
        if (this.isFlashing) {
            const flashElapsed = Date.now() - this.flashStartTime;
            if (flashElapsed < 60000) {
                if (Date.now() - this.lastBlinkTime >= 500) {
                    this.lastBlinkTime = Date.now();
                    const intensity = this.progressBar.material.emissiveIntensity > 0 ? 0 : 0.8;
                    this.progressBar.material.emissiveIntensity = intensity;
                    this.timerBody.getObjectByName("greyFace").material.emissiveIntensity = intensity;
                }
            } else {
                this.stopFlashing();
            }
        }
        if (this.clickableRing) {
            this.clickableRing.material.opacity = ui.isHovering ? 0.3 : 0;
        }
    }

    startFlashing() {
        this.isFlashing = true;
        this.flashStartTime = Date.now();
        this.lastBlinkTime = Date.now();
    }

    stopFlashing() {
        this.isFlashing = false;
        if (this.progressBar) this.progressBar.material.emissiveIntensity = 0;
        const greyFace = this.timerBody.getObjectByName("greyFace");
        if (greyFace) greyFace.material.emissiveIntensity = 0;
    }

    applyTheme(themeName) {
        const theme = COLOR_THEMES[themeName];
        if (!theme) return;
        this.currentTheme = themeName;

        this.scene.background.set(theme.SCHEME.BACKGROUND);
        this.timerBody.material.color.set(theme.SCHEME.BOX);

        this.timerBody.getObjectByName("greyFace").material.color.set(theme.SCHEME.FACE);
        this.timerBody.getObjectByName("backgroundRing").material.color.set(theme.SCHEME.BACKGROUND_RING);

        this.progressBar.material.color.set(theme.SCHEME.PROGRESS);
        this.hand.material.color.set(theme.SCHEME.HAND);
        this.hand.parent.getObjectByName("centerKnob").material.color.set(theme.SCHEME.CENTER_KNOB);

        // Remove old ticks and numbers
        const toRemove = [];
        this.timerBody.traverse((child) => {
            if (child.userData.isTick || child.parent.name === "numbersGroup") {
                toRemove.push(child);
            }
        });
        const numbersGroup = this.timerBody.getObjectByName("numbersGroup");
        if (numbersGroup) {
             while(numbersGroup.children.length > 0){
                numbersGroup.remove(numbersGroup.children[0]);
            }
        }
        toRemove.forEach(child => child.parent.remove(child));

        this.createTicks();

        const customText = document.querySelector('#customText').value;
        this.updateCustomText(customText || "Oscar Dev");
    }
}


class MainApp {
    constructor() {
        this.sceneManager = new SceneManager();
        this.pomodoro3D = new Pomodoro3D(this.sceneManager.scene);
        
        this.timer = new Timer(
            (currentTime) => {
                this.ui.updateTimeDisplay(currentTime);
                this.pomodoro3D.updateHand(currentTime, this.timer.duration);
            },
            () => this.pomodoro3D.startFlashing()
        );
        
        this.ui = new UI(
            this.timer,
            this.sceneManager,
            (duration) => this.handleTimeSet(duration),
            (themeName) => this.pomodoro3D.applyTheme(themeName),
            (text) => this.pomodoro3D.updateCustomText(text)
        );

        this.handleTimeSet(this.timer.duration); // Initial setup
        this.animate = this.animate.bind(this);
        this.animate();
    }

    handleTimeSet(duration) {
        this.pomodoro3D.stopFlashing();
        this.pomodoro3D.updateHand(this.timer.currentTime, this.timer.duration);
        this.ui.updateTimeDisplay(this.timer.currentTime);
    }

    animate() {
        requestAnimationFrame(this.animate);
        this.timer.update(); // This will trigger callbacks if necessary
        this.pomodoro3D.update(this.ui); // Pass UI to handle hover effect
        this.sceneManager.render();
    }
}

new MainApp();