# 设计文档 - 足坛新星雷达

## 概述

足坛新星雷达是一个基于微信小程序云开发的全栈应用，采用 Serverless 架构。系统由三个主要层次组成：

1. **表现层**: 微信小程序客户端，使用 WXML/WXSS/JavaScript 实现
2. **业务逻辑层**: 云函数，处理数据查询、用户关注和广告解锁逻辑
3. **数据层**: 云数据库（NoSQL），存储球员数据和用户关注关系

### 技术栈

- **前端框架**: 微信小程序原生框架
- **后端**: 微信云开发 (CloudBase)
- **数据库**: 云数据库 (NoSQL)
- **存储**: 云存储 (用于球员头像等静态资源)
- **广告**: 微信激励视频广告 API

### 设计原则

1. **数据驱动**: 所有 UI 状态由数据模型驱动，确保一致性
2. **离线优先**: 利用小程序缓存机制，提升加载速度
3. **性能优化**: 按需加载、图片懒加载、数据分页
4. **用户体验**: 流畅动画、即时反馈、容错处理

## 架构

### 系统架构图

```
┌─────────────────────────────────────────────────────────┐
│                    微信小程序客户端                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │ 首页列表  │  │ 球员详情  │  │ 关注列表  │              │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘              │
│       │             │             │                     │
│       └─────────────┴─────────────┘                     │
│                     │                                   │
└─────────────────────┼───────────────────────────────────┘
                      │ wx.cloud API
┌─────────────────────┼───────────────────────────────────┐
│                     │    微信云开发平台                    │
│       ┌─────────────┴─────────────┐                     │
│       │      云函数集合             │                     │
│       │  ┌──────────────────────┐ │                     │
│       │  │ getPlayerList        │ │                     │
│       │  │ getPlayerDetail      │ │                     │
│       │  │ toggleFavorite       │ │                     │
│       │  │ getMyFavorites       │ │                     │
│       │  │ initMockData         │ │                     │
│       │  └──────────┬───────────┘ │                     │
│       └─────────────┼─────────────┘                     │
│                     │                                   │
│       ┌─────────────┴─────────────┐                     │
│       │      云数据库               │                     │
│       │  ┌──────────────────────┐ │                     │
│       │  │ players 集合          │ │                     │
│       │  │ user_favorites 集合   │ │                     │
│       │  └──────────────────────┘ │                     │
│       └───────────────────────────┘                     │
└─────────────────────────────────────────────────────────┘
```

### 数据流

1. **球员列表加载流程**:
   ```
   用户打开首页 → 调用 getPlayerList 云函数 → 查询 players 集合 
   → 返回球员数据 → 渲染列表 UI
   ```

2. **关注操作流程**:
   ```
   用户点击关注按钮 → 触发震动反馈 → 调用 toggleFavorite 云函数 
   → 检查 user_favorites 集合 → 添加/删除记录 → 返回新状态 
   → 更新按钮 UI
   ```

3. **广告解锁流程**:
   ```
   用户点击解锁按钮 → 加载激励视频广告 → 用户观看广告 
   → 监听 onClose 事件 → 检查 isEnded 标志 → 更新解锁状态 
   → 渲染 Canvas 雷达图
   ```

## 组件和接口

### 前端组件结构

#### 1. 页面组件

**pages/index/index** (首页 - 球员列表)
```javascript
{
  data: {
    activeTab: 'potential',  // 'potential' | 'form' | 'injured'
    playerList: [],
    loading: false,
    page: 1,
    hasMore: true
  },
  methods: {
    onTabChange(tab),      // 切换筛选标签
    loadPlayers(),         // 加载球员列表
    onPullDownRefresh(),   // 下拉刷新
    onReachBottom(),       // 上拉加载更多
    navigateToDetail(playerId)
  }
}
```

**pages/detail/index** (详情页 - 球员档案)
```javascript
{
  data: {
    player: {},
    isFavorited: false,
    isReportUnlocked: false,
    radarChartData: []
  },
  methods: {
    loadPlayerDetail(playerId),
    toggleFavorite(),
    unlockScoutReport(),   // 触发广告
    drawRadarChart(),      // Canvas 绘图
    onShareAppMessage()
  }
}
```

