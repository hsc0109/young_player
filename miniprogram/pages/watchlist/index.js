// pages/watchlist/index.js
/**
 * 关注列表页
 * Watchlist Page
 */

const app = getApp();

Page({
  data: {
    favoriteList: [],
    weeklyStats: {
      goalsCount: 0,
      injuredCount: 0
    },
    isLoggedIn: false,
    loading: true
  },

  onShow: function () {
    this.loadFavoriteList();
  },

  /**
   * 加载关注列表
   */
  loadFavoriteList: function () {
    this.setData({ loading: true });

    wx.cloud.callFunction({
      name: 'getMyFavorites',
      data: {}
    }).then(res => {
      if (res.result.success) {
        const favoriteList = res.result.data;
        
        // 计算本周统计
        const weeklyStats = this.calculateWeeklyStats(favoriteList);
        
        this.setData({
          favoriteList,
          weeklyStats,
          isLoggedIn: true,
          loading: false
        });
      } else {
        this.setData({
          isLoggedIn: false,
          loading: false
        });
      }
    }).catch(err => {
      console.error('加载关注列表失败:', err);
      this.setData({
        isLoggedIn: false,
        loading: false
      });
    });
  },

  /**
   * 计算本周统计
   */
  calculateWeeklyStats: function (favoriteList) {
    let goalsCount = 0;
    let injuredCount = 0;

    favoriteList.forEach(player => {
      if (player.live_stats) {
        // 简化处理：假设 goals > 0 表示本周有进球
        if (player.live_stats.goals > 0) {
          goalsCount++;
        }
        if (player.live_stats.status === 'Injured') {
          injuredCount++;
        }
      }
    });

    return { goalsCount, injuredCount };
  },

  /**
   * 跳转到球员详情
   */
  navigateToDetail: function (e) {
    const playerId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/detail/index?id=${playerId}`
    });
  }
});
