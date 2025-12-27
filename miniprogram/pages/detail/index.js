// pages/detail/index.js
/**
 * 球员详情页
 * Player Detail Page
 */

const { formatMoney, formatContract, formatPosition } = require('../../utils/format.js');
const { generateAvatarUrl, generateClubLogoUrl } = require('../../utils/club-colors.js');

Page({
  data: {
    playerId: '',
    player: null,
    isFavorited: false,
    isRealTimeUnlocked: false, // 实时数据是否解锁
    loading: true,
    rewardedVideoAd: null,
    avatarUrl: '',
    clubLogoUrl: ''
  },

  onLoad: function (options) {
    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        traceUser: true
      });
    }

    if (options.id) {
      this.setData({
        playerId: options.id
      });
      this.loadPlayerDetail();
      this.initRewardedVideoAd();
    } else {
      wx.showToast({
        title: '参数错误',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  /**
   * 加载球员详情
   */
  loadPlayerDetail: function () {
    wx.showLoading({ title: '加载中...' });

    wx.cloud.callFunction({
      name: 'getPlayerDetail',
      data: {
        playerId: this.data.playerId
      }
    }).then(res => {
      console.log('getPlayerDetail 响应:', res);
      
      if (res.result.success) {
        const player = res.result.data;
        
        // 生成头像和队徽 URL
        const avatarUrl = generateAvatarUrl(
          player.base_info.name,
          player.base_info.club
        );
        const clubLogoUrl = generateClubLogoUrl(player.base_info.team_id);

        this.setData({
          player: player,
          isFavorited: player.isFavorited || false,
          avatarUrl: avatarUrl,
          clubLogoUrl: clubLogoUrl,
          loading: false
        });

        wx.hideLoading();

        // 绘制雷达图（免费内容）
        this.drawRadarChart();
      } else {
        wx.hideLoading();
        wx.showToast({
          title: res.result.error || '加载失败',
          icon: 'none'
        });
        this.setData({ loading: false });
      }
    }).catch(err => {
      console.error('加载球员详情失败:', err);
      wx.hideLoading();
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
      this.setData({ loading: false });
    });
  },

  /**
   * 绘制雷达图（Canvas 2D）
   */
  drawRadarChart: function () {
    const player = this.data.player;
    if (!player || !player.attributes_hex) return;

    const query = wx.createSelectorQuery();
    query.select('#radarCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res[0]) {
          console.error('Canvas 节点未找到');
          return;
        }

        const canvas = res[0].node;
        const ctx = canvas.getContext('2d');
        const dpr = wx.getSystemInfoSync().pixelRatio;
        const width = res[0].width;
        const height = res[0].height;

        // 设置 Canvas 尺寸
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        // 雷达图数据
        const data = [
          player.attributes_hex.pace,
          player.attributes_hex.shooting,
          player.attributes_hex.passing,
          player.attributes_hex.dribbling,
          player.attributes_hex.defending,
          player.attributes_hex.physical
        ];

        const labels = ['速度', '射门', '传球', '盘带', '防守', '体能'];
        
        // 绘制雷达图
        this.renderRadarChart(ctx, width, height, data, labels);
      });
  },

  /**
   * 渲染雷达图
   */
  renderRadarChart: function (ctx, width, height, data, labels) {
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 60;
    const sides = data.length;
    const angleStep = (Math.PI * 2) / sides;

    // 清空画布
    ctx.clearRect(0, 0, width, height);

    // 绘制背景网格（5层）
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;

    for (let level = 1; level <= 5; level++) {
      ctx.beginPath();
      const levelRadius = (radius / 5) * level;
      
      for (let i = 0; i <= sides; i++) {
        const angle = angleStep * i - Math.PI / 2;
        const x = centerX + Math.cos(angle) * levelRadius;
        const y = centerY + Math.sin(angle) * levelRadius;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.stroke();
    }

    // 绘制轴线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;

    for (let i = 0; i < sides; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    // 绘制数据区域
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const value = data[i] / 100; // 归一化到 0-1
      const x = centerX + Math.cos(angle) * radius * value;
      const y = centerY + Math.sin(angle) * radius * value;
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    
    // 填充区域
    ctx.fillStyle = 'rgba(0, 230, 118, 0.3)';
    ctx.fill();
    
    // 描边
    ctx.strokeStyle = '#00E676';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 绘制数据点
    ctx.fillStyle = '#00E676';
    for (let i = 0; i < sides; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const value = data[i] / 100;
      const x = centerX + Math.cos(angle) * radius * value;
      const y = centerY + Math.sin(angle) * radius * value;
      
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 绘制标签
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < sides; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const labelRadius = radius + 30;
      const x = centerX + Math.cos(angle) * labelRadius;
      const y = centerY + Math.sin(angle) * labelRadius;
      
      // 绘制标签文字
      ctx.fillText(labels[i], x, y);
      
      // 绘制数值
      ctx.fillStyle = '#00E676';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(data[i].toString(), x, y + 15);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '12px sans-serif';
    }
  },

  /**
   * 初始化激励视频广告
   */
  initRewardedVideoAd: function () {
    if (wx.createRewardedVideoAd) {
      const rewardedVideoAd = wx.createRewardedVideoAd({
        adUnitId: 'adunit-xxxxxxxxxxxxxxxx' // 替换为真实广告位ID
      });

      rewardedVideoAd.onLoad(() => {
        console.log('激励视频广告加载成功');
      });

      rewardedVideoAd.onError((err) => {
        console.error('激励视频广告加载失败', err);
      });

      rewardedVideoAd.onClose((res) => {
        if (res && res.isEnded) {
          // 用户完整观看了视频
          this.unlockRealTimeStats();
        } else {
          wx.showToast({
            title: '请观看完整视频',
            icon: 'none'
          });
        }
      });

      this.setData({ rewardedVideoAd });
    }
  },

  /**
   * 显示激励视频广告
   */
  showRewardedVideoAd: function () {
    if (this.data.rewardedVideoAd) {
      this.data.rewardedVideoAd.show().catch(() => {
        // 广告加载失败，重新加载
        this.data.rewardedVideoAd.load()
          .then(() => this.data.rewardedVideoAd.show())
          .catch(() => {
            // 容错：广告加载失败，直接解锁
            wx.showToast({
              title: '广告加载失败，已自动解锁',
              icon: 'none'
            });
            this.unlockRealTimeStats();
          });
      });
    } else {
      // 不支持广告，直接解锁
      this.unlockRealTimeStats();
    }
  },

  /**
   * 解锁实时数据
   */
  unlockRealTimeStats: function () {
    this.setData({
      isRealTimeUnlocked: true
    });
    wx.vibrateShort();
    wx.showToast({
      title: '解锁成功！',
      icon: 'success'
    });
  },

  /**
   * 切换收藏状态
   */
  toggleFavorite: function () {
    wx.cloud.callFunction({
      name: 'toggleFavorite',
      data: {
        playerId: this.data.playerId
      }
    }).then(res => {
      if (res.result.success) {
        this.setData({
          isFavorited: res.result.isFavorited
        });
        wx.vibrateShort();
        wx.showToast({
          title: res.result.isFavorited ? '已收藏' : '已取消收藏',
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: '操作失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      console.error('切换收藏状态失败:', err);
      wx.showToast({
        title: '操作失败',
        icon: 'none'
      });
    });
  },

  /**
   * 图片加载失败处理
   */
  onImageError: function (e) {
    const type = e.currentTarget.dataset.type;
    
    if (type === 'avatar') {
      // 头像加载失败
      const player = this.data.player;
      const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(player.base_info.name)}&size=400&background=424242&color=FFFFFF&bold=true&format=png`;
      this.setData({
        avatarUrl: fallbackUrl
      });
    } else if (type === 'club') {
      // 队徽加载失败
      this.setData({
        clubLogoUrl: '/images/default-club.svg'
      });
    }
  },

  /**
   * 分享
   */
  onShareAppMessage: function () {
    const player = this.data.player;
    return {
      title: `${player.base_info.name} - 潜力 ${player.game_stats.fm_potential}`,
      path: `/pages/detail/index?id=${this.data.playerId}`,
      imageUrl: this.data.avatarUrl
    };
  }
});
