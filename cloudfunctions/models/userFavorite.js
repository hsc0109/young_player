/**
 * User Favorite Relation Data Model
 * 用户关注关系数据模型
 */

/**
 * Creates a user favorite relation entity
 * @param {string} openid - User's WeChat OPENID (auto-injected by cloud)
 * @param {string} playerId - Player's _id
 * @returns {Object} User favorite relation entity
 */
function createUserFavoriteEntity(openid, playerId) {
  return {
    _openid: openid,
    player_id: playerId,
    created_at: new Date()
  };
}

/**
 * Validates user favorite entity structure
 * @param {Object} favorite - Favorite entity to validate
 * @returns {boolean} True if valid
 */
function validateUserFavoriteEntity(favorite) {
  return favorite &&
    favorite._openid &&
    favorite.player_id &&
    favorite.created_at;
}

/**
 * Database index configuration for user_favorites collection
 * 数据库索引配置
 * 
 * Required indexes:
 * 1. Compound index: _openid + player_id (unique) - for checking if favorite exists
 * 2. Single field index: _openid - for querying all favorites of a user
 */
const USER_FAVORITES_INDEXES = [
  {
    name: 'openid_player_unique',
    keys: [
      { field: '_openid', order: 1 },
      { field: 'player_id', order: 1 }
    ],
    unique: true
  },
  {
    name: 'openid_index',
    keys: [
      { field: '_openid', order: 1 }
    ],
    unique: false
  }
];

module.exports = {
  createUserFavoriteEntity,
  validateUserFavoriteEntity,
  USER_FAVORITES_INDEXES
};
