import Database from 'better-sqlite3'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const dbPath = join(__dirname, '../../data/cat_diagnosis.db')
let db = null

export const getDatabase = () => {
  if (!db) {
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')
  }
  return db
}

export const initDatabase = () => {
  const db = getDatabase()
  
  // 猫咪表
  db.exec(`
    CREATE TABLE IF NOT EXISTS cats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      breed TEXT NOT NULL,
      gender TEXT NOT NULL DEFAULT 'male',
      age INTEGER NOT NULL,
      neutered INTEGER DEFAULT 0,
      weight REAL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // 问诊会话表
  db.exec(`
    CREATE TABLE IF NOT EXISTS diagnosis_sessions (
      id TEXT PRIMARY KEY,
      cat_id INTEGER NOT NULL,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      ended_at DATETIME,
      FOREIGN KEY (cat_id) REFERENCES cats(id)
    )
  `)

  // 聊天记录表
  db.exec(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES diagnosis_sessions(id)
    )
  `)

  // 病历表
  db.exec(`
    CREATE TABLE IF NOT EXISTS medical_records (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL UNIQUE,
      cat_id INTEGER NOT NULL,
      cat_name TEXT NOT NULL,
      cat_info TEXT,
      main_symptom TEXT NOT NULL,
      chat_history TEXT NOT NULL,
      diagnosis TEXT,
      severity INTEGER DEFAULT 1,
      suggestion TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES diagnosis_sessions(id),
      FOREIGN KEY (cat_id) REFERENCES cats(id)
    )
  `)

  console.log('✅ 数据库初始化完成')
}
