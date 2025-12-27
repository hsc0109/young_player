/**
 * 俱乐部主题色映射表
 * Club Theme Colors Mapping
 * 
 * 基于各大俱乐部的官方主色调
 */

const CLUB_COLORS = {
  // 英超 Premier League
  'Arsenal': '9C1B2E',
  'Chelsea': '034694',
  'Liverpool': 'C8102E',
  'Man City': '6CABDD',
  'Manchester City': '6CABDD',
  'Man Utd': 'DA291C',
  'Manchester United': 'DA291C',
  'Tottenham': '132257',
  'Newcastle': '241F20',
  'Aston Villa': '95BFE5',
  'Brighton': '0057B8',
  'West Ham': '7A263A',
  'Everton': '003399',
  'Leicester': '003090',
  'Crystal Palace': '1B458F',
  'Wolves': 'FDB913',
  'Fulham': '000000',
  'Brentford': 'D20000',
  'Nottm Forest': 'DD0000',
  
  // 西甲 La Liga
  'Barcelona': '004D98',
  'Real Madrid': 'FEBE10',
  'Atlético Madrid': 'CB3524',
  'Atletico Madrid': 'CB3524',
  'Sevilla': 'F43333',
  'Valencia': 'EE3524',
  'Villarreal': 'FFE667',
  'Real Sociedad': '0050A0',
  'Athletic Club': 'EE2523',
  'Real Betis': '00954C',
  'Celta Vigo': '8CBBE8',
  'Espanyol': '0075C9',
  
  // 意甲 Serie A
  'Juventus': '000000',
  'Inter': '0068A8',
  'Inter Milan': '0068A8',
  'AC Milan': 'FB090B',
  'Milan': 'FB090B',
  'Napoli': '0067B8',
  'Roma': 'C19A6B',
  'AS Roma': 'C19A6B',
  'Lazio': '87CEEB',
  'Atalanta': '1A1A1A',
  'Fiorentina': '5D2E8C',
  'Torino': '8B1A1A',
  'Bologna': '0033A0',
  
  // 德甲 Bundesliga
  'Bayern Munich': 'DC052D',
  'FC Bayern': 'DC052D',
  'Borussia Dortmund': 'FDE100',
  'Dortmund': 'FDE100',
  'RB Leipzig': 'DD0741',
  'Bayer Leverkusen': 'E32221',
  'Leverkusen': 'E32221',
  'Eintracht Frankfurt': 'E1000F',
  'Wolfsburg': '65B32E',
  'Borussia M\'gladbach': '000000',
  'Stuttgart': 'E32219',
  'Hoffenheim': '1961B5',
  'Union Berlin': 'EB1923',
  
  // 法甲 Ligue 1
  'Paris SG': '004170',
  'Paris Saint-Germain': '004170',
  'PSG': '004170',
  'Marseille': '2FAEE0',
  'Lyon': 'DA020E',
  'Monaco': 'E2001A',
  'LOSC': 'E30613',
  'Lille': 'E30613',
  'Nice': 'ED1C24',
  'Rennes': 'E30613',
  'Lens': 'FFC600',
  'Nantes': 'FDD100',
  
  // 葡超 Primeira Liga
  'FC Porto': '003DA5',
  'Porto': '003DA5',
  'Benfica': 'E30613',
  'Sporting CP': '00593D',
  'Sporting': '00593D',
  'Braga': 'C8102E',
  
  // 荷甲 Eredivisie
  'Ajax': 'D2122E',
  'PSV': 'ED1C24',
  'Feyenoord': 'E30613',
  'AZ Alkmaar': 'C8102E',
  
  // 其他欧洲俱乐部
  'Celtic': '009B48',
  'Rangers': '0050A0',
  'Galatasaray': 'FDB913',
  'Fenerbahçe': 'FFED00',
  'Besiktas': '000000',
  'Shakhtar Donetsk': 'FF6600',
  'Dynamo Kyiv': '0057B8',
  
  // 南美俱乐部
  'Boca Juniors': '005CA9',
  'River Plate': 'E30613',
  'Flamengo': 'E30613',
  'Palmeiras': '006437',
  'Santos': '000000',
  'Corinthians': '000000',
  
  // 其他
  'Como': '0066CC'
};

/**
 * 获取俱乐部主题色
 * @param {string} clubName - 俱乐部名称
 * @returns {string} - 十六进制颜色代码（不含#）
 */
function getClubColor(clubName) {
  if (!clubName) return '1E1E1E'; // 默认深灰色
  
  // 直接匹配
  if (CLUB_COLORS[clubName]) {
    return CLUB_COLORS[clubName];
  }
  
  // 模糊匹配（处理名称变体）
  const normalizedName = clubName.toLowerCase().trim();
  
  for (const [club, color] of Object.entries(CLUB_COLORS)) {
    if (club.toLowerCase().includes(normalizedName) || 
        normalizedName.includes(club.toLowerCase())) {
      return color;
    }
  }
  
  // 如果没有匹配，返回默认颜色
  return '1E1E1E';
}

/**
 * 生成球员头像 URL
 * @param {string} playerName - 球员姓名
 * @param {string} clubName - 俱乐部名称
 * @returns {string} - UI Avatars API URL
 */
function generateAvatarUrl(playerName, clubName) {
  const backgroundColor = getClubColor(clubName);
  const name = encodeURIComponent(playerName || 'Player');
  
  // UI Avatars API 参数
  // size: 200 (高清)
  // background: 俱乐部主题色
  // color: FFFFFF (白色文字)
  // bold: true (加粗)
  // format: png
  return `https://ui-avatars.com/api/?name=${name}&size=200&background=${backgroundColor}&color=FFFFFF&bold=true&format=png`;
}

/**
 * 生成俱乐部队徽 URL
 * @param {number} teamId - 球队 ID
 * @returns {string} - API-Football CDN URL
 */
function generateClubLogoUrl(teamId) {
  if (!teamId) {
    return '/images/default-club.svg';
  }
  return `https://media.api-sports.io/football/teams/${teamId}.png`;
}

module.exports = {
  CLUB_COLORS,
  getClubColor,
  generateAvatarUrl,
  generateClubLogoUrl
};
