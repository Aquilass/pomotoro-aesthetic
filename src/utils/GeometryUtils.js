import * as THREE from 'three';

/**
 * 3D幾何工具類
 */
export class GeometryUtils {
    /**
     * 創建圓角矩形形狀
     * @param {number} width - 寬度
     * @param {number} height - 高度
     * @param {number} radius - 圓角半徑
     * @returns {THREE.Shape} 圓角矩形形狀
     */
    static createRoundedRectShape(width, height, radius) {
        const shape = new THREE.Shape();
        
        // 從左上角開始順時針繪製
        shape.moveTo(-width/2 + radius, -height/2);
        shape.lineTo(width/2 - radius, -height/2);
        shape.quadraticCurveTo(width/2, -height/2, width/2, -height/2 + radius);
        shape.lineTo(width/2, height/2 - radius);
        shape.quadraticCurveTo(width/2, height/2, width/2 - radius, height/2);
        shape.lineTo(-width/2 + radius, height/2);
        shape.quadraticCurveTo(-width/2, height/2, -width/2, height/2 - radius);
        shape.lineTo(-width/2, -height/2 + radius);
        shape.quadraticCurveTo(-width/2, -height/2, -width/2 + radius, -height/2);

        return shape;
    }

    /**
     * 創建擠出設置
     * @param {number} depth - 深度
     * @param {number} bevelThickness - 斜角厚度
     * @param {number} bevelSize - 斜角大小
     * @param {number} bevelSegments - 斜角分段數
     * @returns {Object} 擠出設置對象
     */
    static createExtrudeSettings(depth, bevelThickness = 0.05, bevelSize = 0.05, bevelSegments = 5) {
        return {
            steps: 1,
            depth: depth,
            bevelEnabled: true,
            bevelThickness: bevelThickness,
            bevelSize: bevelSize,
            bevelOffset: 0,
            bevelSegments: bevelSegments
        };
    }

    /**
     * 創建基本材質
     * @param {number} color - 顏色
     * @param {Object} options - 額外選項
     * @returns {THREE.MeshPhongMaterial} 材質對象
     */
    static createBasicMaterial(color, options = {}) {
        const defaults = {
            color: color,
            flatShading: false,
            shininess: 30,
            specular: 0x444444,
            transparent: false,
            opacity: 1
        };
        
        return new THREE.MeshPhongMaterial({ ...defaults, ...options });
    }

    /**
     * 創建按鈕材質
     * @param {number} baseColor - 基礎顏色
     * @param {number} emissiveColor - 發光顏色
     * @param {number} emissiveIntensity - 發光強度
     * @returns {THREE.MeshPhongMaterial} 按鈕材質
     */
    static createButtonMaterial(baseColor, emissiveColor, emissiveIntensity = 0) {
        return new THREE.MeshPhongMaterial({
            color: baseColor,
            emissive: emissiveColor,
            emissiveIntensity: emissiveIntensity,
            shininess: 30,
            specular: 0x444444,
            transparent: false
        });
    }

    /**
     * 創建文字紋理
     * @param {string} text - 文字內容
     * @param {Object} style - 文字樣式
     * @returns {THREE.CanvasTexture} 文字紋理
     */
    static createTextTexture(text, style = {}) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // 預設樣式
        const defaults = {
            width: 512,
            height: 128,
            font: '48px Arial',
            color: '#517561',
            align: 'left',
            baseline: 'middle',
            strokeColor: '#517561',
            strokeWidth: 2
        };
        
        const settings = { ...defaults, ...style };
        
        canvas.width = settings.width;
        canvas.height = settings.height;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = settings.color;
        ctx.font = settings.font;
        ctx.textAlign = settings.align;
        ctx.textBaseline = settings.baseline;
        
        const x = settings.align === 'left' ? 10 : canvas.width / 2;
        const y = canvas.height / 2;
        
        if (settings.strokeWidth > 0) {
            ctx.strokeStyle = settings.strokeColor;
            ctx.lineWidth = settings.strokeWidth;
            ctx.strokeText(text, x, y);
        }
        
        ctx.fillText(text, x, y);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.format = THREE.RGBAFormat;
        
        return texture;
    }

    /**
     * 創建透明環形材質
     * @param {number} color - 顏色
     * @param {number} opacity - 透明度
     * @returns {THREE.MeshPhongMaterial} 環形材質
     */
    static createRingMaterial(color, opacity = 0) {
        return new THREE.MeshPhongMaterial({
            color: color,
            transparent: true,
            opacity: opacity,
            side: THREE.DoubleSide,
            depthWrite: false,
            depthTest: false,
            blending: THREE.AdditiveBlending
        });
    }
}