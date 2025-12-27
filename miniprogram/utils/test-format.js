/**
 * 测试格式化工具函数
 * 用于验证 format.js 的功能
 */

const { 
  formatMoney, 
  formatContract, 
  formatPosition,
  getPotentialColor,
  getPotentialLabel,
  formatNumber,
  getAgeColor
} = require('./format.js');

// 测试数据
const testCases = {
  money: [
    { input: 61445100, expected: '€61.4M' },
    { input: 280867, expected: '€280.9K' },
    { input: 5000, expected: '€5.0K' },
    { input: 0, expected: '€0' }
  ],
  contract: [
    { input: '2031', expected: '至 2031' },
    { input: '', expected: '未知' }
  ],
  position: [
    { input: 'RW', expected: '右边锋' },
    { input: 'ST', expected: '前锋' },
    { input: 'CM', expected: '中场' }
  ],
  potential: [
    { input: 200, colorExpected: 'legendary', labelExpected: '传奇妖人' },
    { input: 185, colorExpected: 'elite', labelExpected: '精英潜力' },
    { input: 175, colorExpected: 'high', labelExpected: '高潜新星' }
  ],
  age: [
    { input: 17, expected: 'wonderkid' },
    { input: 20, expected: 'young' },
    { input: 23, expected: 'prime' }
  ]
};

// 运行测试
console.log('========== 格式化工具测试 ==========\n');

console.log('1. 金额格式化测试:');
testCases.money.forEach(test => {
  const result = formatMoney(test.input);
  const status = result === test.expected ? '✅' : '❌';
  console.log(`${status} formatMoney(${test.input}) = ${result} (期望: ${test.expected})`);
});

console.log('\n2. 合同格式化测试:');
testCases.contract.forEach(test => {
  const result = formatContract(test.input);
  const status = result === test.expected ? '✅' : '❌';
  console.log(`${status} formatContract("${test.input}") = ${result} (期望: ${test.expected})`);
});

console.log('\n3. 位置格式化测试:');
testCases.position.forEach(test => {
  const result = formatPosition(test.input);
  const status = result === test.expected ? '✅' : '❌';
  console.log(`${status} formatPosition("${test.input}") = ${result} (期望: ${test.expected})`);
});

console.log('\n4. 潜力标签测试:');
testCases.potential.forEach(test => {
  const color = getPotentialColor(test.input);
  const label = getPotentialLabel(test.input);
  const colorStatus = color === test.colorExpected ? '✅' : '❌';
  const labelStatus = label === test.labelExpected ? '✅' : '❌';
  console.log(`${colorStatus} getPotentialColor(${test.input}) = ${color} (期望: ${test.colorExpected})`);
  console.log(`${labelStatus} getPotentialLabel(${test.input}) = ${label} (期望: ${test.labelExpected})`);
});

console.log('\n5. 年龄标签测试:');
testCases.age.forEach(test => {
  const result = getAgeColor(test.input);
  const status = result === test.expected ? '✅' : '❌';
  console.log(`${status} getAgeColor(${test.input}) = ${result} (期望: ${test.expected})`);
});

console.log('\n========== 测试完成 ==========');
