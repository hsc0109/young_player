const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

/**
 * Cloud function: getPlayerDetail
 * 获取单个球员的完整详细信息
 * 
 * @param {Object} event - 函数参数
 * @param {string} event.playerId - 球员ID
 * @param {string} event.openid - 用户openid（用于检查收藏状态）
 * 
 * @returns {Object} 完整的球员信息响应
 */
exports.main = async (event, context) => {
  try {
    // 提取并验证参数
    const playerId = event.playerId;
    const wxContext = cloud.getWXContext();
    const openid = event.openid || wxContext.OPENID;

    // 验证 playerId 参数
    if (!playerId || typeof playerId !== 'string') {
      console.error('无效的 playerId 参数:', playerId);
      return {
        success: false,
        error: '无效的球员ID参数',
        data: null
      };
    }

    console.log('getPlayerDetail 调用, playerId:', playerId, 'openid:', openid);

    // 查询球员详情
    const playerResult = await db.collection('players')
      .doc(playerId)
      .get();

    // 检查球员是否存在
    if (!playerResult.data) {
      console.log('未找到球员, ID:', playerId);
      return {
        success: false,
        error: '球员不存在',
        data: null
      };
    }

    const playerData = playerResult.data;

    // 检查用户是否收藏了该球员
    let isFavorited = false;
    if (openid) {
      try {
        const favoriteResult = await db.collection('user_favorites')
          .where({
            _openid: openid,
            player_id: playerId
          })
          .count();
        
        isFavorited = favoriteResult.total > 0;
      } catch (error) {
        console.log('检查收藏状态失败:', error);
        // 不影响主流程，继续返回球员数据
      }
    }

    console.log('球员详情获取成功:', playerData.base_info?.name, '收藏状态:', isFavorited);

    // 返回完整的球员信息
    // 包含所有字段: base_info, market_info, game_stats, attributes_hex, attributes_detail, real_time_stats
    return {
      success: true,
      data: {
        ...playerData,
        isFavorited: isFavorited
      }
    };

  } catch (error) {
    console.error('getPlayerDetail 错误:', error);
    
    // 处理特定错误
    if (error.errCode === -1) {
      return {
        success: false,
        error: '球员不存在',
        data: null
      };
    }
    
    return {
      success: false,
      error: error.message || '未知错误',
      data: null
    };
  }
};
