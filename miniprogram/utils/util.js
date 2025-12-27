/**
 * 工具函数库
 * Utility Functions
 */

/**
 * 格式化时间
 * @param {Date} date - 日期对象
 * @param {String} format - 格式化模板
 * @returns {String} 格式化后的时间字符串
 */
export const formatTime = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();

  return format
    .replace('YYYY', year)
    .replace('MM', padZero(month))
    .replace('DD', padZero(day))
    .replace('HH', padZero(hour))
    .replace('mm', padZero(minute))
    .replace('ss', padZero(second));
};

/**
 * 数字补零
 * @param {Number} n - 数字
 * @returns {String} 补零后的字符串
 */
const padZero = (n) => {
  return n < 10 ? '0' + n : n.toString();
};

/**
 * 防抖函数
 * @param {Function} fn - 需要防抖的函数
 * @param {Number} delay - 延迟时间（毫秒）
 * @returns {Function} 防抖后的函数
 */
export const debounce = (fn, delay = 300) => {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
};

/**
 * 节流函数
 * @param {Function} fn - 需要节流的函数
 * @param {Number} delay - 延迟时间（毫秒）
 * @returns {Function} 节流后的函数
 */
export const throttle = (fn, delay = 300) => {
  let lastTime = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastTime >= delay) {
      fn.apply(this, args);
      lastTime = now;
    }
  };
};

/**
 * 显示加载提示
 * @param {String} title - 提示文字
 */
export const showLoading = (title = '加载中...') => {
  wx.showLoading({
    title,
    mask: true
  });
};

/**
 * 隐藏加载提示
 */
export const hideLoading = () => {
  wx.hideLoading();
};

/**
 * 显示成功提示
 * @param {String} title - 提示文字
 * @param {Number} duration - 持续时间（毫秒）
 */
export const showSuccess = (title, duration = 2000) => {
  wx.showToast({
    title,
    icon: 'success',
    duration
  });
};

/**
 * 显示错误提示
 * @param {String} title - 提示文字
 * @param {Number} duration - 持续时间（毫秒）
 */
export const showError = (title, duration = 2000) => {
  wx.showToast({
    title,
    icon: 'none',
    duration
  });
};

/**
 * 显示确认对话框
 * @param {Object} options - 配置选项
 * @returns {Promise} Promise 对象
 */
export const showConfirm = (options = {}) => {
  return new Promise((resolve, reject) => {
    wx.showModal({
      title: options.title || '提示',
      content: options.content || '',
      showCancel: options.showCancel !== false,
      confirmText: options.confirmText || '确定',
      cancelText: options.cancelText || '取消',
      success: (res) => {
        if (res.confirm) {
          resolve(true);
        } else {
          resolve(false);
        }
      },
      fail: reject
    });
  });
};

/**
 * 调用云函数
 * @param {String} name - 云函数名称
 * @param {Object} data - 传递的数据
 * @returns {Promise} Promise 对象
 */
export const callCloudFunction = (name, data = {}) => {
  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name,
      data,
      success: (res) => {
        if (res.result && res.result.success) {
          resolve(res.result);
        } else {
          reject(res.result || { success: false, error: '云函数调用失败' });
        }
      },
      fail: (err) => {
        console.error(`云函数 ${name} 调用失败:`, err);
        reject(err);
      }
    });
  });
};

/**
 * 设置缓存
 * @param {String} key - 缓存键
 * @param {Any} data - 缓存数据
 * @param {Number} expireTime - 过期时间（毫秒），0 表示永不过期
 */
export const setCache = (key, data, expireTime = 0) => {
  const cacheData = {
    data,
    timestamp: Date.now(),
    expireTime
  };
  try {
    wx.setStorageSync(key, cacheData);
  } catch (error) {
    console.error('设置缓存失败:', error);
  }
};

/**
 * 获取缓存
 * @param {String} key - 缓存键
 * @returns {Any} 缓存数据，如果不存在或已过期则返回 null
 */
export const getCache = (key) => {
  try {
    const cacheData = wx.getStorageSync(key);
    if (!cacheData) return null;

    const { data, timestamp, expireTime } = cacheData;
    
    // 检查是否过期
    if (expireTime > 0 && Date.now() - timestamp > expireTime) {
      wx.removeStorageSync(key);
      return null;
    }

    return data;
  } catch (error) {
    console.error('获取缓存失败:', error);
    return null;
  }
};

/**
 * 清除缓存
 * @param {String} key - 缓存键，不传则清除所有缓存
 */
export const clearCache = (key) => {
  try {
    if (key) {
      wx.removeStorageSync(key);
    } else {
      wx.clearStorageSync();
    }
  } catch (error) {
    console.error('清除缓存失败:', error);
  }
};

/**
 * 页面跳转
 * @param {String} url - 页面路径
 * @param {Object} params - 查询参数
 */
export const navigateTo = (url, params = {}) => {
  const queryString = Object.keys(params)
    .map(key => `${key}=${encodeURIComponent(params[key])}`)
    .join('&');
  
  const fullUrl = queryString ? `${url}?${queryString}` : url;
  
  wx.navigateTo({
    url: fullUrl,
    fail: (err) => {
      console.error('页面跳转失败:', err);
    }
  });
};

/**
 * 页面重定向
 * @param {String} url - 页面路径
 * @param {Object} params - 查询参数
 */
export const redirectTo = (url, params = {}) => {
  const queryString = Object.keys(params)
    .map(key => `${key}=${encodeURIComponent(params[key])}`)
    .join('&');
  
  const fullUrl = queryString ? `${url}?${queryString}` : url;
  
  wx.redirectTo({
    url: fullUrl,
    fail: (err) => {
      console.error('页面重定向失败:', err);
    }
  });
};

/**
 * 返回上一页
 * @param {Number} delta - 返回的页面数
 */
export const navigateBack = (delta = 1) => {
  wx.navigateTo({
    delta
  });
};

/**
 * 震动反馈
 * @param {String} type - 震动类型 'short' | 'medium' | 'long'
 */
export const vibrate = (type = 'short') => {
  if (type === 'short') {
    wx.vibrateShort({
      type: 'light'
    });
  } else if (type === 'medium') {
    wx.vibrateShort({
      type: 'medium'
    });
  } else if (type === 'long') {
    wx.vibrateLong();
  }
};

export default {
  formatTime,
  debounce,
  throttle,
  showLoading,
  hideLoading,
  showSuccess,
  showError,
  showConfirm,
  callCloudFunction,
  setCache,
  getCache,
  clearCache,
  navigateTo,
  redirectTo,
  navigateBack,
  vibrate
};