**pages/watchlist/index** (关注页 - 我的阵容)
```javascript
{
  data: {
    favoriteList: [],
    weeklyStats: {
      goalsCount: 0,
      injuredCount: 0
    },
    isLoggedIn: false
  },
  methods: {
    checkLoginStatus(),
    loadFavorites(),
    calculateWeeklyStats(),
    navigateToDetail(playerId)
  }
}
```

#### 2. 自定义组件

**components/player-card/index** (球员卡片)
```javascript
{
  properties: {
    player: Object,
    showFormScore: Boolean
  },
  methods: {
    formatStatus(status),  // 格式化状态标签
    getScoreColor(score)   // 根据分数返回颜色
  }
}
```

**components/radar-chart/index** (雷达图组件)
```javascript
{
  properties: {
    data: Array,  // 六维数据
    labels: Array
  },
  methods: {
    drawChart(),
    calculatePoints()
  }
}
```

### 云函数接口

#### 1. getPlayerList

**功能**: 获取球员列表，支持排序和筛选

**输入参数**:
```javascript
{
  page: Number,        // 页码，从 1 开始
  pageSize: Number,    // 每页数量，默认 20
  sort: String,        // 'potential' | 'form' | 'injured'
  filter: String       // 可选，'injured' 仅返回伤病球员
}
```

**输出**:
```javascript
{
  success: Boolean,
  data: [
    {
      _id: String,
      base_info: {
        name: String,
        club: String,
        position: String,
        age: Number,
        avatar: String,
        nationality: String
      },
      game_meta: {
        fm_pa: Number,
        fifa_pot: Number,
        label: String
      },
      live_stats: {
        form_score: Number,
        goals: Number,
        assists: Number,
        minutes: Number,
        status: String  // 'Starter' | 'Substitute' | 'Injured'
      }
    }
  ],
  total: Number,
  hasMore: Boolean
}
```

**实现逻辑**:
```javascript
const db = cloud.database();
const _ = db.command;

// 构建查询条件
let query = db.collection('players');

// 筛选条件
if (filter === 'injured') {
  query = query.where({
    'live_stats.status': 'Injured'
  });
}

// 排序逻辑
let orderByField;
switch (sort) {
  case 'potential':
    orderByField = 'game_meta.fm_pa';
    break;
  case 'form':
    orderByField = 'live_stats.form_score';
    break;
  default:
    orderByField = 'game_meta.fm_pa';
}

// 执行查询
const result = await query
  .orderBy(orderByField, 'desc')
  .skip((page - 1) * pageSize)
  .limit(pageSize)
  .field({
    _id: true,
    base_info: true,
    game_meta: true,
    live_stats: true
  })
  .get();
```

#### 2. getPlayerDetail

**功能**: 获取单个球员的完整信息

**输入参数**:
```javascript
{
  playerId: String
}
```

**输出**:
```javascript
{
  success: Boolean,
  data: {
    _id: String,
    base_info: Object,
    game_meta: Object,
    live_stats: Object,
    trend_chart: Array,
    scout_report: Object
  }
}
```

#### 3. toggleFavorite

**功能**: 切换球员关注状态

**输入参数**:
```javascript
{
  playerId: String
}
```

**输出**:
```javascript
{
  success: Boolean,
  isFavorited: Boolean  // 操作后的状态
}
```

**实现逻辑**:
```javascript
const wxContext = cloud.getWXContext();
const openid = wxContext.OPENID;

// 查询是否已关注
const existingRecord = await db.collection('user_favorites')
  .where({
    _openid: openid,
    player_id: playerId
  })
  .get();

if (existingRecord.data.length > 0) {
  // 已关注，执行取消关注
  await db.collection('user_favorites')
    .doc(existingRecord.data[0]._id)
    .remove();
  return { success: true, isFavorited: false };
} else {
  // 未关注，执行关注
  await db.collection('user_favorites').add({
    data: {
      _openid: openid,
      player_id: playerId,
      created_at: db.serverDate()
    }
  });
  return { success: true, isFavorited: true };
}
```

#### 4. getMyFavorites

