@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo 第一次打开，先安装依赖，要几分钟……
  call npm install
)
echo 故事工作台启动中，浏览器会自动打开。用完关掉这个窗口就行。
start "" cmd /c "timeout /t 8 >nul && start http://localhost:3000/dev/story"
call npm run dev
