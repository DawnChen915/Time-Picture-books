@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 先把代码更新到最新……
git pull --ff-only
if errorlevel 1 echo 没能自动更新（可能没装 git，或者本地改过文件），先用现在的版本打开。
echo 检查依赖……
call npm install --no-audit --no-fund
echo 故事工作台启动中，浏览器会自动打开。用完关掉这个窗口就行。
start "" cmd /c "timeout /t 8 >nul && start http://localhost:3000/dev/story"
call npm run dev