**功能**: 获取当前用户的关注列表

**输入参数**: 无

**输出**:
```javascript
{
  success: Boolean,
  data: [
    {
      player: Object,  // 完整球员信息
      favorited_at: Date
    }
  ],
  weeklyStats: {
    goalsCount: Number,
    injuredCount: Number
  }
}
```

**实现逻辑**:
```javascript
const wxContext = cloud.getWXContext();
const openid = wxContext.OPENID;

// 获取关注列表
const favorites = await db.collection('user_favorites')
  .where({ _openid: openid })
  .get();

// 联表查询球员信息
const playerIds = favorites.data.map(f => f.player_id);
const players = await db.collection('players')
  .where({
    _id: _.in(playerIds)
  })
  .get();

// 计算本周统计
const goalsCount = players.data.filter(p => p.live_stats.goals > 0).length;
const injuredCount = players.data.filter(p => p.live_stats.status === 'Injured').length;
```

#### 5. initMockData

**功能**: 初始化球员数据库（仅用于开发环境）

**输入参数**: 无

**输出**:
```javascript
{
  success: Boolean,
  insertedCount: Number
}
```

## 数据模型

### players 集合

```javascript
{
  _id: "uuid_v4_string",
  
  // 基础静态信息
  base_info: {
    name: "Lamine Yamal",
    club: "Barcelona",
    position: "RW",
    age: 17,
    avatar: "cloud://xxx.png",
    nationality: "Spain",
    club_logo: "cloud://xxx.png"
  },
  
  // 游戏元数据
  game_meta: {
    fm_pa: 195,           // Football Manager 潜力值 (0-200)
    fifa_pot: 92,         // FIFA 潜力值 (0-99)
    label: "Generational Talent"  // 天赋标签
  },
  
  // 动态实时统计
  live_stats: {
    form_score: 7.8,      // 近期平均评分
    goals: 3,
    assists: 5,
    minutes: 890,
    yellow_cards: 2,
    key_passes: 15,
    status: "Starter"     // 'Starter' | 'Substitute' | 'Injured'
  },
  
  // 近5场评分趋势
  trend_chart: [6.5, 7.2, 8.0, 7.5, 7.9],
  
  // 球探报告（付费内容）
  scout_report: {
    pros: ["Dribbling", "Vision", "Pace"],
    cons: ["Strength", "Heading"],
    prediction: "Potential to become one of the best wingers in the world",
    radar_data: [85, 90, 88, 65, 70, 92],  // 六维能力值
    radar_labels: ["Pace", "Shooting", "Passing", "Defending", "Physical", "Dribbling"],
    value_trend: [5000000, 8000000, 15000000, 25000000]  // 身价走势（欧元）
  },
  
  // 元数据
  created_at: Date,
  updated_at: Date
}
```

### user_favorites 集合

```javascript
{
  _id: "auto_generated_id",
  _openid: "user_openid",      // 微信用户唯一标识（自动注入）
  player_id: "player_uuid",    // 关联 players._id
  created_at: Date
}
```

**索引设计**:
- `_openid` + `player_id` 复合索引（唯一）
- `_openid` 单字段索引（用于查询用户的所有关注）

## 正确性属性

*属性是一种特征或行为，应该在系统的所有有效执行中保持为真——本质上是关于系统应该做什么的正式陈述。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*


### 属性 1: 列表项渲染完整性
*对于任意*球员数据对象，渲染为列表项后应包含球员头像、姓名、年龄、俱乐部标识、状态标签和现实兑现分这六个必需字段
**验证需求: 1.1**

### 属性 2: 潜力榜排序正确性
*对于任意*球员列表，按潜力值排序后，列表中任意相邻两个球员的潜力值应满足前者大于或等于后者
**验证需求: 1.2**

### 属性 3: 涨球榜排序正确性
*对于任意*球员列表，按现实兑现分排序后，列表中任意相邻两个球员的现实兑现分应满足前者大于或等于后者
**验证需求: 1.3**

### 属性 4: 伤病筛选完整性
*对于任意*球员列表，筛选伤病球员后，结果列表中所有球员的状态字段都应该等于 'Injured'
**验证需求: 1.4**

