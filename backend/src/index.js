import express from 'express'
import cors from 'cors'
import 'dotenv/config'

import catRoutes from './routes/cat.js'
import diagnosisRoutes from './routes/diagnosis.js'
import { initDatabase } from './models/database.js'

const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(cors())
app.use(express.json())

// 初始化数据库
initDatabase()

// 路由
app.use('/api/cats', catRoutes)
app.use('/api/diagnosis', diagnosisRoutes)

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() })
})

// 错误处理
app.use((err, req, res, next) => {
  console.error('Error:', err)
  res.status(500).json({ error: err.message || '服务器错误' })
})

app.listen(PORT, () => {
  console.log(`🐱 猫咪问诊系统后端运行中: http://localhost:${PORT}`)
})
