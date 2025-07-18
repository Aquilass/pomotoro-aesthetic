# 3D番茄鐘角度計算完整修復文檔

## 修復概述

本次修復解決了3D番茄鐘應用中的角度計算問題，確保點擊時間位置與指針顯示位置完全對應。

## 問題分析

### 1. 核心問題
- **症狀**: 點擊30分鐘位置時，指針錯誤地指向15分鐘位置
- **原因**: 模組化重構時，角度計算公式與原始代碼不一致
- **影響**: 所有時間位置的點擊都不準確

### 2. 根本原因
通過對比原始 `main.js` 和新的模組化代碼，發現以下差異：

#### 舊代碼（正確）：
```javascript
// 點擊轉角度
let normalizedAngle = (-angle + Math.PI / 2) % (Math.PI * 2);

// 角度吸附（關鍵特性）
const snapAngle = Math.round(normalizedAngle / (Math.PI / 60)) * (Math.PI / 60);
const totalSeconds = Math.floor((snapAngle / (Math.PI * 2)) * 3600);
const snappedSeconds = Math.round(totalSeconds / 30) * 30;

// 指針位置
const angle = Math.PI / 2 - timePosition * progress;
```

#### 新代碼（錯誤）：
```javascript
// 錯誤的角度計算
let clockwiseAngle = (Math.PI / 2) - angle;

// 缺少吸附機制
const minutes = Math.round((clockwiseAngle / (Math.PI * 2)) * 60);

// 錯誤的指針位置
const angle = (Math.PI / 2) - totalAngle;
```

## 修復內容

### 1. InteractionSystem.js - 點擊檢測修復

#### 修復前：
```javascript
let clockwiseAngle = (Math.PI / 2) - angle;
const minutes = Math.round((clockwiseAngle / (Math.PI * 2)) * 60);
const duration = minutes * 60;
```

#### 修復後：
```javascript
let normalizedAngle = (-angle + Math.PI / 2) % (Math.PI * 2);
const snapAngle = Math.round(normalizedAngle / (Math.PI / 60)) * (Math.PI / 60);
const totalSeconds = Math.floor((snapAngle / (Math.PI * 2)) * 3600);
const snappedSeconds = Math.round(totalSeconds / 30) * 30;
const duration = Math.min(snappedSeconds, 3600);
```

**修復要點**：
- 使用正確的角度轉換公式：`(-angle + Math.PI / 2) % (Math.PI * 2)`
- 加入30秒間隔的吸附機制，確保時間對齊
- 三個位置都需要修復：`handleRingClick()`, `handleDragMove()`, `handleGeneralClick()`

### 2. HandAndKnob.js - 指針位置修復

#### 修復前：
```javascript
const totalAngle = (duration / 3600) * Math.PI * 2;
const angle = (Math.PI / 2) - totalAngle;
```

#### 修復後：
```javascript
const maxAngle = Math.PI * 2;
const timePosition = (duration / 3600) * maxAngle;
const initialAngle = Math.PI / 2 - timePosition;
```

**修復要點**：
- 使用與舊代碼 `initializeProgress()` 相同的計算邏輯
- 確保指針位置與時間設置完全一致

### 3. MathUtils.js - 工具函數修復

#### 修復前：
```javascript
const totalAngle = (totalTime / 3600) * Math.PI * 2;
const angle = (Math.PI / 2) - (totalAngle * (1 - progress));
```

#### 修復後：
```javascript
const maxAngle = Math.PI * 2;
const timePosition = (totalTime / 3600) * maxAngle;
const angle = Math.PI / 2 - timePosition * progress;
```

**修復要點**：
- 統一使用舊代碼的正確計算公式
- 確保所有組件使用相同的角度計算邏輯

### 4. constants.js - 配置修復

#### 修復項目1：可點擊環範圍
```javascript
// 修復前
RING: {
    INNER: 0.8,
    OUTER: 1,
    WIDTH: 0.25
}

// 修復後
RING: {
    INNER: 0.975,  // TICKS - WIDTH/2 = 1.1 - 0.125 = 0.975
    OUTER: 1.225,  // TICKS + WIDTH/2 = 1.1 + 0.125 = 1.225
    WIDTH: 0.25
}
```

