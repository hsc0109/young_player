/**
 * 云开发配置
 * Cloud Development Configuration
 */

// 云环境 ID 配置
// 请在微信云控制台获取环境 ID 并填写在此处
export const CLOUD_ENV_ID = '';

// 云函数名称常量
export const CLOUD_FUNCTIONS = {
  GET_PLAYER_LIST: 'getPlayerList',
  GET_PLAYER_DETAIL: 'getPlayerDetail',
  TOGGLE_FAVORITE: 'toggleFavorite',
  GET_MY_FAVORITES: 'getMyFavorites',
  INIT_MOCK_DATA: 'initMockData'
};

// 数据库集合名称常量
export const DB_COLLECTIONS = {
  PLAYERS: 'players',
  USER_FAVORITES: 'user_favorites'
};

// 云存储路径常量
export const CLOUD_STORAGE = {
  PLAYER_AVATARS: 'player-avatars/',
  CLUB_LOGOS: 'club-logos/',
  COUNTRY_FLAGS: 'country-flags/'
};

export default {
  CLOUD_ENV_ID,
  CLOUD_FUNCTIONS,
  DB_COLLECTIONS,
  CLOUD_STORAGE
};
