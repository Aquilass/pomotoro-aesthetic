/**
 * 數學工具類
 */
export class MathUtils {
    /**
     * 將度數轉換為弧度
     * @param {number} degrees - 度數
     * @returns {number} 弧度
     */
    static degToRad(degrees) {
        return degrees * (Math.PI / 180);
    }

    /**
     * 將弧度轉換為度數
     * @param {number} radians - 弧度
     * @returns {number} 度數
     */
    static radToDeg(radians) {
        return radians * (180 / Math.PI);
    }

    /**
     * 計算時間角度
     * @param {number} currentTime - 當前時間（秒）
     * @param {number} totalTime - 總時間（秒）
     * @returns {number} 角度（弧度）
     */
    static calculateTimeAngle(currentTime, totalTime) {
        // 進度：剩餘時間 / 總時間
        const progress = currentTime / totalTime;
        // 將時間轉換為角度 (0-60分鐘 -> 0-2π弧度)
        const totalAngle = (totalTime / 3600) * Math.PI * 2;
        // 從12點位置開始，順時針方向
        // 當進度=1時（滿時間），指針指向設定的時間位置
        // 當進度=0時（時間到），指針指向12點位置
        const angle = (Math.PI / 2) - (totalAngle * (1 - progress));
        return angle;
    }

    /**
     * 計算進度百分比
     * @param {number} currentTime - 當前時間
     * @param {number} totalTime - 總時間
     * @returns {number} 進度百分比 (0-1)
     */
    static calculateProgress(currentTime, totalTime) {
        return Math.max(0, Math.min(1, currentTime / totalTime));
    }

    /**
     * 角度正規化 (0 到 2π)
     * @param {number} angle - 角度
     * @returns {number} 正規化後的角度
     */
    static normalizeAngle(angle) {
        let normalized = angle % (Math.PI * 2);
        if (normalized < 0) normalized += Math.PI * 2;
        return normalized;
    }

    /**
     * 計算兩點之間的距離
     * @param {number} x1 - 第一個點的X座標
     * @param {number} y1 - 第一個點的Y座標
     * @param {number} x2 - 第二個點的X座標
     * @param {number} y2 - 第二個點的Y座標
     * @returns {number} 距離
     */
    static distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * 線性插值
     * @param {number} start - 起始值
     * @param {number} end - 結束值
     * @param {number} t - 插值係數 (0-1)
     * @returns {number} 插值結果
     */
    static lerp(start, end, t) {
        return start + (end - start) * t;
    }

    /**
     * 值限制在指定範圍內
     * @param {number} value - 值
     * @param {number} min - 最小值
     * @param {number} max - 最大值
     * @returns {number} 限制後的值
     */
    static clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    /**
     * 將秒數轉換為分鐘:秒格式
     * @param {number} seconds - 秒數
     * @returns {string} MM:SS格式的字符串
     */
    static formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    /**
     * 計算吸附角度（用於拖拽時的角度對齊）
     * @param {number} angle - 原始角度
     * @param {number} snapInterval - 吸附間隔
     * @returns {number} 吸附後的角度
     */
    static snapAngle(angle, snapInterval = Math.PI / 60) {
        return Math.round(angle / snapInterval) * snapInterval;
    }

    /**
     * 將角度轉換為時間（秒）
     * @param {number} angle - 角度
     * @param {number} maxSeconds - 最大秒數
     * @returns {number} 對應的時間（秒）
     */
    static angleToSeconds(angle, maxSeconds = 3600) {
        const normalizedAngle = this.normalizeAngle(angle);
        const totalSeconds = Math.floor((normalizedAngle / (Math.PI * 2)) * maxSeconds);
        return Math.min(totalSeconds, maxSeconds);
    }

    /**
     * 計算可見進度段數
     * @param {number} currentTime - 當前時間
     * @param {number} totalSegments - 總段數
     * @param {number} maxTime - 最大時間
     * @returns {number} 可見段數
     */
    static calculateVisibleSegments(currentTime, totalSegments, maxTime = 3600) {
        return Math.floor((currentTime / maxTime) * totalSegments);
    }

    /**
     * 平滑過渡函數 (easing)
     * @param {number} t - 時間係數 (0-1)
     * @returns {number} 平滑後的值
     */
    static easeInOutQuad(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    /**
     * 檢查點是否在圓環內
     * @param {number} x - 點的X座標
     * @param {number} y - 點的Y座標
     * @param {number} innerRadius - 內半徑
     * @param {number} outerRadius - 外半徑
     * @returns {boolean} 是否在圓環內
     */
    static isPointInRing(x, y, innerRadius, outerRadius) {
        const distance = Math.sqrt(x * x + y * y);
        return distance >= innerRadius && distance <= outerRadius;
    }
}