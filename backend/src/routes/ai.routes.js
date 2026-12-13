const router = require('express').Router()
const review = require('../controllers/ai.controllers')
const handle = fn => (req,res,next)=>fn(req,res).catch(next)
router.post('/get-review',handle(review))
router.get('/history',handle(async(req,res)=>{
  const [rows]=await req.app.locals.db.execute(
    `SELECT r.id,language,code,review,created_at AS createdAt,b.review_id AS saved
     FROM reviews r LEFT JOIN bookmarks b ON b.review_id=r.id
     WHERE user_id=? ORDER BY r.id DESC`,[req.userId])
  res.json(rows)
}))
router.param('id',(req,res,next,id)=>{
  if(!/^[1-9][0-9]{0,9}$/.test(id)) return res.sendStatus(400)
  next()
})
router.delete('/reviews/:id',handle(async(req,res)=>{
  const [result]=await req.app.locals.db.execute('DELETE FROM reviews WHERE id=? AND user_id=?',[req.params.id,req.userId])
  res.sendStatus(result.affectedRows ? 204 : 404)
}))
router.put('/reviews/:id/bookmark',handle(async(req,res)=>{
  const db=req.app.locals.db
  const ids=[req.params.id,req.userId]
  const [rows]=await db.execute('SELECT id FROM reviews WHERE id=? AND user_id=?',ids)
  if(!rows.length) return res.sendStatus(404)
  if(req.body.saved===true)
    await db.execute('INSERT IGNORE INTO bookmarks (review_id) VALUES (?)',[req.params.id])
  else await db.execute('DELETE FROM bookmarks WHERE review_id=?',[req.params.id])
  res.sendStatus(204)
}))
module.exports=router
