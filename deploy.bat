@echo off
chcp 65001 >nul
REM 足坛新星雷达 - 云函数部署脚本 (Windows)
REM Wonderkids Radar - Cloud Functions Deployment Script (Windows)

echo 🚀 开始部署云函数...
echo.

REM 检查 Node.js 是否安装
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ 错误: 未检测到 Node.js，请先安装 Node.js
    pause
    exit /b 1
)

echo ✅ Node.js 已安装
node -v
echo.

REM 云函数列表
set FUNCTIONS=initMockData getPlayerList getPlayerDetail toggleFavorite getMyFavorites

echo 📦 安装云函数依赖...
echo.

for %%f in (%FUNCTIONS%) do (
    echo 正在处理: %%f
    
    if exist "cloudfunctions\%%f" (
        cd "cloudfunctions\%%f"
        
        if exist "package.json" (
            echo   - 安装依赖...
            call npm install --production
            
            if %ERRORLEVEL% EQU 0 (
                echo   ✅ %%f 依赖安装成功
            ) else (
                echo   ❌ %%f 依赖安装失败
            )
        ) else (
            echo   ❌ 未找到 package.json
        )
        
        cd ..\..
    ) else (
        echo   ❌ 未找到云函数目录: %%f
    )
    
    echo.
)

echo.
echo 🎉 云函数依赖安装完成！
echo.
echo 📝 下一步操作：
echo 1. 打开微信开发者工具
echo 2. 右键点击每个云函数文件夹
echo 3. 选择'上传并部署：云端安装依赖'
echo.
echo 云函数列表：
for %%f in (%FUNCTIONS%) do (
    echo   - cloudfunctions\%%f
)
echo.
echo ⚠️  注意: 此脚本只安装本地依赖，仍需在开发者工具中上传部署
echo.
pause
