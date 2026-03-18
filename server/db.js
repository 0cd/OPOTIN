const Database = require('better-sqlite3')
const fs = require('fs')

fs.mkdirSync('data', { recursive: true })

const db = new Database('data/database.db', { verbose: console.log })

db.pragma('journal_mode = WAL')

db.exec(`
  CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id TEXT NOT NULL,
    rating INTEGER NOT NULL DEFAULT 0 CONSTRAINT rating_check CHECK (rating >= 0 AND rating <= 5),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
  `)

module.exports = db
