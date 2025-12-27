# 产品需求文档 (PRD): 足坛新星雷达 (Wonderkids Radar)

| 文档属性 | 内容 |
| :--- | :--- |
| **版本号** | v1.0.0 (MVP - 最小可行性产品) |
| **撰写人** | Product Director (AI Agent) |
| **状态** | 待开发 (Ready for Dev) |
| **目标用户** | 足球经理(FM)/FIFA 核心玩家、数据控球迷 |
| **商业模式** | 基础功能免费 + 核心深度数据（球探报告）激励视频解锁 |

---

## 1. 产品愿景与核心价值 (Product Vision)
本项目旨在解决足球游戏玩家“虚拟与现实割裂”的痛点。
*   **核心场景**：玩家在游戏中挖掘了一名 17 岁小妖，想知道他在现实世界的本周比赛中表现如何。
*   **产品形态**：一个无需人工运营、基于数据自动化更新的“球员股市”看板。
*   **体验对标**：UI 风格对标《Football Manager 2024》暗黑皮肤，交互流畅度对标原生 App。

---

## 2. 全局交互与 UI 规范 (Design System)

### 2.1 色彩体系 (Dark Mode Only)
为了沉浸感和省电，强制使用深色模式。
*   **背景色 (Background)**: `#111111` (极夜黑)
*   **卡片底色 (Surface)**: `#1F1F1F` (高级灰)
*   **主色调 (Primary)**: `#00F260` (荧光绿 - 代表涨球/高潜)
*   **辅助色 (Secondary)**: `#FF3366` (霓虹红 - 代表状态下滑/伤病)
*   **文本色**: 标题 `#FFFFFF` (100%), 正文 `#888888` (60%)

### 2.2 字体规范
*   **数字/评分**: `DIN Condensed` 或 `Oswald` (强数据感)
*   **中文**: 系统默认无衬线字体

---

## 3. 数据库架构设计 (Schema Design)

基于微信云开发 (CloudBase) 的 NoSQL 结构，需严格执行。

### 3.1 集合：`players` (核心球员库)
| 字段名 | 类型 | 描述 | 示例值 |
| :--- | :--- | :--- | :--- |
| `_id` | String | 唯一标识 | "UUID_v4" |
| `base_info` | Object | 基础静态信息 | `{ name: "Lamine Yamal", club: "Barcelona", position: "RW", age: 17, avatar: "cloud://..." }` |
| `game_meta` | Object | 游戏端元数据 | `{ fm_pa: 195, fifa_pot: 92, label: "Generational Talent" }` |
| `live_stats` | Object | **动态更新数据** | `{ form_score: 7.8, goals: 3, assists: 5, minutes: 890, status: "Starter" }` |
| `trend_chart` | Array | 近5场评分趋势 | `[6.5, 7.2, 8.0, 7.5, 7.9]` |
| `scout_report`| Object | **付费解锁内容** | `{ pros: ["Dribbling", "Vision"], cons: ["Strength"], prediction: "Next Messi" }` |

### 3.2 集合：`user_favorites` (关注关系表)
*采用独立表设计，而非内嵌数组，以应对单用户关注过多导致的文档超限问题。*
*   `_id`: String
*   `_openid`: String (索引字段)
*   `player_id`: String (关联 players._id)
*   `created_at`: Timestamp

---

## 4. 功能模块详述 (Functional Specs)

### 4.1 首页：星探雷达 (pages/index)
**页面逻辑：**
1.  **顶部导航 (Filter Bar)**:
    *   Tab 1: **潜力榜** (按 `game_meta.fm_pa` 降序)
    *   Tab 2: **涨球榜** (按 `live_stats.form_score` 降序)
    *   Tab 3: **伤病名单** (筛选 `status == 'Injured'`)
2.  **列表卡片 (Item Card)**:
    *   **左侧**: 头像 + 俱乐部 Logo (小图标)。
    *   **中上**: 姓名 + 年龄。
    *   **中下**: 状态标签 (如 `[首发]`, `[替补]`, `[伤缺]`)，需用不同颜色区分。
    *   **右侧**: 巨大的 **“现实兑现分”**。
        *   *逻辑*: 如果 (现实分 > 7.5) 显示绿色并加 `↑` 箭头；否则显示灰色。
