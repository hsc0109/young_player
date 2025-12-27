const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();
const _ = db.command;

/**
 * Cloud function: getPlayerList
 * 获取球员列表，支持分页、搜索和排序
 * 
 * @param {Object} event - 函数参数
 * @param {number} event.page - 页码（从1开始）
 * @param {number} event.pageSize - 每页数量（默认20）
 * @param {string} event.searchKey - 搜索关键词（球员名称或俱乐部）
 * @param {string} event.sortBy - 排序方式: 'potential' | 'value' | 'age'
 * @param {string} event.position - 位置筛选（可选）
 * @param {number} event.minPotential - 最小潜力值（可选）
 * 
 * @returns {Object} 球员列表响应
 */
exports.main = async (event, context) => {
  try {
    // 提取并验证参数
    const page = Math.max(1, parseInt(event.page) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(event.pageSize) || 20));
    const searchKey = event.searchKey || '';
    const sortBy = event.sortBy || 'potential';
    const position = event.position || '';
    const minPotential = parseInt(event.minPotential) || 0;

    console.log('getPlayerList 调用参数:', { page, pageSize, searchKey, sortBy, position, minPotential });

    // 构建查询条件
    let whereCondition = {};
    
    // 搜索条件（球员名称或俱乐部）
    if (searchKey) {
      whereCondition = _.or([
        {
          'base_info.name': db.RegExp({
            regexp: searchKey,
            options: 'i'
          })
        },
        {
          'base_info.club': db.RegExp({
            regexp: searchKey,
            options: 'i'
          })
        }
      ]);
    }
    
    // 位置筛选
    if (position) {
      whereCondition['base_info.position'] = position;
    }
    
    // 潜力筛选
    if (minPotential > 0) {
      whereCondition['game_stats.fm_potential'] = _.gte(minPotential);
    }

    // 构建查询
    let query = db.collection('players');
    
    if (Object.keys(whereCondition).length > 0) {
      query = query.where(whereCondition);
    }

    // 确定排序字段
    let orderByField;
    let orderDirection = 'desc';
    
    switch (sortBy) {
      case 'potential':
        orderByField = 'game_stats.fm_potential';
        break;
      case 'value':
        orderByField = 'market_info.value_euro';
        break;
      case 'age':
        orderByField = 'base_info.age';
        orderDirection = 'asc'; // 年龄从小到大
        break;
      default:
        orderByField = 'game_stats.fm_potential';
    }

    // 获取总数（用于分页）
    const countResult = await query.count();
    const total = countResult.total;

    // 执行查询（只返回列表需要的字段，减少数据传输）
    const result = await query
      .orderBy(orderByField, orderDirection)
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .field({
        _id: true,
        'base_info.name': true,
        'base_info.club': true,
        'base_info.team_id': true,
        'base_info.nation': true,
        'base_info.position': true,
        'base_info.age': true,
        'base_info.foot': true,
        'game_stats.fm_potential': true,
        'game_stats.ca': true,
        'game_stats.pa': true,
        'game_stats.tags': true,
        'market_info.value_euro': true
      })
      .get();

    // 计算是否还有更多页
    const hasMore = page * pageSize < total;

    console.log(`查询成功: 返回 ${result.data.length} 名球员, 总数: ${total}`);

    return {
      success: true,
      data: result.data,
      total: total,
      page: page,
      pageSize: pageSize,
      hasMore: hasMore
    };

  } catch (error) {
    console.error('getPlayerList 错误:', error);
    
    return {
      success: false,
      error: error.message || '未知错误',
      data: [],
      total: 0,
      page: 1,
      pageSize: 20,
      hasMore: false
    };
  }
};
