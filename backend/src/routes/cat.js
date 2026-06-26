import express from 'express'
import { getDatabase } from '../models/database.js'

const router = express.Router()
const db = getDatabase

// 获取猫咪列表
router.get('/', (req, res) => {
  try {
    const cats = getDatabase().prepare(`
      SELECT * FROM cats ORDER BY created_at DESC
    `).all()
    res.json(cats)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// 获取单个猫咪
router.get('/:id', (req, res) => {
  try {
    const cat = getDatabase().prepare(`
      SELECT * FROM cats WHERE id = ?
    `).get(req.params.id)
    
    if (!cat) {
      return res.status(404).json({ error: '猫咪不存在' })
    }
    
    res.json(cat)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// 添加猫咪
router.post('/', (req, res) => {
  try {
    const { name, breed, gender, age, neutered, weight, notes } = req.body
    
    if (!name || !breed || !age) {
      return res.status(400).json({ error: '昵称、品种、年龄为必填项' })
    }
    
    const result = getDatabase().prepare(`
      INSERT INTO cats (name, breed, gender, age, neutered, weight, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(name, breed, gender || 'male', age, neutered ? 1 : 0, weight, notes)
    
    const cat = getDatabase().prepare('SELECT * FROM cats WHERE id = ?').get(result.lastInsertRowid)
    res.status(201).json(cat)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// 更新猫咪
router.put('/:id', (req, res) => {
  try {
    const { name, breed, gender, age, neutered, weight, notes } = req.body
    
    const result = getDatabase().prepare(`
      UPDATE cats 
      SET name = ?, breed = ?, gender = ?, age = ?, neutered = ?, weight = ?, notes = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name, breed, gender, age, neutered ? 1 : 0, weight, notes, req.params.id)
    
    if (result.changes === 0) {
      return res.status(404).json({ error: '猫咪不存在' })
    }
    
    const cat = getDatabase().prepare('SELECT * FROM cats WHERE id = ?').get(req.params.id)
    res.json(cat)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// 删除猫咪
router.delete('/:id', (req, res) => {
  try {
    const result = getDatabase().prepare('DELETE FROM cats WHERE id = ?').run(req.params.id)
    
    if (result.changes === 0) {
      return res.status(404).json({ error: '猫咪不存在' })
    }
    
    res.json({ message: '删除成功' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
