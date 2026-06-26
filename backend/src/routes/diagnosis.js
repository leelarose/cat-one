import express from 'express'
import { v4 as uuidv4 } from 'uuid'
import { getDatabase } from '../models/database.js'
import { DiagnosisService } from '../services/diagnosis.js'

const router = express.Router()
const diagnosisService = new DiagnosisService()

// 开始问诊
router.post('/start', async (req, res) => {
  try {
    const { catId } = req.body
    
    if (!catId) {
      return res.status(400).json({ error: '请选择猫咪' })
    }
    
    const db = getDatabase()
    const cat = db.prepare('SELECT * FROM cats WHERE id = ?').get(catId)
    
    if (!cat) {
      return res.status(404).json({ error: '猫咪不存在' })
    }
    
    const sessionId = uuidv4()
    db.prepare(`
      INSERT INTO diagnosis_sessions (id, cat_id)
      VALUES (?, ?)
    `).run(sessionId, catId)
    
    const welcome = `你好，我是猫咪健康助手。请告诉我 ${cat.name} 出现了什么症状？比如呕吐、腹泻、精神萎靡、食欲不振等，越详细越好。`
    
    res.json({ sessionId, welcome, cat: cat })
  } catch (error) {
    console.error('Start diagnosis error:', error)
    res.status(500).json({ error: error.message })
  }
})

// 发送消息
router.post('/chat', async (req, res) => {
  try {
    const { sessionId, message } = req.body
    
    if (!sessionId || !message) {
      return res.status(400).json({ error: '参数错误' })
    }
    
    const db = getDatabase()
    
    // 获取会话信息
    const session = db.prepare(`
      SELECT ds.*, c.name as cat_name, c.breed, c.age, c.gender, c.neutered, c.weight, c.notes
      FROM diagnosis_sessions ds
      JOIN cats c ON ds.cat_id = c.id
      WHERE ds.id = ? AND ds.status = 'active'
    `).get(sessionId)
    
    if (!session) {
      return res.status(404).json({ error: '会话不存在或已结束' })
    }
    
    // 保存用户消息
    db.prepare(`
      INSERT INTO chat_messages (session_id, role, content)
      VALUES (?, ?, ?)
    `).run(sessionId, 'user', message)
    
    // 获取历史消息
    const history = db.prepare(`
      SELECT role, content FROM chat_messages
      WHERE session_id = ?
      ORDER BY created_at ASC
    `).all(sessionId)
    
    // 调用 AI 进行诊断
    const result = await diagnosisService.diagnose(session, history, message)
    
    // 保存 AI 回复
    db.prepare(`
      INSERT INTO chat_messages (session_id, role, content)
      VALUES (?, ?, ?)
    `).run(sessionId, 'assistant', result.message)
    
    // 如果诊断完成，创建病历
    if (result.completed) {
      const recordId = uuidv4()
      const chatHistory = JSON.stringify(history.concat([
        { role: 'user', content: message },
        { role: 'assistant', content: result.message }
      ]))
      
      db.prepare(`
        INSERT INTO medical_records (id, session_id, cat_id, cat_name, cat_info, main_symptom, 
                                     chat_history, diagnosis, severity, suggestion)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        recordId,
        sessionId,
        session.cat_id,
        session.cat_name,
        JSON.stringify({ breed: session.breed, age: session.age, gender: session.gender, 
                        neutered: session.neutered, weight: session.weight }),
        result.mainSymptom,
        chatHistory,
        result.diagnosis,
        result.severity,
        result.suggestion
      )
      
      // 更新会话状态
      db.prepare(`
        UPDATE diagnosis_sessions 
        SET status = 'completed', ended_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(sessionId)
    }
    
    res.json(result)
  } catch (error) {
    console.error('Chat error:', error)
    res.status(500).json({ error: error.message })
  }
})

// 结束问诊
router.post('/end/:sessionId', async (req, res) => {
  try {
    const db = getDatabase()
    db.prepare(`
      UPDATE diagnosis_sessions 
      SET status = 'ended', ended_at = CURRENT_TIMESTAMP
      WHERE id = ? AND status = 'active'
    `).run(req.params.sessionId)
    
    res.json({ message: '问诊已结束' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// 获取病历列表
router.get('/records/:catId?', (req, res) => {
  try {
    const db = getDatabase()
    let query = 'SELECT * FROM medical_records ORDER BY created_at DESC'
    let params = []
    
    if (req.params.catId) {
      query = 'SELECT * FROM medical_records WHERE cat_id = ? ORDER BY created_at DESC'
      params = [req.params.catId]
    }
    
    const records = db.prepare(query).all(...params)
    res.json(records)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// 获取病历详情
router.get('/:id', (req, res) => {
  try {
    const db = getDatabase()
    const record = db.prepare('SELECT * FROM medical_records WHERE id = ?').get(req.params.id)
    
    if (!record) {
      return res.status(404).json({ error: '病历不存在' })
    }
    
    // 解析 JSON 字段
    record.chat_history = JSON.parse(record.chat_history)
    record.cat_info = JSON.parse(record.cat_info)
    
    res.json(record)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
