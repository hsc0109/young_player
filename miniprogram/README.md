# 足坛新星雷达 - 小程序前端

## 项目结构

```
miniprogram/
├── app.js                  # 小程序入口文件
├── app.json                # 全局配置（页面路由、TabBar、深色模式）
├── app.wxss                # 全局样式（深色主题、工具类）
├── theme.json              # 主题配置（深色/浅色模式）
├── config/                 # 配置文件
│   └── cloud.js           # 云开发配置
├── constants/              # 常量定义
│   └── design.js          # 设计系统常量（颜色、字体、间距等）
├── utils/                  # 工具函数
│   └── util.js            # 通用工具函数
├── pages/                  # 页面目录
│   ├── index/             # 首页 - 球员列表
│   ├── detail/            # 详情页 - 球员档案
│   └── watchlist/         # 关注页 - 我的阵容
└── components/             # 自定义组件（待创建）
    ├── player-card/       # 球员卡片组件
    └── radar-chart/       # 雷达图组件
```

## 设计系统

### 颜色方案

项目采用深色模式设计，主要颜色包括：

- **背景色**
  - 主背景: `#111111`
  - 卡片背景: `#1F1F1F`

- **主题色**
  - 主色调（荧光绿）: `#00F260`
  - 辅助色（霓虹红）: `#FF3366`

- **文本色**
  - 标题: `rgba(255, 255, 255, 1)` - 100% 不透明度
  - 正文: `rgba(255, 255, 255, 0.6)` - 60% 不透明度
  - 辅助: `rgba(255, 255, 255, 0.4)` - 40% 不透明度

### 使用设计系统

#### 在 JS 中使用

```javascript
import { COLORS, FONTS, SPACING } from '../../constants/design';

// 使用颜色
const primaryColor = COLORS.PRIMARY; // #00F260

// 使用字体大小
const titleSize = FONTS.SIZE_TITLE; // 28rpx

// 使用间距
const padding = SPACING.MD; // 24rpx
```

#### 在 WXSS 中使用工具类

```html
<!-- 颜色工具类 -->
<view class="bg-secondary text-primary">深色背景，白色文字</view>
<text class="color-primary">荧光绿文字</text>

<!-- 字体工具类 -->
<text class="font-title font-bold">粗体标题</text>

<!-- 间距工具类 -->
<view class="p-md m-sm">内边距24rpx，外边距16rpx</view>

<!-- 布局工具类 -->
<view class="flex-between">左右分布</view>

<!-- 圆角工具类 -->
<view class="card radius-md">圆角卡片</view>
```

## 页面说明

### 1. 首页 (pages/index)

球员列表页面，支持三种视图：
- 潜力榜：按潜力值排序
- 涨球榜：按现实表现排序
- 伤病名单：仅显示受伤球员

**功能**：
- 标签切换
- 下拉刷新
- 上拉加载更多
- 点击跳转详情

### 2. 详情页 (pages/detail)

球员详细档案页面

**功能**：
- 显示球员完整信息
- 观看广告解锁球探报告
- 关注/取消关注球员

### 3. 关注页 (pages/watchlist)

用户关注的球员列表

**功能**：
- 登录状态检查
- 显示本周统计
- 关注列表管理

## 工具函数

### 通用工具 (utils/util.js)

```javascript
import { 
  showLoading, 
  hideLoading, 
  showSuccess, 
  showError,
  callCloudFunction,
  setCache,
  getCache,
  vibrate
} from '../../utils/util';

// 显示加载
showLoading('加载中...');

// 调用云函数
const result = await callCloudFunction('getPlayerList', { page: 1 });

// 缓存数据（5分钟过期）
setCache('playerList', data, 5 * 60 * 1000);

// 获取缓存
const cachedData = getCache('playerList');

// 震动反馈
vibrate('short');
```

## 云开发配置

### 1. 配置环境 ID

在 `miniprogram/app.js` 中配置云环境 ID：

```javascript
this.globalData = {
  env: "your-env-id", // 填入你的云环境 ID
  // ...
};
```

或在 `miniprogram/config/cloud.js` 中配置：

```javascript
export const CLOUD_ENV_ID = 'your-env-id';
```

### 2. 创建数据库集合

在云控制台创建以下集合：
- `players` - 球员数据
- `user_favorites` - 用户关注关系

### 3. 配置数据库索引

为 `user_favorites` 集合创建索引：
- `_openid` + `player_id` 复合索引（唯一）
- `_openid` 单字段索引

### 4. 部署云函数

需要创建并部署以下云函数：
- `getPlayerList` - 获取球员列表
- `getPlayerDetail` - 获取球员详情
- `toggleFavorite` - 切换关注状态
- `getMyFavorites` - 获取关注列表
- `initMockData` - 初始化数据（开发用）

详见 `cloudfunctions/README.md`

## 开发指南

### 1. 启动项目

1. 使用微信开发者工具打开项目
2. 配置云环境 ID
3. 上传并部署云函数
4. 创建数据库集合和索引
5. 运行 `initMockData` 云函数初始化数据

### 2. 代码规范

- 使用 ES6+ 语法
- 组件和页面使用 JSDoc 注释
- 样式使用 rpx 单位
- 遵循微信小程序最佳实践

### 3. 性能优化

- 使用图片懒加载
- 实现数据缓存（5分钟过期）
- 分页加载数据
- 使用骨架屏提升感知性能

### 4. 错误处理

- 所有云函数调用都应包含错误处理
- 网络错误显示友好提示
- 提供重试机制

## 下一步开发

根据任务列表 (`.kiro/specs/wonderkids-radar/tasks.md`)，接下来需要实现：

1. ✅ 项目基础设施搭建（已完成）
2. 数据库设计与初始化
3. 云函数实现
4. 自定义组件开发
5. 页面功能完善

## 注意事项

1. **云环境配置**：确保在 `app.js` 中正确配置云环境 ID
2. **基础库版本**：需要 2.2.3 或以上版本支持云开发
3. **TabBar 图标**：确保 `images/icons/` 目录下有对应的图标文件
4. **深色模式**：项目强制使用深色模式，确保所有组件适配
5. **安全区域**：注意处理 iPhone X 等设备的安全区域

## 技术栈

- 微信小程序原生框架
- 微信云开发 (CloudBase)
- Canvas 2D API（雷达图）
- 微信激励视频广告 API
