// app.js
/**
 * 足坛新星雷达 - 小程序主入口
 * Wonderkids Radar - Mini Program Entry
 */

App({
  onLaunch: function () {
    // 初始化全局数据
    this.globalData = {
      // 云环境 ID
      // env 参数决定接下来小程序发起的云开发调用（wx.cloud.xxx）会默认请求到哪个云环境的资源
      // 此处请填入环境 ID, 环境 ID 可打开云控制台查看
      // 如不填则使用默认环境（第一个创建的环境）
      env: "cloud1-2goffxmb80b84ef8",
      
      // 用户信息
      userInfo: null,
      isLoggedIn: false,
      
      // 缓存配置
      cacheExpireTime: 5 * 60 * 1000, // 5分钟缓存过期时间
    };

    // 初始化云开发
    this.initCloud();
    
    // 检查更新
    this.checkUpdate();
  },

  /**
   * 初始化云开发环境
   */
  initCloud: function () {
    if (!wx.cloud) {
      console.error("请使用 2.2.3 或以上的基础库以使用云能力");
      wx.showModal({
        title: '提示',
        content: '当前微信版本过低，无法使用云开发能力，请升级到最新微信版本后重试。',
        showCancel: false
      });
      return;
    }

    try {
      wx.cloud.init({
        env: this.globalData.env,
        traceUser: true,
      });
      console.log('云开发初始化成功');
    } catch (error) {
      console.error('云开发初始化失败:', error);
      wx.showToast({
        title: '初始化失败',
        icon: 'none'
      });
    }
  },

  /**
   * 检查小程序更新
   */
  checkUpdate: function () {
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager();
      
      updateManager.onCheckForUpdate(function (res) {
        if (res.hasUpdate) {
          console.log('发现新版本');
        }
      });

      updateManager.onUpdateReady(function () {
        wx.showModal({
          title: '更新提示',
          content: '新版本已经准备好，是否重启应用？',
          success: function (res) {
            if (res.confirm) {
              updateManager.applyUpdate();
            }
          }
        });
      });

      updateManager.onUpdateFailed(function () {
        console.error('新版本下载失败');
      });
    }
  },

  /**
   * 获取用户登录状态
   */
  checkLoginStatus: function () {
    return this.globalData.isLoggedIn;
  },

  /**
   * 设置用户信息
   */
  setUserInfo: function (userInfo) {
    this.globalData.userInfo = userInfo;
    this.globalData.isLoggedIn = true;
  },

  /**
   * 清除用户信息
   */
  clearUserInfo: function () {
    this.globalData.userInfo = null;
    this.globalData.isLoggedIn = false;
  },

  globalData: {}
});
