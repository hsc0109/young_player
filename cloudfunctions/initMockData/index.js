const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

// 导入真实球员数据
const REAL_PLAYERS = require('./players_data.json');

/**
 * 生成模拟的实时数据（需看广告解锁）
 * @param {Object} player - 球员基础数据
 * @returns {Object} 实时统计数据
 */
function generateRealTimeStats(player) {
  const age = player.base_info.age;
  const potential = player.game_stats.fm_potential;
  
  // 根据潜力和年龄生成合理的评分
  let baseRating = 6.5;
  if (potential >= 190) baseRating = 7.8;
  else if (potential >= 180) baseRating = 7.3;
  else if (potential >= 170) baseRating = 6.9;
  
  // 年轻球员评分略低
  if (age < 20) baseRating -= 0.3;
  
  const formRating = +(baseRating + (Math.random() * 0.8 - 0.4)).toFixed(1);
  
  // 根据位置生成进球助攻
  const isAttacker = ['ST', 'CF', 'LW', 'RW', 'AM'].includes(player.base_info.position);
  const isMidfielder = ['CM', 'DM', 'LM', 'RM'].includes(player.base_info.position);
  
  let goals = 0, assists = 0;
  if (isAttacker) {
    goals = Math.floor(Math.random() * 12) + 2;
    assists = Math.floor(Math.random() * 10) + 1;
  } else if (isMidfielder) {
    goals = Math.floor(Math.random() * 5);
    assists = Math.floor(Math.random() * 8);
  } else {
    goals = Math.floor(Math.random() * 2);
    assists = Math.floor(Math.random() * 3);
  }
  
  return {
    form_rating: formRating,
    goals: goals,
    assists: assists,
    last_match_date: '2024-12-08',
    status: Math.random() > 0.3 ? 'Starter' : 'Substitute'
  };
}

/**
 * 为球员添加实时数据
 * @param {Object} player - 原始球员数据
 * @returns {Object} 完整的球员实体
 */
function enrichPlayerData(player) {
  // 生成实时数据
  const realTimeStats = generateRealTimeStats(player);
  
  // 返回完整的球员实体（保持原有结构，添加 real_time_stats）
  return {
    ...player,
    real_time_stats: realTimeStats,
    created_at: new Date(),
    updated_at: new Date()
  };
}

/**
 * Cloud function entry point
 * 初始化数据库，导入100名真实球员数据
 * @param {Object} event - 事件参数
 * @param {boolean} event.forceReset - 是否强制重置数据库（清空后重新导入）
 */
exports.main = async (event, context) => {
  try {
    const playersCollection = db.collection('players');
    const forceReset = event && event.forceReset === true;
    
    // 检查数据是否已存在
    let existingCount = 0;
    try {
      const countResult = await playersCollection.count();
      existingCount = countResult.total;
    } catch (error) {
      console.log('Collection does not exist yet, will create it');
      existingCount = 0;
    }
    
    // 如果需要强制重置，先清空数据
    if (forceReset && existingCount > 0) {
      console.log(`强制重置：正在删除现有的 ${existingCount} 名球员...`);
      
      // 批量删除所有数据
      const MAX_LIMIT = 1000;
      let deletedCount = 0;
      
      while (true) {
        const res = await playersCollection.limit(MAX_LIMIT).get();
        if (res.data.length === 0) break;
        
        const deletePromises = res.data.map(record => 
          playersCollection.doc(record._id).remove()
        );
        await Promise.all(deletePromises);
        deletedCount += res.data.length;
        
        console.log(`已删除 ${deletedCount} 条记录...`);
      }
      
      console.log(`成功删除 ${deletedCount} 名球员`);
      existingCount = 0;
    }
    
    if (existingCount > 0 && !forceReset) {
      return {
        success: true,
        message: `数据库已初始化，现有 ${existingCount} 名球员。如需重新导入，请传入 forceReset: true`,
        insertedCount: 0,
        existingCount: existingCount
      };
    }
    
    // 为每个球员添加实时数据
    const enrichedPlayers = REAL_PLAYERS.map(player => enrichPlayerData(player));
    
    // 批量插入球员数据
    const batchSize = 20; // 每批插入20条
    const batches = [];
    
    for (let i = 0; i < enrichedPlayers.length; i += batchSize) {
      const batch = enrichedPlayers.slice(i, i + batchSize);
      batches.push(batch);
    }
    
    let totalInserted = 0;
    for (const batch of batches) {
      const insertPromises = batch.map(player => 
        playersCollection.add({ data: player })
      );
      const results = await Promise.all(insertPromises);
      totalInserted += results.length;
    }
    
    console.log(`成功插入 ${totalInserted} 名球员数据`);
    
    return {
      success: true,
      message: '数据库初始化成功！',
      insertedCount: totalInserted,
      samplePlayers: enrichedPlayers.slice(0, 5).map(p => ({
        name: p.base_info.name,
        club: p.base_info.club,
        potential: p.game_stats.fm_potential
      }))
    };
    
  } catch (error) {
    console.error('初始化数据库失败:', error);
    return {
      success: false,
      error: error.message,
      stack: error.stack
    };
  }
};
