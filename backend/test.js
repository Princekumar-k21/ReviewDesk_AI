const assert=require('node:assert/strict')
const app=require('./src/app')
app.locals.demo=true
app.locals.db=require('./src/demo')
const server=app.listen(0,'127.0.0.1',async()=>{
  try{
    async function request(path,status,token,body,method=body?'POST':'GET'){
      const response=await fetch('http://127.0.0.1:'+server.address().port+path,{
        method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)})
      assert.equal(response.status,status,path)
      if(status===200)return response.json()
    }
    const a={email:'a@example.org',password:'testonly123'}
    const b={...a,email:'b@example.org'}
    await request('/register',200,null,a)
    await request('/register',409,null,a)
    await request('/login',401,null,{...a,password:'wrongpass'})
    const alice=(await request('/login',200,null,a)).token
    const bob=(await request('/register',200,null,b)).token
    const history='/ai/history'
    await request(history,401)
    await request('/ai/get-review',400,alice,{code:''})
    const row=await request('/ai/get-review',200,alice,{language:'Java',code:require('./src/sample').code})
    const path='/ai/reviews/'+row.id
    await request(path+'/bookmark',204,alice,{saved:true},'PUT')
    assert.equal((await request(history,200,alice))[0].saved,row.id)
    assert.equal((await request(history,200,bob)).length,0)
    await request(path+'/bookmark',404,bob,{saved:false},'PUT')
    await request(path,404,bob,undefined,'DELETE')
    await request(path,204,alice,undefined,'DELETE')
    assert.equal((await request(history,200,alice)).length,0)
    console.log('PASS: registration, login, JWT, validation, history, bookmarks, user isolation and delete (demo)')
  } finally {server.close()}
})
