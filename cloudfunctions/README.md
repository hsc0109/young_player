# 云函数说明 (Cloud Functions)

本项目使用微信云开发的云函数功能。以下是需要创建的云函数列表：

## 云函数列表

### 1. getPlayerList
获取球员列表，支持分页、排序和筛选

**输入参数:**
```javascript
{
  page: Number,        // 页码，从 1 开始
  pageSize: Number,    // 每页数量，默认 20
  sort: String,        // 'potential' | 'form' | 'injured'
  filter: String       // 可选，'injured' 仅返回伤病球员
}
```

### 2. getPlayerDetail
获取单个球员的完整信息

**输入参数:**
```javascript
{
  playerId: String
}
```

### 3. toggleFavorite
切换球员关注状态（已实现）

**输入参数:**
```javascript
{
  playerId: String
}
```

**返回值:**
```javascript
{
  success: Boolean,
  isFavorited: Boolean  // 操作后的关注状态
}
```

### 4. getMyFavorites
获取当前用户的关注列表

**输入参数:** 无

### 5. initMockData
初始化球员数据库（仅用于开发环境）

**输入参数:** 无

## 创建云函数步骤

1. 在微信开发者工具中，右键点击 `cloudfunctions` 目录
2. 选择"新建 Node.js 云函数"
3. 输入云函数名称
4. 编写云函数代码
5. 右键点击云函数目录，选择"上传并部署：云端安装依赖"

## 数据库集合

### players 集合
存储球员数据

### user_favorites 集合
存储用户关注关系

**索引:**
- `_openid` + `player_id` 复合索引（唯一）
- `_openid` 单字段索引

## 注意事项

1. 云函数需要在微信开发者工具中创建和部署
2. 确保在云控制台中创建了相应的数据库集合
3. 配置好数据库索引以提升查询性能
4. 云函数的环境 ID 需要在 `app.js` 中配置
