// index.js
/**
 * 首页 - 球员列表
 * Home Page - Player List
 */

const { formatPosition, getPotentialLabel } = require('../../utils/format.js');
const { generateAvatarUrl, generateClubLogoUrl } = require('../../utils/club-colors.js');

Page({
  data: {
    activeTab: 'potential',  // 'potential' | 'value' | 'age'
    playerList: [],
    loading: false,
    refreshing: false,
    page: 1,
    pageSize: 20,
    hasMore: true,
    searchKey: ''
  },

  onLoad: function () {
    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        traceUser: true
      });
    }
    
    this.loadPlayerList();
  },

  /**
   * 加载球员列表
   */
  loadPlayerList: function () {
    if (this.data.loading) return;

    this.setData({ loading: true });

    const { activeTab, page, pageSize, searchKey } = this.data;

    wx.cloud.callFunction({
      name: 'getPlayerList',
      data: {
        page,
        pageSize,
        sortBy: activeTab,
        searchKey: searchKey
      }
    }).then(res => {
      console.log('getPlayerList 响应:', res);
      
      if (res.result.success) {
        // 处理球员数据，添加格式化字段
        const processedData = res.result.data.map(player => {
          // 生成队徽 URL（使用 API-Football CDN）
          const clubLogoUrl = generateClubLogoUrl(player.base_info.team_id);
          
          // 生成头像 URL（使用俱乐部主题色）
          const avatarUrl = generateAvatarUrl(
            player.base_info.name, 
            player.base_info.club
          );
          
          return {
            ...player,
            clubLogoUrl,
            avatarUrl,
            positionText: formatPosition(player.base_info.position),
            potentialLabel: getPotentialLabel(player.game_stats.fm_potential)
          };
        });

        const newList = page === 1 ? processedData : [...this.data.playerList, ...processedData];
        
        this.setData({
          playerList: newList,
          loading: false,
          refreshing: false,
          hasMore: res.result.hasMore
        });
      } else {
        wx.showToast({
          title: res.result.error || '加载失败',
          icon: 'none'
        });
        this.setData({ loading: false, refreshing: false });
      }
    }).catch(err => {
      console.error('加载球员列表失败:', err);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
      this.setData({ loading: false, refreshing: false });
    });
  },

  /**
   * 切换标签
   */
  onTabChange: function (e) {
    const tab = e.currentTarget.dataset.tab;
    if (tab === this.data.activeTab) return;

    this.setData({
      activeTab: tab,
      playerList: [],
      page: 1,
      hasMore: true
    });

    this.loadPlayerList();
  },

  /**
   * 搜索输入
   */
  onSearchInput: function (e) {
    this.setData({
      searchKey: e.detail.value
    });
  },

  /**
   * 搜索确认
   */
  onSearchConfirm: function () {
    this.setData({
      playerList: [],
      page: 1,
      hasMore: true
    });
    this.loadPlayerList();
  },

  /**
   * 清空搜索
   */
  onSearchClear: function () {
    this.setData({
      searchKey: '',
      playerList: [],
      page: 1,
      hasMore: true
    });
    this.loadPlayerList();
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh: function () {
    this.setData({
      refreshing: true,
      page: 1,
      hasMore: true,
      playerList: []
    });

    this.loadPlayerList();
  },

  /**
   * 上拉加载更多
   */
  onReachBottom: function () {
    if (!this.data.hasMore || this.data.loading) return;

    this.setData({
      page: this.data.page + 1
    });

    this.loadPlayerList();
  },

  /**
   * 跳转到球员详情
   */
  navigateToDetail: function (e) {
    const playerId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/detail/index?id=${playerId}`
    });
  },

  /**
   * 图片加载失败处理
   */
  onImageError: function (e) {
    const index = e.currentTarget.dataset.index;
    const type = e.currentTarget.dataset.type;
    
    if (type === 'avatar') {
      // 头像加载失败，使用默认头像（灰色背景）
      const player = this.data.playerList[index];
      const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(player.base_info.name)}&size=200&background=424242&color=FFFFFF&bold=true&format=png`;
      this.setData({
        [`playerList[${index}].avatarUrl`]: fallbackUrl
      });
    } else if (type === 'club') {
      // 队徽加载失败，使用默认队徽（灰色盾牌）
      this.setData({
        [`playerList[${index}].clubLogoUrl`]: '/images/default-club.svg'
      });
    }
  }
});