### 属性 5: 高分显示样式正确性
*对于任意*现实兑现分，当分数大于 7.5 时，格式化函数应返回包含绿色样式类和向上箭头的标记
**验证需求: 1.5**

### 属性 6: 详情页头部渲染完整性
*对于任意*球员数据对象，渲染详情页头部后应包含高清头像、国籍、俱乐部、潜力值和现实兑现分这五个字段
**验证需求: 2.2**

### 属性 7: 详情页统计数据完整性
*对于任意*球员数据对象，渲染统计区域后应包含出场次数、进球数、助攻数、黄牌数和关键传球数这五个统计字段
**验证需求: 2.3**

### 属性 8: 球探报告解锁状态转换
*对于任意*球探报告，当解锁操作成功执行后，isUnlocked 状态应从 false 变为 true
**验证需求: 3.2**

### 属性 9: 广告未完整观看状态不变性
*对于任意*球探报告，当广告关闭事件的 isEnded 标志为 false 时，isUnlocked 状态应保持不变
**验证需求: 3.3**

### 属性 10: 雷达图数据绘制完整性
*对于任意*六维能力数据数组，Canvas 绘图函数应成功绘制六个顶点的多边形且不抛出错误
**验证需求: 3.5**

### 属性 11: 关注关系创建幂等性
*对于任意*用户和球员组合，如果关注关系不存在，执行关注操作后数据库中应存在该关注记录
**验证需求: 4.2**

### 属性 12: 关注关系删除幂等性
*对于任意*用户和球员组合，如果关注关系已存在，执行取消关注操作后数据库中应不存在该关注记录
**验证需求: 4.3**

### 属性 13: 关注状态 UI 同步
*对于任意*关注状态，UI 按钮的视觉状态（已关注/未关注）应与数据库中的实际关注关系一致
**验证需求: 4.4**

### 属性 14: 关注列表联表查询正确性
*对于任意*用户的关注关系列表，联表查询返回的球员数据数量应等于关注关系的数量
**验证需求: 5.3**

### 属性 15: 本周统计计算正确性
*对于任意*关注的球员列表，本周进球球员数量应等于进球数大于 0 的球员数量，受伤球员数量应等于状态为 'Injured' 的球员数量
**验证需求: 5.4**

### 属性 16: 查询参数正确构建
*对于任意*排序参数（potential/form）和筛选条件，云函数应构建对应的数据库查询条件
**验证需求: 6.2**

### 属性 17: 分页限制正确性
*对于任意*数据库查询结果，返回的记录数量应小于或等于 20
**验证需求: 6.3**

### 属性 18: 字段过滤正确性
*对于任意*球员查询结果，返回的数据对象应仅包含 _id、base_info 和 live_stats 字段，不应包含 scout_report 字段
**验证需求: 6.4**

### 属性 19: 主色调应用一致性
*对于任意*主要操作元素（按钮、高亮文本），其样式中的颜色值应为 #00F260
**验证需求: 7.2**

### 属性 20: 负面状态颜色一致性
*对于任意*警告或负面状态元素（伤病标签、下滑指标），其样式中的颜色值应为 #FF3366
**验证需求: 7.3**

### 属性 21: 文本透明度分级正确性
*对于任意*文本元素，标题类文本的不透明度应为 100%，正文类文本的不透明度应为 60%
**验证需求: 7.4**

### 属性 22: 批量插入数量范围
*对于任意*数据初始化操作，插入的球员记录数量应在 10 到 20 之间（包含边界）
**验证需求: 8.1**

### 属性 23: 插入数据完整性
*对于任意*批量插入的球员记录，每条记录都应包含 base_info、game_meta、live_stats、trend_chart 和 scout_report 这五个顶层字段
**验证需求: 8.2**

## 错误处理

### 网络错误处理

1. **云函数调用失败**
   - 场景: 网络不稳定或云函数超时
   - 策略: 显示友好的错误提示，提供重试按钮
   - 实现: 使用 try-catch 包裹所有 wx.cloud.callFunction 调用