3.  **下拉刷新**: 触发 `getPlayers` 云函数。

### 4.2 详情页：球员档案 (pages/detail)
**这是商业化变现的核心页面。**

**分区 A: 头部概览 (Header)**
*   展示球员高清半身像、国籍、俱乐部。
*   展示 FM 潜力值 (PA) vs 现实评分 (Form) 的对比进度条。

**分区 B: 生涯数据 (Stats Grid)**
*   使用 Grid 布局展示：出场次数、进球、助攻、黄牌、关键传球。

**分区 C: 深度球探报告 (Premium Content - Lock)**
*   **内容**:
    1.  **六边形能力雷达图** (Canvas 绘制)。
    2.  **AI 潜力预测文案**。
    3.  **未来身价走势图**。
*   **交互状态 (State)**:
    *   **默认状态**: 内容区域覆盖高斯模糊 (Blur: 15px)，中间悬浮大按钮【观看视频解锁完整报告】。
    *   **解锁状态**: 移除模糊，展示 Canvas 图表。
*   **广告逻辑**:
    *   调用 `wx.createRewardedVideoAd`。
    *   监听 `onClose`: 只有当 `res.isEnded` 为 true 时，才执行解锁逻辑 (`setData({ isUnlocked: true })`)。
    *   *容错*: 若广告加载失败，自动降级为直接解锁，保障用户体验。

**分区 D: 底部操作栏 (Actions)**
*   **关注按钮**: 悬浮在右下角。点击触发“加入/移出关注列表”交互，需有震动反馈 (Haptic Feedback)。

### 4.3 关注页：我的阵容 (pages/watchlist)
*   **权限**: 页面加载 (`onShow`) 时检查登录态。
*   **逻辑**: 调用云函数 `getMyFavorites`，联表查询球员最新状态。
*   **周报通知**: 顶部 Banner 显示“你的阵容中本周有 2 人进球，1 人受伤”。

---

## 5. 云开发接口规范 (Cloud Functions API)

### 5.1 `get-player-list`
*   **Input**: `{ page: 1, sort: 'potential' | 'form', filter: 'injured' }`
*   **Logic**:
    *   根据 sort 参数构建 `orderBy` 指令。
    *   每次返回 20 条数据。
    *   **关键**: 必须返回 `_id`, `base_info`, `live_stats`，减少网络包大小。

### 5.2 `toggle-favorite`
*   **Input**: `{ player_id: "xxx" }`
*   **Logic**:
    *   获取当前上下文 `OPENID`。
    *   查询 `user_favorites` 是否存在该记录。
    *   存在 -> `remove()` -> 返回 `{ status: false }`
    *   不存在 -> `add()` -> 返回 `{ status: true }`

### 5.3 `mock-data-init` (初始化脚本)
*   **用途**: 用于项目冷启动，批量插入 10-20 条高保真的 Mock 数据（Lamine Yamal, Endrick, Arda Guler, Kobbie Mainoo 等）。

---

## 6. 开发执行路线图 (Implementation Roadmap)

请 AI 助手严格按照以下阶段生成代码：

*   **Phase 1: 基础设施搭建**
    *   初始化 `app.json` (配置 TabBar, Dark Mode 窗口颜色)。
    *   编写数据库初始化 JSON，包含 10 条完整的“妖人”数据。
*   **Phase 2: 后端逻辑实现**
    *   编写 `get-player-list` 和 `toggle-favorite` 云函数。
*   **Phase 3: 前端核心 UI**
    *   实现首页列表 (List View)。
    *   封装 `Card` 组件。
*   **Phase 4: 商业化与交互**
    *   实现详情页的 **Canvas 雷达图**。
    *   接入 **激励视频广告** 逻辑。
    *   实现 **关注列表** 逻辑。

---