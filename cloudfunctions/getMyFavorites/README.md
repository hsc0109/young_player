# getMyFavorites 云函数

## 功能描述

获取当前用户的关注球员列表，包含完整的球员信息和本周统计数据。

## 核心功能

1. **联表查询**: 从 `user_favorites` 集合获取用户关注关系，然后批量查询 `players` 集合获取球员详细信息
2. **本周统计计算**: 
   - 进球球员数量（`goals > 0` 的球员数）
   - 受伤球员数量（`status === 'Injured'` 的球员数）
3. **排序**: 按关注时间倒序排列（最新关注的在前）

## 输入参数

无需参数（自动使用当前用户的 OPENID）

## 返回数据结构

```javascript
{
  success: true,
  data: [
    {
      player: {
        _id: "player_uuid",
        base_info: { ... },
        game_meta: { ... },
        live_stats: { ... },
        trend_chart: [ ... ],
        scout_report: { ... }
      },
      favorited_at: Date  // 关注时间
    }
  ],
  weeklyStats: {
    goalsCount: 3,      // 本周进球球员数
    injuredCount: 1     // 受伤球员数
  }
}
```

## 错误处理

- 用户未登录：返回空列表和错误信息
- 无关注球员：返回空列表和零统计
- 数据库错误：返回错误信息和空数据

## 实现需求

- **需求 5.3**: 联表查询用户关注的球员
- **需求 5.4**: 计算本周统计（进球数、受伤数）

## 使用示例

```javascript
// 在小程序中调用
wx.cloud.callFunction({
  name: 'getMyFavorites',
  success: res => {
    console.log('关注列表:', res.result.data);
    console.log('本周统计:', res.result.weeklyStats);
  }
});
```

## 性能优化

- 使用批量查询（`_.in()`）而非循环查询
- 仅在有关注记录时才查询球员数据
- 使用 Map 数据结构优化球员数据匹配

## 数据库索引要求

确保 `user_favorites` 集合有以下索引：
- `_openid` 单字段索引（用于查询用户的所有关注）
- `_openid` + `player_id` 复合索引（用于 toggleFavorite 的查重）