2. **图片加载失败**
   - 场景: 球员头像或俱乐部 Logo 加载失败
   - 策略: 显示默认占位图
   - 实现: 使用 WXML 的 binderror 事件监听

### 数据异常处理

1. **空数据处理**
   - 场景: 球员列表为空或关注列表为空
   - 策略: 显示空状态页面，引导用户操作
   - 实现: 在数据加载完成后检查数组长度

2. **数据字段缺失**
   - 场景: 后端返回的球员数据缺少某些字段
   - 策略: 使用默认值填充，避免页面崩溃
   - 实现: 使用可选链操作符和默认值


### 广告相关错误

1. **激励视频加载失败**
   - 场景: 广告 SDK 初始化失败或无广告填充
   - 策略: 自动降级，直接解锁内容
   - 实现: 监听 onError 事件，设置 isUnlocked = true

2. **广告播放中断**
   - 场景: 用户未看完广告就关闭
   - 策略: 保持锁定状态，允许重新观看
   - 实现: 检查 onClose 事件的 isEnded 参数

### 权限错误

1. **用户未授权登录**
   - 场景: 访问关注列表但未登录
   - 策略: 显示登录引导，调用 wx.getUserProfile
   - 实现: 在页面 onShow 时检查登录状态

2. **Canvas 绘图权限**
   - 场景: 某些设备不支持 Canvas 2D
   - 策略: 降级为静态图片展示
   - 实现: 使用 try-catch 包裹 Canvas 操作

## 测试策略

### 单元测试

使用微信小程序官方测试框架 `miniprogram-simulate` 进行单元测试。

**测试范围**:
1. **工具函数测试**
   - 数据格式化函数（formatStatus, getScoreColor）
   - 数据计算函数（calculateWeeklyStats）
   - 排序和筛选逻辑

2. **组件测试**
   - player-card 组件的渲染输出
   - radar-chart 组件的 Canvas 绘制

**示例测试**:
```javascript
// 测试分数颜色格式化
describe('getScoreColor', () => {
  it('should return green for score > 7.5', () => {
    expect(getScoreColor(8.0)).toBe('#00F260');
  });
  
  it('should return gray for score <= 7.5', () => {
    expect(getScoreColor(7.0)).toBe('#888888');
  });
});
```

### 属性基础测试 (Property-Based Testing)

使用 `fast-check` 库进行属性基础测试，验证系统在各种输入下的正确性。

**测试库**: fast-check (JavaScript 属性测试库)
**配置**: 每个属性测试至少运行 100 次迭代

**测试范围**:
1. **排序属性测试**
   - 验证任意球员列表排序后的单调性
   
2. **筛选属性测试**
   - 验证筛选结果的完整性和正确性

3. **数据完整性测试**
   - 验证渲染函数对任意输入都返回完整字段

4. **状态转换测试**
   - 验证关注/取消关注的幂等性

