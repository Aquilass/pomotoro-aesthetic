import * as THREE from 'three';

export class UI {
    constructor(timer, sceneManager, onTimeSetCallback, onThemeChangeCallback, onCustomTextChangeCallback) {
        this.timer = timer;
        this.sceneManager = sceneManager;
        this.onTimeSetCallback = onTimeSetCallback;
        this.onThemeChangeCallback = onThemeChangeCallback;
        this.onCustomTextChangeCallback = onCustomTextChangeCallback;

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.isDragging = false;
        this.isHovering = false;

        this.isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

        this.createSettingsPanel();
        this.setupEventListeners();
    }

    createSettingsPanel() {
        // HTML is now in index.html, this method is for query selection
        this.timeDisplaySpan = document.querySelector('#timeDisplay');
    }

    setupEventListeners() {
        const rendererElement = this.sceneManager.renderer.domElement;

        // Mouse and Touch events
        if (!this.isTouchDevice) {
            rendererElement.addEventListener('mousedown', this.onMouseDown.bind(this));
            rendererElement.addEventListener('mousemove', this.onMouseMove.bind(this));
            rendererElement.addEventListener('mouseup', this.onMouseUp.bind(this));
        }
        rendererElement.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: false });
        rendererElement.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false });
        rendererElement.addEventListener('touchend', this.onTouchEnd.bind(this));

        window.addEventListener('resize', () => this.sceneManager.onWindowResize());

        // Settings Panel controls
        document.querySelector('#settingsToggle').addEventListener('click', () => {
            document.querySelector('.settings-panel').style.display = document.querySelector('.settings-panel').style.display === 'none' ? 'block' : 'none';
        });

        document.querySelector('#setTime').addEventListener('click', () => {
            const minutes = parseInt(document.querySelector('#defaultTime').value);
            if (minutes >= 1 && minutes <= 60) {
                this.timer.reset(minutes);
                this.onTimeSetCallback(this.timer.duration);
            }
        });

        document.querySelector('#timeScale').addEventListener('input', (e) => {
            this.timer.timeScale = parseInt(e.target.value);
            document.querySelector('#timeScaleValue').textContent = `${this.timer.timeScale}x`;
        });

        document.querySelector('#muteButton').addEventListener('click', () => {
            const isMuted = this.timer.toggleMute();
            document.querySelector('#muteIcon').textContent = isMuted ? '🔇' : '🔊';
            this.showMuteNotification(isMuted);
        });

        document.querySelector('#themeSelect').addEventListener('change', (e) => {
            this.onThemeChangeCallback(e.target.value);
        });

        // Camera controls
        const cameraX = document.querySelector('#cameraX');
        const cameraY = document.querySelector('#cameraY');
        const cameraZ = document.querySelector('#cameraZ');
        cameraX.addEventListener('input', () => this.updateCameraPosition());
        cameraY.addEventListener('input', () => this.updateCameraPosition());
        cameraZ.addEventListener('input', () => this.updateCameraPosition());
        document.querySelector('#resetCamera').addEventListener('click', () => this.resetCameraPosition());

        // Custom text
        document.querySelector('#setCustomText').addEventListener('click', () => {
            const text = document.querySelector('#customText').value;
            if (this.onCustomTextChangeCallback) {
                this.onCustomTextChangeCallback(text);
            }
        });
    }

    updateCameraPosition() {
        const x = parseFloat(document.querySelector('#cameraX').value);
        const y = parseFloat(document.querySelector('#cameraY').value);
        const z = parseFloat(document.querySelector('#cameraZ').value);
        this.sceneManager.camera.position.set(x, y, z);
        document.querySelector('#cameraXValue').textContent = x.toFixed(2);
        document.querySelector('#cameraYValue').textContent = y.toFixed(2);
        document.querySelector('#cameraZValue').textContent = z.toFixed(2);
    }

    resetCameraPosition() {
        document.querySelector('#cameraX').value = 0.75;
        document.querySelector('#cameraY').value = 2.9;
        document.querySelector('#cameraZ').value = 2;
        this.updateCameraPosition();
    }

    onMouseDown(event) {
        this.updateMouseCoords(event);
        this.handleRaycast(event);
    }

    onMouseMove(event) {
        if (this.isDragging) {
            this.updateMouseCoords(event);
            this.handleRaycast(event, true);
        } else {
            // Hover detection
            this.updateMouseCoords(event);
            this.raycaster.setFromCamera(this.mouse, this.sceneManager.camera);
            const intersects = this.raycaster.intersectObjects(this.sceneManager.scene.children, true);
            const clickableRing = this.sceneManager.scene.getObjectByName('clickableRing');
            this.isHovering = intersects.some(intersect => intersect.object === clickableRing);
            document.body.style.cursor = this.isHovering ? 'pointer' : 'default';
        }
    }

    onMouseUp() {
        if (this.isDragging) {
            this.isDragging = false;
            this.timer.start();
        }
    }

    onTouchStart(event) {
        event.preventDefault();
        this.onMouseDown(event.touches[0]);
    }

    onTouchMove(event) {
        event.preventDefault();
        this.onMouseMove(event.touches[0]);
    }

    onTouchEnd() {
        this.onMouseUp();
    }

    updateMouseCoords(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }

    handleRaycast(event, isDragging = false) {
        this.raycaster.setFromCamera(this.mouse, this.sceneManager.camera);
        const intersects = this.raycaster.intersectObjects(this.sceneManager.scene.children, true);

        if (intersects.length > 0) {
            const object = intersects[0].object;

            if (object.userData.isButton) {
                 if (!isDragging) this.handleButtonClick(object.userData.buttonType);
                return;
            }

            const clickableRing = this.sceneManager.scene.getObjectByName('clickableRing');
            if (object === clickableRing) {
                this.timer.stopAlarmSound();
                // Logic to set time based on click/drag position
                const point = intersects[0].point;
                const timerBody = this.sceneManager.scene.getObjectByName('timerBody');
                const localPoint = timerBody.worldToLocal(point.clone());
                const angle = Math.atan2(localPoint.y, localPoint.x);
                let normalizedAngle = (-angle + Math.PI / 2) % (Math.PI * 2);
                if (normalizedAngle < 0) normalizedAngle += Math.PI * 2;

                const snapAngle = Math.round(normalizedAngle / (Math.PI / 60)) * (Math.PI / 60);
                const totalSeconds = Math.floor((snapAngle / (Math.PI * 2)) * 3600);
                const snappedSeconds = Math.round(totalSeconds / 30) * 30;

                this.timer.setDuration(Math.min(snappedSeconds, 3600));
                this.onTimeSetCallback(this.timer.duration);
                this.isDragging = true;
            }
        }
    }

    handleButtonClick(buttonType) {
        this.timer.stopAlarmSound();
        const greenButton = this.sceneManager.scene.getObjectByName('greenButton');
        const orangeButton = this.sceneManager.scene.getObjectByName('orangeButton');

        switch (buttonType) {
            case 'green':
                if (this.timer.isRunning) {
                    this.timer.pause();
                    greenButton.position.y -= 0.05;
                    greenButton.material.emissiveIntensity = 0.5;
                } else {
                    this.timer.start();
                     greenButton.position.y += 0.05;
                    greenButton.material.emissiveIntensity = 0;
                }
                break;
            case 'orange':
                 const minutes = parseInt(document.querySelector('#defaultTime').value);
                 this.timer.reset(minutes);
                 this.onTimeSetCallback(this.timer.duration);
                 this.timer.start();
                 // Visual feedback
                 orangeButton.position.y -= 0.05;
                 orangeButton.material.emissiveIntensity = 0.5;
                 setTimeout(() => {
                     orangeButton.position.y += 0.05;
                     orangeButton.material.emissiveIntensity = 0;
                 }, 150);
                break;
            case 'back':
                const isMuted = this.timer.toggleMute();
                this.showMuteNotification(isMuted);
                break;
        }
    }

    updateTimeDisplay(currentTime) {
        const minutes = Math.floor(currentTime / 60);
        const seconds = Math.floor(currentTime % 60);
        if (this.timeDisplaySpan) {
            this.timeDisplaySpan.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    showMuteNotification(isMuted) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed; top: 20px; right: 20px; background-color: rgba(0,0,0,0.8);
            color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000;
            opacity: 0; transition: opacity 0.3s ease-in-out; text-align: center;
        `;
        notification.innerHTML = isMuted ? `已靜音<br><span style="font-size: 0.8em; opacity: 0.8;">Sound Muted</span>` : `解除靜音<br><span style="font-size: 0.8em; opacity: 0.8;">Sound Unmuted</span>`;
        document.body.appendChild(notification);
        setTimeout(() => notification.style.opacity = '1', 10);
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}