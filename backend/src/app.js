const express = require('express')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const app = express()

const secret = process.env.JWT_SECRET ||
    require("crypto").randomBytes(48);
    
app.disable('x-powered-by')
app.use(express.json({limit:'100kb'}))
app.get('/config', (req,res)=>res.json({demo:!!app.locals.demo,ready:!!process.env.GROQ_API_KEY}))

// A new server process invalidates existing tokens.
app.post(['/register','/login'], async (req,res,next)=>{
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = req.body.password
    if(!/^\S+@\S+\.\S+$/.test(email) || email.length>254 || typeof password!=='string'
      || password.length<8 || Buffer.byteLength(password)>72)
      return res.status(400).json({error:'Enter a valid email and password (8 characters minimum, 72 bytes maximum).'})
    let id
    if(req.path==='/register'){
      const hash = await bcrypt.hash(password, 11)
      const [result] = await app.locals.db.execute('INSERT INTO users (email,password_hash) VALUES (?,?)',[email,hash])
      id=result.insertId
    } else {
      const [rows]=await app.locals.db.execute('SELECT id,password_hash FROM users WHERE email=?',[email])
      const user=rows[0]
      if(!user || !await bcrypt.compare(password,user.password_hash))
        return res.status(401).json({error:'Email or password incorrect.'})
      id=user.id
    }
    res.json({email,token:jwt.sign({id},secret,{expiresIn:'8h'})})
  } catch(e){
    if(e.code==='ER_DUP_ENTRY') return res.status(409).json({error:'Email already registered. Sign in instead.'})
    next(e)
  }
})
app.use('/ai',(req,res,next)=>{
  try {
    req.userId=jwt.verify((req.headers.authorization||'').replace(/^Bearer /,''),secret,{algorithms:['HS256']}).id
    next()
  } catch {res.status(401).json({error:'Sign in again.'})}
},require('./routes/ai.routes'))
app.use((err,req,res,next)=>res.status(err.status===413?413:500).json({error:'Request failed. Check input size and database connection.'}))
module.exports=app
