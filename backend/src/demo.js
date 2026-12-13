// Memory-only test adapter. No MySQL or Groq requests in this mode.
const {DatabaseSync}=require('node:sqlite')
const db=new DatabaseSync(':memory:')
db.exec(`CREATE TABLE users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,password_hash TEXT);
CREATE TABLE reviews(id INTEGER PRIMARY KEY,user_id INTEGER,language TEXT,code TEXT,review TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE bookmarks(review_id INTEGER PRIMARY KEY REFERENCES reviews(id) ON DELETE CASCADE);`)
module.exports={async execute(sql,args){
  const stmt=db.prepare(sql.replace('INSERT IGNORE','INSERT OR IGNORE'))
  if(sql.startsWith('SELECT')) return [stmt.all(...args)]
  try{
    const r=stmt.run(...args)
    return [{insertId:r.lastInsertRowid,affectedRows:r.changes}]
  }catch(e){if(e.message.includes('UNIQUE')) e.code='ER_DUP_ENTRY';throw e}
}}
