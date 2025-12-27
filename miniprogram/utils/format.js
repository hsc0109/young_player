/**
 * 格式化金额工具函数
 * 将大额数字转换为易读的格式 (K, M)
 * 
 * @example
 * formatMoney(61445100) => "€61.4M"
 * formatMoney(280867) => "€280.9K"
 * formatMoney(5000) => "€5.0K"
 */
function formatMoney(amount) {
  if (!amount || amount === 0) return '€0';
  
  const absAmount = Math.abs(amount);
  
  // 百万级别 (>= 1,000,000)
  if (absAmount >= 1000000) {
    const millions = (amount / 1000000).toFixed(1);
    return `€${millions}M`;
  }
  
  // 千级别 (>= 1,000)
  if (absAmount >= 1000) {
    const thousands = (amount / 1000).toFixed(1);
    return `€${thousands}K`;
  }
  
  // 小于1000直接显示
  return `€${amount}`;
}

/**
 * 格式化合同年份
 * @param {string} contractEnd - 合同结束年份 "2031"
 * @returns {string} - "至 2031"
 */
function formatContract(contractEnd) {
  if (!contractEnd) return '未知';
  return `至 ${contractEnd}`;
}

/**
 * 格式化位置标签
 * @param {string} position - 位置缩写 "RW", "ST", "CM"
 * @returns {string} - 中文位置名称
 */
function formatPosition(position) {
  const positionMap = {
    'GK': '门将',
    'CB': '中卫',
    'LB': '左后卫',
    'RB': '右后卫',
    'LWB': '左翼卫',
    'RWB': '右翼卫',
    'DM': '后腰',
    'CM': '中场',
    'AM': '前腰',
    'LM': '左中场',
    'RM': '右中场',
    'LW': '左边锋',
    'RW': '右边锋',
    'ST': '前锋',
    'CF': '中锋'
  };
  
  return positionMap[position] || position;
}

/**
 * 格式化潜力标签颜色
 * @param {number} potential - FM潜力值 (0-200)
 * @returns {string} - 颜色类名
 */
function getPotentialColor(potential) {
  if (potential >= 190) return 'legendary'; // 传奇
  if (potential >= 180) return 'elite';     // 精英
  if (potential >= 170) return 'high';      // 高潜
  if (potential >= 160) return 'medium';    // 中潜
  return 'low';                              // 低潜
}

/**
 * 格式化潜力标签文本
 * @param {number} potential - FM潜力值 (0-200)
 * @returns {string} - 标签文本
 */
function getPotentialLabel(potential) {
  if (potential >= 190) return '传奇妖人';
  if (potential >= 180) return '精英潜力';
  if (potential >= 170) return '高潜新星';
  if (potential >= 160) return '潜力股';
  return '普通';
}

/**
 * 格式化数字为带逗号的字符串
 * @param {number} num - 数字
 * @returns {string} - "1,234,567"
 */
function formatNumber(num) {
  if (!num) return '0';
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * 计算年龄标签颜色
 * @param {number} age - 年龄
 * @returns {string} - 颜色类名
 */
function getAgeColor(age) {
  if (age <= 18) return 'wonderkid';  // 超级妖人
  if (age <= 21) return 'young';      // 年轻
  if (age <= 24) return 'prime';      // 黄金年龄
  return 'mature';                     // 成熟
}

module.exports = {
  formatMoney,
  formatContract,
  formatPosition,
  getPotentialColor,
  getPotentialLabel,
  formatNumber,
  getAgeColor
};
