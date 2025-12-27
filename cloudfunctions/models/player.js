/**
 * Player Entity Data Model
 * 球员实体数据模型
 */

/**
 * Creates a player entity with all required fields
 * @param {Object} data - Player data
 * @returns {Object} Complete player entity
 */
function createPlayerEntity(data) {
  return {
    // 基础静态信息
    base_info: {
      name: data.name || '',
      club: data.club || '',
      position: data.position || '',
      age: data.age || 0,
      avatar: data.avatar || '',
      nationality: data.nationality || '',
      club_logo: data.club_logo || ''
    },
    
    // 游戏元数据
    game_meta: {
      fm_pa: data.fm_pa || 0,           // Football Manager 潜力值 (0-200)
      fifa_pot: data.fifa_pot || 0,     // FIFA 潜力值 (0-99)
      label: data.label || ''            // 天赋标签
    },
    
    // 动态实时统计
    live_stats: {
      form_score: data.form_score || 0,  // 近期平均评分
      goals: data.goals || 0,
      assists: data.assists || 0,
      minutes: data.minutes || 0,
      yellow_cards: data.yellow_cards || 0,
      key_passes: data.key_passes || 0,
      status: data.status || 'Substitute'  // 'Starter' | 'Substitute' | 'Injured'
    },
    
    // 近5场评分趋势
    trend_chart: data.trend_chart || [],
    
    // 球探报告（付费内容）
    scout_report: {
      pros: data.pros || [],
      cons: data.cons || [],
      prediction: data.prediction || '',
      radar_data: data.radar_data || [],
      radar_labels: data.radar_labels || ["Pace", "Shooting", "Passing", "Defending", "Physical", "Dribbling"],
      value_trend: data.value_trend || []
    },
    
    // 元数据
    created_at: new Date(),
    updated_at: new Date()
  };
}

/**
 * Validates player entity structure
 * @param {Object} player - Player entity to validate
 * @returns {boolean} True if valid
 */
function validatePlayerEntity(player) {
  return player &&
    player.base_info &&
    player.game_meta &&
    player.live_stats &&
    player.trend_chart &&
    player.scout_report;
}

module.exports = {
  createPlayerEntity,
  validatePlayerEntity
};
