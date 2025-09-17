import {useState} from 'react'
export default function Page(){
  const [site,setSite]=useState(''); const [post,setPost]=useState(''); const [title,setTitle]=useState(''); const [res,setRes]=useState(null);
  async function apply(){
    const r = await fetch('/api/cms/apply-title', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({site, postId: post, title, auth: {user: '', pass: ''}})});
    setRes(await r.json());
  }
  return (<div style={{padding:20}}>
    <h1>CMS Fixer</h1>
    <input placeholder='https://example.com' value={site} onChange={e=>setSite(e.target.value)} style={{width:400}}/>
    <input placeholder='post id' value={post} onChange={e=>setPost(e.target.value)}/>
    <input placeholder='new title' value={title} onChange={e=>setTitle(e.target.value)} style={{width:400}}/>
    <button onClick={apply}>Apply Title Fix</button>
    <pre>{JSON.stringify(res,null,2)}</pre>
  </div>)
}