#### 修復項目2：Z軸層級
```javascript
// 修復前
HAND_GROUP: 1.256,
CLICKABLE_RING: 1.257,
TICKS: 1.258,
NUMBERS: 1.270,

// 修復後
TICKS: 1.256,           // 刻度移到前面
NUMBERS: 1.257,         // 數字移到前面
HAND_GROUP: 1.258,
CLICKABLE_RING: 1.259,  // 可點擊環移到最上層
```

**修復要點**：
- 使用舊代碼的動態計算範圍，確保可點擊環完全覆蓋刻度區域
- 調整Z軸層級，確保可點擊環在最上層，不被刻度遮擋

## 修復的關鍵機制

### 1. 30秒吸附機制
- **角度吸附**: `Math.round(normalizedAngle / (Math.PI / 60)) * (Math.PI / 60)`
- **時間吸附**: `Math.round(totalSeconds / 30) * 30`
- **作用**: 確保時間設置對齊到30秒間隔，提供更精確的控制

### 2. 統一的角度計算
- **參考點**: 12點位置作為0度起點
- **方向**: 順時針計算
- **公式**: `(-angle + Math.PI / 2) % (Math.PI * 2)`

### 3. 正確的坐標系轉換
- **Three.js坐標系**: Y軸向上，X軸向右
- **時鐘坐標系**: 12點為0度，3點為90度
- **轉換**: 使用 `Math.atan2(y, x)` 後進行正確的角度正規化

## 測試驗證

### 1. 功能測試
- ✅ 點擊5分鐘 → 指針指向5分鐘位置
- ✅ 點擊15分鐘 → 指針指向15分鐘位置
- ✅ 點擊30分鐘 → 指針指向30分鐘位置（修復前會指向15分鐘）
- ✅ 點擊45分鐘 → 指針指向45分鐘位置
- ✅ 點擊60分鐘 → 指針指向60分鐘位置

### 2. 交互測試
- ✅ 點擊刻度數字可以設置時間
- ✅ 點擊刻度線可以設置時間
- ✅ 拖拽指針可以調整時間
- ✅ 可點擊環響應正確

### 3. 視覺驗證
- ✅ 指針位置與時間顯示一致
- ✅ 進度條與指針位置同步
- ✅ 時間格式顯示正確

## 技術細節

### 1. 角度系統
- **範圍**: 0 到 2π 弧度（0 到 360 度）
- **起點**: 12點位置（Math.PI / 2）
- **方向**: 順時針遞增

### 2. 時間映射
- **最大時間**: 3600秒（60分鐘）
- **最小間隔**: 30秒
- **映射關係**: 360度 ↔ 60分鐘

### 3. 性能優化
- 保持原有的吸附機制，提供流暢的用戶體驗
- 統一的角度計算邏輯，減少計算複雜度
- 正確的Z軸層級，確保點擊事件正確傳遞

## 影響範圍

### 1. 修復的文件
- `src/systems/InteractionSystem.js` - 點擊檢測和拖拽邏輯
- `src/components/HandAndKnob.js` - 指針位置計算
- `src/utils/MathUtils.js` - 角度計算工具函數
- `src/config/constants.js` - 配置常數

### 2. 改善的功能
- 時間設置準確性
- 點擊響應準確性
- 拖拽操作準確性
- 視覺一致性

## 後續維護

### 1. 保持一致性
- 所有角度計算都應使用 `MathUtils.calculateTimeAngle()`
- 新增的時間相關功能應遵循相同的角度計算規則

### 2. 測試覆蓋
- 新增角度計算的單元測試
- 確保未來修改不會破壞角度計算邏輯

### 3. 文檔更新
- 保持技術文檔與實際實現同步
- 記錄任何相關的角度計算變更

## 總結

本次修復徹底解決了3D番茄鐘應用中的角度計算問題：

1. **準確性**: 所有時間位置的點擊都能正確響應
2. **一致性**: 指針位置與時間顯示完全一致
3. **可用性**: 用戶可以精確地設置任何時間
4. **可維護性**: 代碼結構清晰，易於理解和維護

修復後的應用完全恢復了原始代碼的正確行為，同時保持了模組化架構的優勢。