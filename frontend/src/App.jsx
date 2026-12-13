import {useState,useEffect} from 'react'
import Editor from 'react-simple-code-editor'
import prism from 'prismjs'
import 'prismjs/components/prism-java'
import 'prismjs/components/prism-python'
import 'prismjs/components/prism-c'
import 'prismjs/components/prism-cpp'
import 'prismjs/components/prism-typescript'
import 'prismjs/themes/prism-tomorrow.css'
import Markdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/atom-one-dark.css'
import axios from 'axios'

const sample=`int max(int[] a) {
    int best = 0;
    for (int x : a) best = Math.max(best, x);
    return best;
}`
const languages={java:'Java',js:'JavaScript',py:'Python',c:'C',cpp:'C++',ts:'TypeScript'}
const brand=<strong className="brand"><i>&lt;/&gt;</i> ReviewDesk <small>AI</small></strong>
const problem=e=>e.response?.data?.error||'Request failed. Check your local server.'
export default function App(){
  const [user,setUser]=useState(()=>JSON.parse(sessionStorage.getItem('user')||'null'))
  const [config,setConfig]=useState({})
  const [register,setRegister]=useState(true)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  useEffect(()=>{axios.get('/config').then(r=>setConfig(r.data)).catch(()=>setError('Server unavailable.'))},[])
  function session(value){
    sessionStorage.setItem('user',JSON.stringify(value))
    setError('')
    setUser(value)
    setRegister(false)
  }
  async function submit(e){
    e.preventDefault()
    setBusy(true)
    try {session((await axios.post(register?'/register':'/login',Object.fromEntries(new FormData(e.target)))).data)}
    catch(err){setError(problem(err))}finally{setBusy(false)}
  }
  return <>
    {config.demo && <div className="banner">DEMO · Fixed Java example · No AI calls · Temporary data · Use test credentials</div>}
    {user?<Desk user={user} config={config} logout={()=>session(null)}/>:
    <main className="welcome">
      <section>{brand}<h1>Catch the bug.<br/><em>Understand the fix.</em></h1>
      <p>Review a snippet, compare the suggested fix and save useful examples for your next coding round.</p>
      <pre className="example"><span>JAVA  /  EDGE CASE</span>{'\n\n'}int[] values = {'{ -8, -3 }'};{'\n'}max(values); <em>// expected -3</em></pre></section>
      <form onSubmit={submit} className="card auth">
        <small>PERSONAL WORKSPACE</small><h2>{register?'Create account':'Welcome back'}</h2>
        <label>Email<input type="email" name="email" required maxLength={254} placeholder="you@example.com"/></label>
        <label>Password<input type="password" name="password" minLength={8} required placeholder="At least 8 characters"/></label>
        {error&&<p role="alert">{error}</p>}
        <button disabled={busy} className="primary">{busy?'Please wait…':register?'Create account →':'Sign in →'}</button>
        <button type="button" onClick={()=>{setRegister(!register);setError('')}}>{register?'Already registered? Sign in':'Create a new account'}</button>
      </form>
    </main>}
  </>
}

