export class Timer {
    constructor(tickCallback, alarmCallback) {
        this.duration = 25 * 60; // 預設25分鐘
        this.currentTime = this.duration;
        this.isRunning = false;
        this.timeScale = 1;
        this.lastTime = 0;
        this.isMuted = true;
        this.tickCallback = tickCallback;
        this.alarmCallback = alarmCallback;

        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.currentAlarmNodes = [];
        this.SOUNDS = {
            TICK: { frequency: 1000, duration: 0.05 },
            ALARM: { frequencies: [800, 1000], duration: 0.1, interval: 0.5 }
        };
        this.TICK_CONTROL = { nextTickTime: 0, interval: 1000 };
    }

    start() {
        if (this.currentTime > 0) {
            this.isRunning = true;
            this.lastTime = Date.now();
        }
    }

    pause() {
        this.isRunning = false;
    }

    reset(minutes) {
        this.isRunning = false;
        this.duration = minutes * 60;
        this.currentTime = this.duration;
        this.stopAlarmSound();
    }

    update() {
        if (!this.isRunning) return;

        const now = Date.now();
        const delta = now - this.lastTime;
        const updateInterval = 1000;

        if (delta >= updateInterval) {
            this.lastTime = now - (delta % updateInterval);
            const timeDecrement = (updateInterval / 1000) * this.timeScale;
            this.currentTime = Math.max(0, this.currentTime - timeDecrement);

            if (this.tickCallback) {
                this.tickCallback(this.currentTime);
            }

            if (this.currentTime > 0) {
                this.playTickSound();
            } else {
                this.isRunning = false;
                this.playAlarmSound();
                if (this.alarmCallback) {
                    this.alarmCallback();
                }
            }
        }
    }

    setDuration(seconds) {
        this.duration = seconds;
        this.currentTime = this.duration;
        this.isRunning = false;
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        return this.isMuted;
    }

    playTickSound() {
        if (this.isMuted) return;
        const now = Date.now();
        if (now >= this.TICK_CONTROL.nextTickTime) {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            oscillator.frequency.value = this.SOUNDS.TICK.frequency;
            gainNode.gain.value = 0.05;
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + this.SOUNDS.TICK.duration);
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + this.SOUNDS.TICK.duration);
            this.TICK_CONTROL.nextTickTime = now + this.TICK_CONTROL.interval;
        }
    }

    playAlarmSound() {
        if (this.isMuted) return;
        this.stopAlarmSound();
        const cycleTime = this.SOUNDS.ALARM.interval * 2;
        const cycles = Math.ceil(30 / cycleTime); // Play for 30 seconds
        for (let i = 0; i < cycles; i++) {
            this.SOUNDS.ALARM.frequencies.forEach((freq) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                oscillator.frequency.value = freq;
                gainNode.gain.value = 0.2;
                const time = this.audioContext.currentTime + i * this.SOUNDS.ALARM.interval;
                gainNode.gain.setValueAtTime(0, time);
                gainNode.gain.linearRampToValueAtTime(0.2, time + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.01, time + this.SOUNDS.ALARM.duration);
                oscillator.start(time);
                oscillator.stop(time + this.SOUNDS.ALARM.duration);
                this.currentAlarmNodes.push(oscillator);
            });
        }
    }

    stopAlarmSound() {
        this.currentAlarmNodes.forEach(node => {
            node.stop();
            node.disconnect();
        });
        this.currentAlarmNodes = [];
    }
}