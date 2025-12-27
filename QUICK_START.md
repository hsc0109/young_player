# ⚡ 快速启动指南

## 🚀 5分钟快速部署

### 步骤 1: 打开项目（1分钟）
```bash
1. 打开微信开发者工具
2. 导入项目 → 选择当前目录
3. 填写你的 AppID
```

### 步骤 2: 配置云开发（1分钟）
```bash
1. 点击顶部"云开发"按钮
2. 开通云开发（如未开通）
3. 复制环境 ID
4. 修改 miniprogram/app.js 中的环境 ID
```

### 步骤 3: 部署云函数（2分钟）
```bash
右键点击以下文件夹 → "上传并部署：云端安装依赖"：
1. cloudfunctions/initMockData
2. cloudfunctions/getPlayerList
3. cloudfunctions/getPlayerDetail
4. cloudfunctions/toggleFavorite
5. cloudfunctions/getMyFavorites
```

### 步骤 4: 初始化数据（1分钟）
```bash
1. 点击"云开发" → "云函数"
2. 选择 initMockData
3. 点击"云端测试" → "调用"
4. 等待完成（导入100名球员）
```

### 步骤 5: 预览测试
```bash
1. 点击"预览"按钮
2. 微信扫码
3. 在手机上测试
```

---

## 🎯 核心配置文件

### 1. 云开发环境 ID
**文件**: `miniprogram/app.js`
```javascript
wx.cloud.init({
  env: 'cloud1-xxxxx', // 👈 改这里
  traceUser: true
});
```

### 2. 广告位 ID（可选）
**文件**: `miniprogram/pages/detail/index.js`
```javascript
adUnitId: 'adunit-xxxxxxxxxxxxxxxx' // 👈 改这里（测试时可跳过）
```

---

## ✅ 快速检查清单

### 必须完成
- [ ] 导入项目
- [ ] 配置 AppID
- [ ] 配置云开发环境 ID
- [ ] 部署 5 个云函数
- [ ] 调用 initMockData 导入数据

### 可选配置
- [ ] 配置广告位 ID
- [ ] 创建数据库索引
- [ ] 优化性能设置

---

## 🧪 快速测试

### 测试首页
```
1. 打开小程序
2. 看到球员列表 ✅
3. 搜索"Yamal" ✅
4. 切换标签页 ✅
```

### 测试详情页
```
1. 点击任意球员
2. 看到档案信息 ✅
3. 看到雷达图 ✅
4. 点击"观看视频解锁" ✅
5. 看到实时数据 ✅
```

### 测试收藏
```
1. 点击收藏按钮 ✅
2. 进入"关注"页面 ✅
3. 看到已收藏的球员 ✅
```

---

## 🐛 常见问题

### Q1: 云函数调用失败？
**A**: 检查环境 ID 是否正确，确保云函数已部署。

### Q2: 列表为空？
**A**: 确认已调用 `initMockData` 云函数导入数据。

### Q3: 图片不显示？
**A**: 检查网络连接，确认 `team_id` 不为 null。

### Q4: Canvas 不显示？
**A**: 确保基础库版本 ≥ 2.9.0。

---

## 📞 需要帮助？

查看详细文档：
- 📖 [完整部署指南](./DEPLOYMENT_GUIDE.md)
- 📋 [项目完成报告](./PROJECT_COMPLETE.md)
- 🎯 [Task 完成报告](./TASK1_COMPLETION.md)

---

**🎉 5分钟快速部署完成！开始测试吧！**
