const generate=require('../services/ai.services')
module.exports=async(req,res)=>{
  const {code,language}=req.body
  if(typeof code!=='string'||!code.trim()||code.length>12000||
    !['Java','JavaScript','Python','C','C++','TypeScript'].includes(language))
    return res.status(400).json({error:'Choose a language and enter 1–12,000 characters.'})
  let review
  if(req.app.locals.demo){
    if(language!=='Java'||code.trim()!==require('../sample').code.trim())
      return res.status(400).json({error:'Demo only supports the original Java sample. Start run.bat for your own code.'})
    review=require('../sample').answer
  } else {
    if(!process.env.GROQ_API_KEY) return res.status(503).json({error:'Add GROQ_API_KEY in backend/.env and restart.'})
    try {review=await generate(code,language)}
    catch(e){return res.status(502).json({error:'Groq failed ('+(e.status||'connection or timeout')+'). Check key, model and quota.'})}
  }
  const [result]=await req.app.locals.db.execute(
    'INSERT INTO reviews (user_id,language,code,review) VALUES (?,?,?,?)',[req.userId,language,code,review])
  res.json({id:result.insertId,language,code,review})
}
