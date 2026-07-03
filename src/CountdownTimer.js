import { TIMER } from './config.js';

// 倒數計時邏輯：只管時間狀態，不碰畫面與音效
export class CountdownTimer {
    constructor({ onTick, onFinish }) {
        this.duration = TIMER.DEFAULT_DURATION;
        this.currentTime = this.duration;
        this.isRunning = false;
        this.timeScale = 1;
        this.lastTime = 0;
        this.onTick = onTick;
        this.onFinish = onFinish;
    }

    // 設定新的倒數時間（秒），同時停止計時
    setDuration(seconds) {
        this.duration = Math.min(Math.max(seconds, 0), TIMER.MAX_DURATION);
        this.currentTime = this.duration;
        this.isRunning = false;
    }

    start() {
        if (this.currentTime <= 0) return;
        this.isRunning = true;
        this.lastTime = Date.now();
    }

    pause() {
        this.isRunning = false;
    }

    setTimeScale(scale) {
        this.timeScale = scale;
    }

    // 每一影格呼叫；以固定間隔遞減，可套用時間倍數
    update() {
        if (!this.isRunning) return;

        const now = Date.now();
        const delta = now - this.lastTime;
        if (delta < TIMER.UPDATE_INTERVAL) return;

        this.lastTime = now - (delta % TIMER.UPDATE_INTERVAL);

        const decrement = (TIMER.UPDATE_INTERVAL / 1000) * this.timeScale;
        this.currentTime = Math.max(0, this.currentTime - decrement);

        this.onTick(this.currentTime);

        if (this.currentTime <= 0) {
            this.isRunning = false;
            this.onFinish();
        }
    }
}
