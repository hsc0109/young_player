const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();
const _ = db.command;

/**
 * Cloud function: getMyFavorites
 * 获取当前用户的收藏列表，包含球员详细信息
 * 
 * 功能:
 * - 关联 user_favorites 和 players 集合
 * - 按收藏时间倒序排列
 * - 返回完整的球员信息
 * 
 * @param {Object} event - 函数参数（无需参数）
 * 
 * @returns {Object} 收藏列表响应
 */
exports.main = async (event, context) => {
  try {
    // 获取用户 OPENID
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;

    // 验证用户已认证
    if (!openid) {
      console.error('用户未认证 - 无 OPENID');
      return {
        success: false,
        error: '用户未认证',
        data: []
      };
    }

    console.log('getMyFavorites 调用 - openid:', openid);

    // 步骤 1: 获取用户的收藏关系（按创建时间倒序）
    const favoritesResult = await db.collection('user_favorites')
      .where({
        _openid: openid
      })
      .orderBy('created_at', 'desc')
      .get();

    const favorites = favoritesResult.data;

    console.log('找到收藏数量:', favorites.length);

    // 如果没有收藏，返回空结果
    if (favorites.length === 0) {
      return {
        success: true,
        data: [],
        total: 0
      };
    }

    // 步骤 2: 提取球员ID用于批量查询
    const playerIds = favorites.map(f => f.player_id);

    // 步骤 3: 批量查询所有球员详情
    const playersResult = await db.collection('players')
      .where({
        _id: _.in(playerIds)
      })
      .get();

    const players = playersResult.data;

    console.log('找到球员数量:', players.length);

    // 步骤 4: 创建球员映射表用于快速查找
    const playerMap = {};
    players.forEach(player => {
      playerMap[player._id] = player;
    });

    // 步骤 5: 合并收藏信息和球员数据，保持排序顺序
    const favoriteList = favorites
      .map(favorite => {
        const player = playerMap[favorite.player_id];
        if (player) {
          // 返回球员数据，附带收藏时间
          return {
            ...player,
            favorited_at: favorite.created_at,
            isFavorited: true
          };
        }
        return null;
      })
      .filter(item => item !== null); // 移除球员已不存在的收藏

    console.log('返回收藏列表数量:', favoriteList.length);

    // 返回完整结果
    return {
      success: true,
      data: favoriteList,
      total: favoriteList.length
    };

  } catch (error) {
    console.error('getMyFavorites 错误:', error);
    
    return {
      success: false,
      error: error.message || '未知错误',
      data: [],
      total: 0
    };
  }
};