**示例属性测试**:
```javascript
const fc = require('fast-check');

// 属性 2: 潜力榜排序正确性
// Feature: wonderkids-radar, Property 2: 潜力榜排序正确性
describe('Property 2: Potential sorting correctness', () => {
  it('should sort players by potential in descending order', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({
          _id: fc.string(),
          game_meta: fc.record({ fm_pa: fc.integer(0, 200) }),
          base_info: fc.record({ name: fc.string() })
        })),
        (players) => {
          const sorted = sortByPotential(players);
          for (let i = 0; i < sorted.length - 1; i++) {
            expect(sorted[i].game_meta.fm_pa)
              .toBeGreaterThanOrEqual(sorted[i + 1].game_meta.fm_pa);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// 属性 4: 伤病筛选完整性
// Feature: wonderkids-radar, Property 4: 伤病筛选完整性
describe('Property 4: Injury filter completeness', () => {
  it('should only return injured players', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({
          _id: fc.string(),
          live_stats: fc.record({
            status: fc.constantFrom('Starter', 'Substitute', 'Injured')
          })
        })),
        (players) => {
          const filtered = filterInjured(players);
          filtered.forEach(player => {
            expect(player.live_stats.status).toBe('Injured');
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});

// 属性 11: 关注关系创建幂等性
// Feature: wonderkids-radar, Property 11: 关注关系创建幂等性
describe('Property 11: Favorite creation idempotency', () => {
  it('should create favorite relation if not exists', async () => {
    fc.assert(
      fc.asyncProperty(
        fc.string(),  // userId
        fc.string(),  // playerId
        async (userId, playerId) => {
          // 确保初始状态不存在
          await removeFavorite(userId, playerId);
          
          // 执行关注操作
          const result = await toggleFavorite(userId, playerId);
          
          // 验证关注关系已创建
          const exists = await checkFavoriteExists(userId, playerId);
          expect(exists).toBe(true);
          expect(result.isFavorited).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// 属性 17: 分页限制正确性
// Feature: wonderkids-radar, Property 17: 分页限制正确性
describe('Property 17: Pagination limit correctness', () => {
  it('should return at most 20 records', () => {
    fc.assert(
      fc.asyncProperty(
        fc.integer(1, 10),  // page number
        fc.constantFrom('potential', 'form'),  // sort type
        async (page, sort) => {
          const result = await getPlayerList({ page, sort, pageSize: 20 });
          expect(result.data.length).toBeLessThanOrEqual(20);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### 集成测试

**测试范围**:
1. **端到端流程测试**
   - 用户浏览列表 → 点击详情 → 观看广告 → 解锁报告
   - 用户关注球员 → 查看关注列表 → 取消关注

2. **云函数集成测试**
   - 测试云函数与数据库的交互
   - 测试云函数的错误处理

**工具**: 微信开发者工具的自动化测试功能

### 性能测试

**测试指标**:
1. **首屏加载时间**: < 2 秒
2. **列表滚动帧率**: ≥ 60 FPS
3. **Canvas 绘图时间**: < 500ms
4. **云函数响应时间**: < 1 秒

**测试方法**:
- 使用微信开发者工具的性能面板
- 使用 `wx.getPerformance()` API 收集性能数据

## 实现注意事项

### 性能优化

1. **图片优化**
   - 使用 WebP 格式
   - 实现图片懒加载
   - 使用云存储 CDN 加速

2. **数据缓存**
   - 使用 `wx.setStorage` 缓存球员列表
   - 设置合理的缓存过期时间（5 分钟）

3. **分页加载**
   - 实现虚拟列表（长列表优化）
   - 上拉加载更多

### 安全考虑

1. **数据权限**
   - 云函数中验证用户身份（OPENID）
   - 关注列表仅返回当前用户的数据

2. **输入验证**
   - 验证云函数参数的合法性
   - 防止 SQL 注入（虽然是 NoSQL，但仍需注意）

3. **敏感信息保护**
   - 不在客户端存储敏感数据
   - 使用 HTTPS 传输

### 可维护性

1. **代码组织**
   - 使用模块化设计
   - 分离业务逻辑和 UI 逻辑

2. **配置管理**
   - 将颜色、字体等设计规范提取为常量
   - 使用环境变量管理云环境 ID

3. **日志记录**
   - 在关键操作处添加日志
   - 使用云开发的日志服务

### 用户体验优化

1. **加载状态**
   - 显示骨架屏而非空白页面
   - 使用加载动画提升感知性能

2. **交互反馈**
   - 按钮点击震动反馈
   - 操作成功/失败的 Toast 提示

3. **错误提示**
   - 友好的错误文案
   - 提供明确的操作指引

## 部署和发布

### 云函数部署

1. 在微信开发者工具中右键云函数目录
2. 选择"上传并部署：云端安装依赖"
3. 等待部署完成

### 数据库初始化

1. 执行 `initMockData` 云函数
2. 验证数据插入成功
3. 在云控制台创建必要的索引

### 小程序发布

1. 在开发者工具中点击"上传"
2. 填写版本号和更新说明
3. 在小程序后台提交审核
4. 审核通过后发布

### 监控和维护

1. **性能监控**
   - 使用微信小程序后台的性能分析
   - 监控云函数调用次数和耗时

2. **错误监控**
   - 配置云开发的错误告警
   - 定期查看错误日志

3. **数据更新**
   - 定期更新球员的实时统计数据
   - 可以通过定时触发器自动更新