function Desk({user,config,logout}){
  const [code,setCode]=useState(sample)
  const [language,setLanguage]=useState('Java')
  const [rows,setRows]=useState([])
  const [active,setActive]=useState(null)
  const [tab,setTab]=useState('Review')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const api=axios.create({baseURL:'/ai',headers:{Authorization:'Bearer '+user.token}})
  async function execute(fn){
    setBusy(true);setError('')
    try{await fn()}catch(e){if(e.response?.status===401) logout();else setError(problem(e))}
    finally{setBusy(false)}
  }
  async function refresh(){setRows((await api.get('/history')).data)}
  useEffect(()=>{execute(refresh)},[])
  function open(row){
    setCode(row.code);setLanguage(row.language);setActive(row.id);setTab('Review');setError('')
  }
  function edit(value){setCode(value);setActive(null);setError('')}
  function upload(e){
    const file=e.target.files[0]
    if(!file)return
    const lang=languages[file.name.split('.').pop().toLowerCase()]
    e.target.value=''
    if(!lang||file.size>48000)return setError('Select a supported source file up to 48 KB.')
    execute(async()=>{edit(await file.text());setLanguage(lang)})
  }
  function review(){
    execute(async()=>{
      const {data}=await api.post('/get-review',{code,language})
      setActive(data.id);setRows(old=>[data,...old]);await refresh()
    })
  }
  function bookmark(r){
    execute(async()=>{await api.put('/reviews/'+r.id+'/bookmark',{saved:!r.saved});await refresh()})
  }
  function remove(r){
    if(window.confirm('Permanently delete this review?'))execute(async()=>{
      await api.delete('/reviews/'+r.id)
      if(active===r.id)setActive(null)
      await refresh()
    })
  }
  const current=rows.find(r=>r.id===active)
  const saved=rows.filter(r=>r.saved)
  const list=tab==='Bookmarks'?saved:rows
  const syntax=language==='C++'?'cpp':language.toLowerCase()
  return <main>
    <header>{brand}<nav>{['Review','Dashboard','Bookmarks'].map(t=><button key={t} className={t===tab?'selected':''} onClick={()=>setTab(t)}>{t}</button>)}</nav><button onClick={logout} title={user.email}>Sign out</button></header>
    {error&&<p role="alert">{error}</p>}
    {tab==='Review'?<>
      <h2>Code review</h2>
      <p>{config.demo?'Try the original Java example to see a prewritten review.':config.ready?'Code is sent to Groq and stored in MySQL. Use public snippets only.':'Set GROQ_API_KEY in backend/.env and restart to generate feedback.'}</p>
      <div className="workspace">
        <section className="card">
          <div className="tools"><select aria-label="Language" disabled={busy} value={language} onChange={e=>{setLanguage(e.target.value);edit(code)}}>{Object.values(languages).map(l=><option key={l}>{l}</option>)}</select>
          <button disabled={busy} onClick={()=>{setLanguage('Java');edit(sample)}}>Java sample</button>
          <label className="upload">↑ Upload<input disabled={busy} hidden type="file" accept=".java,.js,.py,.c,.cpp,.ts" onChange={upload}/></label></div>
          <div className="source"><Editor disabled={busy} textareaId="source" value={code} onValueChange={edit} highlight={text=>prism.highlight(text,prism.languages[syntax],syntax)} padding={18} style={{minHeight:300,fontFamily:'Consolas, monospace',fontSize:15}}/></div>
          <div className="tools"><span>{code.length} / 12,000</span><button className="primary" disabled={busy||!code.trim()||code.length>12000} onClick={review}>{busy?'Working…':config.demo?'Show demo review':'Review code →'}</button></div>
        </section>
        <section className="card"><div className="tools"><strong>Feedback</strong>{current&&<button disabled={busy} onClick={()=>bookmark(current)}>{current.saved?'★ Saved':'☆ Bookmark'}</button>}</div>
        {current?<article><Markdown skipHtml rehypePlugins={[rehypeHighlight]} components={{img:()=>null,a:({children})=><span>{children}</span>}}>{current.review}</Markdown></article>:
        <div className="empty"><i>&lt;/&gt;</i><h3>{busy?'Working…':'Ready for review'}</h3><p>Check for bugs, compare a correction and explore edge cases. Code is never executed.</p></div>}</section>
      </div>
    </>:<>
      <h2>{tab}</h2><p>{user.email}</p>
      <div className="stats">{[['Reviews',rows.length],['Bookmarked',saved.length],['Languages',new Set(rows.map(r=>r.language)).size]].map(([k,v])=><div className="card" key={k}>{k}<b>{v}</b></div>)}</div>
      <h3>{tab==='Dashboard'?'Review history':'Saved reviews'}</h3>
      {!list.length&&<p>No reviews here yet.</p>}
      {list.map(r=><div key={r.id} className="row card"><button className="item" disabled={busy} onClick={()=>open(r)}><small>{r.language} · {new Date(r.createdAt).toLocaleString()}</small><code>{r.code.trim().split('\n')[0]}</code></button>
      <button disabled={busy} onClick={()=>bookmark(r)}>{r.saved?'★ Saved':'☆ Bookmark'}</button><button disabled={busy} onClick={()=>remove(r)}>Delete</button></div>)}
    </>}
  </main>
}
