# getPlayerList Cloud Function

## 功能描述 (Function Description)

获取球员列表，支持分页、排序和筛选功能。

Get player list with pagination, sorting, and filtering capabilities.

## 输入参数 (Input Parameters)

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| page | Number | No | 1 | 页码，从 1 开始 (Page number, starting from 1) |
| pageSize | Number | No | 20 | 每页数量，最大 20 (Items per page, max 20) |
| sort | String | No | 'potential' | 排序方式: 'potential' \| 'form' \| 'injured' |
| filter | String | No | null | 筛选条件: 'injured' (仅返回伤病球员) |

## 输出格式 (Output Format)

```javascript
{
  success: Boolean,        // 操作是否成功
  data: Array,            // 球员数据数组
  total: Number,          // 总记录数
  page: Number,           // 当前页码
  pageSize: Number,       // 每页数量
  hasMore: Boolean,       // 是否有更多数据
  error: String           // 错误信息（仅在失败时）
}
```

## 数据字段 (Data Fields)

返回的球员数据仅包含以下字段（优化网络传输）：

- `_id`: 球员唯一标识
- `base_info`: 基础信息（姓名、俱乐部、位置等）
- `game_meta`: 游戏元数据（潜力值、标签等）
- `live_stats`: 实时统计（评分、进球、助攻等）

**不包含**: `scout_report`, `trend_chart` 等详细数据

## 使用示例 (Usage Examples)

### 获取潜力榜第一页
```javascript
wx.cloud.callFunction({
  name: 'getPlayerList',
  data: {
    page: 1,
    sort: 'potential'
  }
})
```

### 获取涨球榜
```javascript
wx.cloud.callFunction({
  name: 'getPlayerList',
  data: {
    page: 1,
    sort: 'form'
  }
})
```

### 获取伤病名单
```javascript
wx.cloud.callFunction({
  name: 'getPlayerList',
  data: {
    page: 1,
    filter: 'injured'
  }
})
```

## 错误处理 (Error Handling)

- 参数验证：自动修正无效的 page 和 pageSize 值
- 数据库错误：捕获并返回友好的错误信息
- 日志记录：所有操作都会记录到云函数日志

## 性能优化 (Performance Optimization)

1. **字段过滤**: 仅返回必需字段，减少网络传输
2. **分页限制**: 最大每页 20 条记录
3. **索引优化**: 建议在 `game_meta.fm_pa` 和 `live_stats.form_score` 上创建索引

## 相关需求 (Related Requirements)

- 需求 6.1: 数据刷新机制
- 需求 6.2: 查询参数构建
- 需求 6.3: 分页限制
- 需求 6.4: 字段过滤
