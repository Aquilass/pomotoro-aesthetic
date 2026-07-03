import { CAMERA } from './config.js';

// 設定面板：綁定 index.html 中的 DOM 控制項，透過 callbacks 通知 app
export class SettingsPanel {
    constructor(callbacks) {
        // callbacks: { onSetTime(minutes), onTimeScale(scale), onToggleMute(),
        //              onCameraPosition(x,y,z), onBodyRotation(rotX,rotY),
        //              onTheme(name), onCustomText(text) }
        this.callbacks = callbacks;

        this.panel = document.querySelector('.settings-panel');
        this.timeDisplay = document.querySelector('#timeDisplay');
        this.timeInput = document.querySelector('#defaultTime');
        this.muteIcon = document.querySelector('#muteIcon');

        this.bindToggle();
        this.bindTheme();
        this.bindTime();
        this.bindTimeScale();
        this.bindMute();
        this.bindCamera();
        this.bindCustomText();
    }

    bindToggle() {
        const toggle = document.querySelector('#settingsToggle');
        // 觸控裝置放大按鈕方便點擊
        if (('ontouchstart' in window) || (navigator.maxTouchPoints > 0)) {
            toggle.style.fontSize = '24px';
        }
        toggle.addEventListener('click', () => {
            // 初始的 display:none 寫在 CSS，須以 computed style 判斷
            const isHidden = getComputedStyle(this.panel).display === 'none';
            this.panel.style.display = isHidden ? 'block' : 'none';
        });
    }

    bindTheme() {
        document.querySelector('#themeSelect').addEventListener('change', (e) => {
            this.callbacks.onTheme(e.target.value);
        });
    }

    bindTime() {
        document.querySelector('#setTime').addEventListener('click', () => {
            const minutes = parseInt(this.timeInput.value, 10);
            if (minutes >= 1 && minutes <= 60) {
                this.callbacks.onSetTime(minutes);
            }
        });
    }

    // 橙色實體按鈕也會用這個值
    getMinutes() {
        return parseInt(this.timeInput.value, 10);
    }

    bindTimeScale() {
        const slider = document.querySelector('#timeScale');
        const label = document.querySelector('#timeScaleValue');
        slider.addEventListener('input', (e) => {
            const scale = parseInt(e.target.value, 10);
            label.textContent = `${scale}x`;
            this.callbacks.onTimeScale(scale);
        });
    }

    bindMute() {
        document.querySelector('#muteButton').addEventListener('click', () => {
            this.callbacks.onToggleMute();
        });
    }

    setMuteIcon(isMuted) {
        this.muteIcon.textContent = isMuted ? '🔇' : '🔊';
    }

    bindCamera() {
        const cameraX = document.querySelector('#cameraX');
        const cameraY = document.querySelector('#cameraY');
        const cameraZ = document.querySelector('#cameraZ');
        const rotX = document.querySelector('#cameraRotX');
        const rotY = document.querySelector('#cameraRotY');

        const updatePosition = () => {
            const x = parseFloat(cameraX.value);
            const y = parseFloat(cameraY.value);
            const z = parseFloat(cameraZ.value);
            document.querySelector('#cameraXValue').textContent = x.toFixed(2);
            document.querySelector('#cameraYValue').textContent = y.toFixed(2);
            document.querySelector('#cameraZValue').textContent = z.toFixed(2);
            this.callbacks.onCameraPosition(x, y, z);
        };

        const updateRotation = () => {
            const rx = parseFloat(rotX.value);
            const ry = parseFloat(rotY.value);
            document.querySelector('#cameraRotXValue').textContent =
                `${(rx * 180 / Math.PI).toFixed(1)}°`;
            document.querySelector('#cameraRotYValue').textContent =
                `${(ry * 180 / Math.PI).toFixed(1)}°`;
            this.callbacks.onBodyRotation(rx, ry);
        };

        [cameraX, cameraY, cameraZ].forEach((el) =>
            el.addEventListener('input', updatePosition)
        );
        [rotX, rotY].forEach((el) =>
            el.addEventListener('input', updateRotation)
        );

        document.querySelector('#resetCamera').addEventListener('click', () => {
            cameraX.value = CAMERA.DEFAULT.X;
            cameraY.value = CAMERA.DEFAULT.Y;
            cameraZ.value = CAMERA.DEFAULT.Z;
            rotX.value = CAMERA.DEFAULT.ROTATION.X;
            rotY.value = CAMERA.DEFAULT.ROTATION.Y;
            updatePosition();
            updateRotation();
        });
    }

    bindCustomText() {
        const input = document.querySelector('#customText');
        document.querySelector('#setCustomText').addEventListener('click', () => {
            this.callbacks.onCustomText(input.value);
        });
    }

    updateTimeDisplay(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        this.timeDisplay.textContent =
            `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // 靜音切換通知（雙語提示，3秒後淡出）
    showMuteNotification(isMuted) {
        const notification = document.createElement('div');
        notification.className = 'mute-notification';
        notification.innerHTML = isMuted
            ? '已靜音<span class="en">Sound Muted</span>'
            : '解除靜音<span class="en">Sound Unmuted</span>';
        document.body.appendChild(notification);

        setTimeout(() => notification.classList.add('show'), 10);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}
