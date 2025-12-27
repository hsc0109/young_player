#!/bin/bash

# 足坛新星雷达 - 云函数部署脚本
# Wonderkids Radar - Cloud Functions Deployment Script

echo "🚀 开始部署云函数..."
echo ""

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 云函数列表
FUNCTIONS=(
  "initMockData"
  "getPlayerList"
  "getPlayerDetail"
  "toggleFavorite"
  "getMyFavorites"
)

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ 错误: 未检测到 Node.js，请先安装 Node.js${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js 版本: $(node -v)${NC}"
echo ""

# 为每个云函数安装依赖
echo "📦 安装云函数依赖..."
echo ""

for func in "${FUNCTIONS[@]}"; do
    echo -e "${YELLOW}正在处理: $func${NC}"
    
    if [ -d "cloudfunctions/$func" ]; then
        cd "cloudfunctions/$func"
        
        # 检查 package.json 是否存在
        if [ -f "package.json" ]; then
            echo "  - 安装依赖..."
            npm install --production
            
            if [ $? -eq 0 ]; then
                echo -e "  ${GREEN}✅ $func 依赖安装成功${NC}"
            else
                echo -e "  ${RED}❌ $func 依赖安装失败${NC}"
            fi
        else
            echo -e "  ${RED}❌ 未找到 package.json${NC}"
        fi
        
        cd ../..
    else
        echo -e "  ${RED}❌ 未找到云函数目录: $func${NC}"
    fi
    
    echo ""
done

echo ""
echo -e "${GREEN}🎉 云函数依赖安装完成！${NC}"
echo ""
echo "📝 下一步操作："
echo "1. 打开微信开发者工具"
echo "2. 右键点击每个云函数文件夹"
echo "3. 选择'上传并部署：云端安装依赖'"
echo ""
echo "云函数列表："
for func in "${FUNCTIONS[@]}"; do
    echo "  - cloudfunctions/$func"
done
echo ""
echo -e "${YELLOW}⚠️  注意: 此脚本只安装本地依赖，仍需在开发者工具中上传部署${NC}"
