/**
 * 测试俱乐部颜色映射
 * Test Club Colors Mapping
 */

const { getClubColor, generateAvatarUrl, generateClubLogoUrl } = require('./club-colors.js');

// 测试数据
const testClubs = [
  { name: 'Barcelona', expectedColor: '004D98' },
  { name: 'Real Madrid', expectedColor: 'FEBE10' },
  { name: 'Arsenal', expectedColor: '9C1B2E' },
  { name: 'Liverpool', expectedColor: 'C8102E' },
  { name: 'Bayern Munich', expectedColor: 'DC052D' },
  { name: 'Paris SG', expectedColor: '004170' },
  { name: 'Juventus', expectedColor: '000000' },
  { name: 'Man City', expectedColor: '6CABDD' },
  { name: 'Chelsea', expectedColor: '034694' },
  { name: 'AC Milan', expectedColor: 'FB090B' },
  { name: 'Unknown Club', expectedColor: '1E1E1E' } // 默认颜色
];

console.log('========== 俱乐部颜色测试 ==========\n');

testClubs.forEach(club => {
  const color = getClubColor(club.name);
  const status = color === club.expectedColor ? '✅' : '❌';
  console.log(`${status} ${club.name}: #${color} (期望: #${club.expectedColor})`);
});

console.log('\n========== 头像 URL 生成测试 ==========\n');

const testPlayers = [
  { name: 'Lamine Yamal', club: 'Barcelona' },
  { name: 'Jude Bellingham', club: 'Real Madrid' },
  { name: 'Bukayo Saka', club: 'Arsenal' }
];

testPlayers.forEach(player => {
  const url = generateAvatarUrl(player.name, player.club);
  const color = getClubColor(player.club);
  console.log(`${player.name} (${player.club}):`);
  console.log(`  颜色: #${color}`);
  console.log(`  URL: ${url}`);
  console.log('');
});

console.log('========== 队徽 URL 生成测试 ==========\n');

const testTeamIds = [
  { id: 529, club: 'Barcelona' },
  { id: 541, club: 'Real Madrid' },
  { id: 42, club: 'Arsenal' },
  { id: null, club: 'Unknown' }
];

testTeamIds.forEach(team => {
  const url = generateClubLogoUrl(team.id);
  console.log(`${team.club} (team_id: ${team.id}):`);
  console.log(`  URL: ${url}`);
  console.log('');
});

console.log('========== 测试完成 ==========');
