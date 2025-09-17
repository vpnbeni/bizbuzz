import {useState, useEffect} from 'react'
export default function Social(){
  const [text,setText]=useState(''); const [platforms,setPlatforms]=useState({x:false,facebook:false,instagram:false,linkedin:false,youtube:false});
  const [sched,setSched]=useState(''); const [list,setList]=useState([]);
  async function schedule(){
    const selected = Object.keys(platforms).filter(k=>platforms[k]);
    const body = { platforms: selected, text, scheduled_time: sched, meta: {} };
    const r = await fetch('/api/social/schedule',{method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
    const j = await r.json();
    alert('Scheduled id: '+j.id);
    load();
  }
  async function load(){ const r = await fetch('/api/social/list'); setList(await r.json()); }
  useEffect(()=>{ load(); },[]);
  return (<div style={{padding:20}}>
    <h1>Social Composer & Scheduler</h1>
    <textarea rows=6 style={{width:600}} value={text} onChange={e=>setText(e.target.value)}/>
    <div>
      <label><input type='checkbox' checked={platforms.x} onChange={e=>setPlatforms({...platforms,x:e.target.checked})}/> X</label>
      <label><input type='checkbox' checked={platforms.facebook} onChange={e=>setPlatforms({...platforms,facebook:e.target.checked})}/> Facebook</label>
      <label><input type='checkbox' checked={platforms.instagram} onChange={e=>setPlatforms({...platforms,instagram:e.target.checked})}/> Instagram</label>
      <label><input type='checkbox' checked={platforms.linkedin} onChange={e=>setPlatforms({...platforms,linkedin:e.target.checked})}/> LinkedIn</label>
      <label><input type='checkbox' checked={platforms.youtube} onChange={e=>setPlatforms({...platforms,youtube:e.target.checked})}/> YouTube (note: upload requires file path)</label>
    </div>
    <div>
      <input placeholder='YYYY-MM-DD HH:MM:SS' value={sched} onChange={e=>setSched(e.target.value)} />
      <button onClick={schedule}>Schedule Post</button>
    </div>
    <h3>Scheduled</h3>
    <pre>{JSON.stringify(list,null,2)}</pre>
  </div>)
}
