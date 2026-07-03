import { SOUNDS, TIMER } from './config.js';

// 音效管理：滴答聲、警報聲、靜音狀態
export class AudioManager {
    constructor() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.isMuted = true;
        this.currentAlarmNodes = [];
        this.nextTickTime = 0; // 下一次允許播放滴答聲的時間戳
    }

    // 瀏覽器要求使用者互動後才能發聲；在第一次互動時呼叫
    resume() {
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted) this.stopAlarm();
        return this.isMuted;
    }

    // 重設滴答聲節流（設定新時間時呼叫）
    resetTickControl() {
        this.nextTickTime = 0;
    }

    playTick() {
        if (this.isMuted) return;

        const now = Date.now();
        if (now < this.nextTickTime) return; // 確保每秒最多播放一次

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.value = SOUNDS.TICK.frequency;
        gainNode.gain.value = 0.05;
        gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            this.audioContext.currentTime + SOUNDS.TICK.duration
        );

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + SOUNDS.TICK.duration);

        this.nextTickTime = now + TIMER.UPDATE_INTERVAL;
    }

    playAlarm() {
        if (this.isMuted) return;

        const startTime = this.audioContext.currentTime;
        const cycleTime = SOUNDS.ALARM.interval * 2;
        const cycles = Math.ceil(SOUNDS.ALARM.totalDuration / cycleTime);

        for (let i = 0; i < cycles; i++) {
            SOUNDS.ALARM.frequencies.forEach((freq) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);

                oscillator.frequency.value = freq;

                const time = startTime + i * SOUNDS.ALARM.interval;
                gainNode.gain.setValueAtTime(0, time);
                gainNode.gain.linearRampToValueAtTime(0.2, time + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.01, time + SOUNDS.ALARM.duration);

                oscillator.start(time);
                oscillator.stop(time + SOUNDS.ALARM.duration);

                this.currentAlarmNodes.push(oscillator);
            });
        }
    }

    stopAlarm() {
        this.currentAlarmNodes.forEach((node) => {
            node.stop();
            node.disconnect();
        });
        this.currentAlarmNodes = [];
    }
}
