const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

/**
 * Cloud function: toggleFavorite
 * 切换球员收藏状态（添加或删除收藏）
 * 
 * 实现幂等的切换逻辑:
 * - 如果已收藏: 取消收藏
 * - 如果未收藏: 添加收藏
 * 
 * @param {Object} event - 函数参数
 * @param {string} event.playerId - 球员ID
 * 
 * @returns {Object} 操作结果和新的收藏状态
 */
exports.main = async (event, context) => {
  try {
    // 获取用户 OPENID
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;

    // 提取并验证参数
    const playerId = event.playerId;

    // 验证 playerId 参数
    if (!playerId || typeof playerId !== 'string') {
      console.error('无效的 playerId 参数:', playerId);
      return {
        success: false,
        error: '无效的球员ID参数',
        isFavorited: false
      };
    }

    // 验证用户已认证
    if (!openid) {
      console.error('用户未认证 - 无 OPENID');
      return {
        success: false,
        error: '用户未认证',
        isFavorited: false
      };
    }

    console.log('toggleFavorite 调用 - openid:', openid, 'playerId:', playerId);

    // 查询现有收藏记录
    const existingRecord = await db.collection('user_favorites')
      .where({
        _openid: openid,
        player_id: playerId
      })
      .get();

    // 实现幂等的切换逻辑
    if (existingRecord.data.length > 0) {
      // 收藏记录存在 - 删除（取消收藏）
      const recordId = existingRecord.data[0]._id;
      
      await db.collection('user_favorites')
        .doc(recordId)
        .remove();

      console.log('收藏已移除 - recordId:', recordId);

      return {
        success: true,
        isFavorited: false,
        message: '已取消收藏'
      };
    } else {
      // 收藏记录不存在 - 创建（添加收藏）
      const addResult = await db.collection('user_favorites').add({
        data: {
          _openid: openid,
          player_id: playerId,
          created_at: db.serverDate()
        }
      });

      console.log('收藏已添加 - recordId:', addResult._id);

      return {
        success: true,
        isFavorited: true,
        message: '已添加收藏'
      };
    }

  } catch (error) {
    console.error('toggleFavorite 错误:', error);
    
    return {
      success: false,
      error: error.message || '未知错误',
      isFavorited: false
    };
  }
};
