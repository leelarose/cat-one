#!/bin/bash
echo "🐱 启动有猫病问诊系统..."

# 启动前端
cd frontend
npm run dev &
cd ..

echo ""
echo "✅ 前端已启动"
echo "📱 请访问: http://localhost:3000"
echo ""
echo "按 Ctrl+C 停止服务"
wait
