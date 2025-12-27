# ⚽ 足坛新星雷达 (Wonderkids Radar)

> 一个基于微信小程序云开发的足球新星追踪应用，帮助 FM/FIFA 玩家追踪现实世界中的年轻球员表现。

![Version](https://img.shields.io/badge/version-1.0.0-green.svg)
![WeChat](https://img.shields.io/badge/WeChat-MiniProgram-brightgreen.svg)
![CloudBase](https://img.shields.io/badge/CloudBase-Enabled-blue.svg)

## ✨ 项目特色

- 🎮 **游戏与现实结合**：追踪 FM/FIFA 中的妖人在现实世界的表现
- 📊 **实时数据看板**：潜力榜、涨球榜、伤病名单一目了然
- ⭐ **智能关注系统**：关注喜欢的球员，获取周报统计
- 🎬 **激励视频解锁**：观看视频解锁深度球探报告
- 🌙 **Dark Mode 设计**：完全遵循 FM 2024 暗黑风格
- ☁️ **云开发架构**：无需服务器，开箱即用

## 🚀 快速开始

### 5 分钟部署
```bash
# 1. 克隆项目
git clone <repository-url>

# 2. 使用微信开发者工具打开项目

# 3. 开通云开发服务

# 4. 上传云函数（右键 -> 上传并部署）

# 5. 执行 initMockData 初始化数据

# 6. 编译运行
```

详细步骤请查看 [快速启动指南](./QUICK_START.md)

## 📱 功能展示

### 首页 - 发现
- 三个标签页：潜力榜、涨球榜、伤病名单
- 支持下拉刷新和上拉加载更多
- 实时评分高亮显示（>7.5 显示绿色上升箭头）

### 详情页 - 球员档案
- 球员基本信息和本赛季数据统计
- 深度球探报告（激励视频解锁）
- 能力雷达图、优缺点分析、AI 潜力预测
- 一键关注功能（震动反馈）

### 关注页 - 我的阵容
- 已关注球员列表
- 本周统计摘要（进球、受伤人数）
- 快速跳转到球员详情

## 🛠️ 技术栈

- **前端框架**：微信小程序原生开发
- **后端服务**：微信云开发 (CloudBase)
- **数据库**：云开发 NoSQL 数据库
- **云函数**：Node.js 12+
- **UI 设计**：Dark Mode，对标 FM 2024

## 📂 项目结构

```
wonderkids-radar/
├── miniprogram/              # 小程序前端
│   ├── pages/               # 页面
│   │   ├── index/          # 首页 - 球员列表
│   │   ├── detail/         # 详情页
│   │   └── watchlist/      # 关注列表
│   ├── app.js              # 小程序入口
│   ├── app.json            # 全局配置
│   └── app.wxss            # 全局样式
├── cloudfunctions/          # 云函数
│   ├── getPlayerList/      # 获取球员列表
│   ├── getPlayerDetail/    # 获取球员详情
│   ├── getMyFavorites/     # 获取关注列表
│   ├── toggleFavorite/     # 切换关注状态
│   ├── initMockData/       # 初始化数据
│   └── models/             # 数据模型
├── prd.md                  # 产品需求文档
├── QUICK_START.md          # 快速启动指南
├── DEPLOYMENT_GUIDE.md     # 详细部署指南
└── PROJECT_SUMMARY.md      # 项目总结

```

## 📊 数据库设计

### players 集合
存储球员的基本信息、游戏数据、实时统计和球探报告。

### user_favorites 集合
存储用户的关注关系，采用独立表设计避免文档超限。

详细数据结构请查看 [数据库架构文档](./cloudfunctions/DATABASE_SCHEMA.md)

## 🎯 核心功能

### 1. 智能排序
- **潜力榜**：按 FM 潜力值 (PA) 降序
- **涨球榜**：按现实评分 (Form Score) 降序
- **伤病名单**：筛选状态为 Injured 的球员

### 2. 关注系统
- 幂等操作：重复点击自动切换状态
- 联表查询：高效获取关注球员的最新数据
- 周报统计：自动计算本周进球和受伤人数

### 3. 激励视频
- 完整观看视频解锁球探报告
- 容错处理：广告加载失败自动解锁
- 模糊遮罩 + 解锁动画

### 4. 性能优化
- 分页加载减少单次数据量
- 字段过滤减少网络传输
- 数据库索引加速查询

## 📖 文档导航

- [快速启动指南](./QUICK_START.md) - 5 分钟快速部署
- [详细部署指南](./DEPLOYMENT_GUIDE.md) - 完整部署流程和配置说明
- [项目总结](./PROJECT_SUMMARY.md) - 项目架构和技术实现
- [产品需求文档](./prd.md) - 完整的 PRD 文档
- [数据库架构](./cloudfunctions/DATABASE_SCHEMA.md) - 数据结构说明
- [部署检查清单](./cloudfunctions/DEPLOYMENT_CHECKLIST.md) - 上线前检查
- [索引设置指南](./cloudfunctions/INDEX_SETUP_GUIDE.md) - 数据库索引配置

## 🔧 环境要求

- 微信开发者工具 >= 1.06.0
- 小程序基础库 >= 2.20.1
- Node.js >= 12.0.0（云函数运行环境）

## 📝 待优化功能

- [ ] Canvas 雷达图绘制
- [ ] 真实数据 API 对接
- [ ] 球员搜索功能
- [ ] 订阅消息推送
- [ ] 本地数据缓存
- [ ] 更多筛选条件

详见 [项目总结](./PROJECT_SUMMARY.md) 的"待优化项"章节。

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 开源协议

MIT License

## 🙏 致谢

- 数据来源：Mock 数据基于真实球员信息
- UI 设计：参考 Football Manager 2024
- 技术支持：微信云开发团队

---

**Made with ⚽ for FM/FIFA Players**

如有问题，请查看文档或提交 Issue。

