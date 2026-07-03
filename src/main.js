import { SceneManager } from './SceneManager.js';
import { TimerModel } from './TimerModel.js';
import { CountdownTimer } from './CountdownTimer.js';
import { AudioManager } from './AudioManager.js';
import { InteractionManager } from './InteractionManager.js';
import { SettingsPanel } from './SettingsPanel.js';

// 應用程式進入點：組裝各模組並協調彼此的互動
class PomodoroApp {
    constructor() {
        this.sceneManager = new SceneManager();
        this.model = new TimerModel(this.sceneManager.scene);
        this.audio = new AudioManager();

        // 綠色按鈕的暫停狀態
        this.isPaused = false;

        this.timer = new CountdownTimer({
            onTick: (currentTime) => this.handleTick(currentTime),
            onFinish: () => this.handleFinish()
        });

        this.panel = new SettingsPanel({
            onSetTime: (minutes) => this.setTime(minutes, { autoStart: false }),
            onTimeScale: (scale) => this.timer.setTimeScale(scale),
            onToggleMute: () => this.toggleMute({ showNotification: false }),
            onCameraPosition: (x, y, z) => this.sceneManager.setCameraPosition(x, y, z),
            onBodyRotation: (rx, ry) => this.model.setBodyRotation(rx, ry),
            onTheme: (name) => this.model.applyTheme(name, this.sceneManager),
            onCustomText: (text) => this.model.setCustomText(text)
        });

        this.interaction = new InteractionManager(this.sceneManager, this.model, {
            onRingSelect: (seconds) => this.handleRingSelect(seconds),
            onRingRelease: () => this.handleRingRelease(),
            onButtonClick: (type) => this.handleButtonClick(type)
        });

        this.animate = this.animate.bind(this);
        this.animate();
    }

    // 停止警報與閃爍（任何新的操作都會先做這件事）
    clearAlerts() {
        this.audio.stopAlarm();
        this.model.stopFlashing();
    }

    // 解除綠色按鈕的暫停狀態
    resetPause() {
        this.isPaused = false;
        this.model.setGreenButtonPressed(false);
    }

    setTime(minutes, { autoStart }) {
        this.clearAlerts();
        this.resetPause();
        this.model.activateHand();

        this.timer.setDuration(minutes * 60);
        if (autoStart) this.timer.start();

        this.model.updateHand(this.timer.currentTime, this.timer.duration);
        this.panel.updateTimeDisplay(this.timer.currentTime);
        this.audio.resetTickControl();
    }

    handleRingSelect(seconds) {
        this.audio.resume();
        this.clearAlerts();
        this.resetPause();
        this.model.activateHand();

        this.timer.setDuration(seconds);
        this.model.updateHand(this.timer.currentTime, this.timer.duration);
        this.panel.updateTimeDisplay(this.timer.currentTime);
        this.audio.resetTickControl();
    }

    handleRingRelease() {
        // 放開轉盤後開始倒數
        this.timer.start();
    }

    handleButtonClick(type) {
        this.audio.resume();
        this.clearAlerts();

        switch (type) {
            case 'green':
                // 暫停／繼續切換
                this.isPaused = !this.isPaused;
                this.model.setGreenButtonPressed(this.isPaused);
                if (this.isPaused) {
                    this.timer.pause();
                } else {
                    this.timer.start();
                }
                break;

            case 'orange': {
                // 依面板時間設定並立即開始
                this.model.pressOrangeButton();
                const minutes = this.panel.getMinutes();
                if (minutes >= 1 && minutes <= 60) {
                    this.setTime(minutes, { autoStart: true });
                }
                break;
            }

            case 'back':
                this.toggleMute({ showNotification: true });
                break;
        }
    }

    toggleMute({ showNotification }) {
        this.audio.resume();
        const isMuted = this.audio.toggleMute();
        this.panel.setMuteIcon(isMuted);
        this.model.setBackButtonMuted(isMuted);
        if (showNotification) {
            this.panel.showMuteNotification(isMuted);
        }
    }

    handleTick(currentTime) {
        this.model.updateHand(currentTime, this.timer.duration);
        this.panel.updateTimeDisplay(currentTime);
        if (currentTime > 0) {
            this.audio.playTick();
        }
    }

    handleFinish() {
        this.model.setGreenButtonPressed(false);
        this.model.startFlashing();
        this.audio.playAlarm();
    }

    animate() {
        requestAnimationFrame(this.animate);
        this.timer.update();
        this.model.updateFlash();
        this.sceneManager.render();
    }
}

// 保留全域參考方便在 DevTools 除錯
window.pomodoroApp = new PomodoroApp();
