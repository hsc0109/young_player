# toggleFavorite Cloud Function

## 功能描述

切换球员关注状态的云函数，实现添加和删除关注关系的幂等性逻辑。

## 功能特性

- **用户身份验证**: 使用微信 OPENID 自动识别用户身份
- **幂等性逻辑**: 
  - 如果关注关系已存在，则删除（取消关注）
  - 如果关注关系不存在，则创建（添加关注）
- **状态返回**: 返回操作后的关注状态

## 输入参数

```javascript
{
  playerId: String  // 必需 - 球员ID
}
```

## 返回值

```javascript
{
  success: Boolean,      // 操作是否成功
  isFavorited: Boolean,  // 操作后的关注状态
  error?: String         // 错误信息（仅在失败时返回）
}
```

## 使用示例

### 小程序端调用

```javascript
// 切换关注状态
wx.cloud.callFunction({
  name: 'toggleFavorite',
  data: {
    playerId: 'player_uuid_123'
  }
}).then(res => {
  if (res.result.success) {
    const isFavorited = res.result.isFavorited;
    console.log('关注状态:', isFavorited ? '已关注' : '未关注');
    
    // 更新UI
    this.setData({
      isFavorited: isFavorited
    });
    
    // 显示提示
    wx.showToast({
      title: isFavorited ? '关注成功' : '取消关注',
      icon: 'success'
    });
  } else {
    console.error('操作失败:', res.result.error);
    wx.showToast({
      title: '操作失败',
      icon: 'none'
    });
  }
}).catch(err => {
  console.error('云函数调用失败:', err);
});
```

## 数据库操作

### 查询条件
```javascript
{
  _openid: openid,      // 用户唯一标识（自动注入）
  player_id: playerId   // 球员ID
}
```

### 添加记录
```javascript
{
  _openid: openid,
  player_id: playerId,
  created_at: serverDate()
}
```

## 错误处理

| 错误场景 | 返回值 |
|---------|--------|
| playerId 参数无效 | `{ success: false, error: 'Invalid playerId parameter...', isFavorited: false }` |
| 用户未认证 | `{ success: false, error: 'User not authenticated', isFavorited: false }` |
| 数据库操作失败 | `{ success: false, error: '错误信息', isFavorited: false }` |

## 需求映射

- **需求 4.1**: 用户点击关注按钮触发云函数切换关注状态
- **需求 4.2**: 关注关系不存在时创建新记录
- **需求 4.3**: 关注关系已存在时删除记录
- **需求 4.4**: 返回操作后的关注状态供UI同步

## 数据库索引要求

为了优化查询性能，需要在 `user_favorites` 集合上创建以下索引：

1. **复合唯一索引**: `_openid` + `player_id`
   - 确保同一用户不会重复关注同一球员
   - 加速查询操作

参考 `cloudfunctions/INDEX_SETUP_GUIDE.md` 进行索引配置。

## 部署说明

1. 在微信开发者工具中右键 `toggleFavorite` 文件夹
2. 选择"上传并部署：云端安装依赖"
3. 等待部署完成
4. 在云控制台验证函数是否正常运行

## 测试建议

### 手动测试步骤

1. **测试添加关注**:
   - 选择一个未关注的球员
   - 调用函数，验证返回 `isFavorited: true`
   - 在数据库中确认记录已创建

2. **测试取消关注**:
   - 对已关注的球员调用函数
   - 验证返回 `isFavorited: false`
   - 在数据库中确认记录已删除

3. **测试幂等性**:
   - 连续两次调用函数
   - 验证状态正确切换（true -> false 或 false -> true）

### 属性测试

参考设计文档中的属性 11 和 12：
- **属性 11**: 关注关系创建幂等性
- **属性 12**: 关注关系删除幂等性
