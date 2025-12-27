/**
 * 设计系统常量
 * Design System Constants
 */

// 颜色系统 (Color System)
export const COLORS = {
  // 背景色 (Background Colors)
  BG_PRIMARY: '#111111',      // 主背景色
  BG_SECONDARY: '#1F1F1F',    // 卡片/次级背景色
  
  // 主题色 (Theme Colors)
  PRIMARY: '#00F260',         // 荧光绿 - 主色调
  SECONDARY: '#FF3366',       // 霓虹红 - 辅助色/警告色
  
  // 文本色 (Text Colors)
  TEXT_PRIMARY: 'rgba(255, 255, 255, 1)',      // 标题文本 - 100% 不透明度
  TEXT_SECONDARY: 'rgba(255, 255, 255, 0.6)',  // 正文文本 - 60% 不透明度
  TEXT_TERTIARY: 'rgba(255, 255, 255, 0.4)',   // 辅助文本 - 40% 不透明度
  
  // 状态色 (Status Colors)
  SUCCESS: '#00F260',         // 成功/高分
  WARNING: '#FF3366',         // 警告/伤病
  INFO: '#888888',            // 信息/中性
  
  // 分数颜色 (Score Colors)
  SCORE_HIGH: '#00F260',      // 高分 (>7.5)
  SCORE_NORMAL: '#888888',    // 普通分数
  SCORE_LOW: '#FF3366',       // 低分
};

// 字体系统 (Typography System)
export const FONTS = {
  // 字体大小 (Font Sizes)
  SIZE_XLARGE: '36rpx',       // 超大标题
  SIZE_LARGE: '32rpx',        // 大标题
  SIZE_TITLE: '28rpx',        // 标题
  SIZE_SUBTITLE: '24rpx',     // 副标题
  SIZE_BODY: '28rpx',         // 正文
  SIZE_CAPTION: '24rpx',      // 说明文字
  SIZE_SMALL: '20rpx',        // 小字
  
  // 字体粗细 (Font Weights)
  WEIGHT_BOLD: 700,
  WEIGHT_SEMIBOLD: 600,
  WEIGHT_MEDIUM: 500,
  WEIGHT_REGULAR: 400,
  WEIGHT_LIGHT: 300,
  
  // 行高 (Line Heights)
  LINE_HEIGHT_TIGHT: 1.2,
  LINE_HEIGHT_NORMAL: 1.5,
  LINE_HEIGHT_RELAXED: 1.8,
};

// 间距系统 (Spacing System)
export const SPACING = {
  // 基础间距单位 (Base Spacing Units)
  XS: '8rpx',
  SM: '16rpx',
  MD: '24rpx',
  LG: '32rpx',
  XL: '48rpx',
  XXL: '64rpx',
  
  // 页面边距 (Page Padding)
  PAGE_HORIZONTAL: '32rpx',
  PAGE_VERTICAL: '24rpx',
  
  // 卡片间距 (Card Spacing)
  CARD_PADDING: '24rpx',
  CARD_MARGIN: '16rpx',
  
  // 组件间距 (Component Spacing)
  COMPONENT_GAP: '16rpx',
};

// 圆角系统 (Border Radius System)
export const RADIUS = {
  NONE: '0',
  SM: '8rpx',
  MD: '16rpx',
  LG: '24rpx',
  ROUND: '999rpx',
  CIRCLE: '50%',
};

// 阴影系统 (Shadow System)
export const SHADOWS = {
  NONE: 'none',
  SM: '0 2rpx 8rpx rgba(0, 0, 0, 0.1)',
  MD: '0 4rpx 16rpx rgba(0, 0, 0, 0.15)',
  LG: '0 8rpx 24rpx rgba(0, 0, 0, 0.2)',
  GLOW_PRIMARY: '0 0 20rpx rgba(0, 242, 96, 0.3)',
  GLOW_SECONDARY: '0 0 20rpx rgba(255, 51, 102, 0.3)',
};

// 动画时长 (Animation Duration)
export const DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
};

// Z-Index 层级 (Z-Index Layers)
export const Z_INDEX = {
  BASE: 1,
  DROPDOWN: 10,
  STICKY: 100,
  FIXED: 1000,
  MODAL_BACKDROP: 1040,
  MODAL: 1050,
  POPOVER: 1060,
  TOOLTIP: 1070,
};

// 断点系统 (Breakpoints) - 虽然小程序较少使用，但保留以备将来扩展
export const BREAKPOINTS = {
  SM: 320,
  MD: 375,
  LG: 414,
  XL: 768,
};

// 导出默认配置 (Export Default Config)
export default {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
  SHADOWS,
  DURATION,
  Z_INDEX,
  BREAKPOINTS,
};
