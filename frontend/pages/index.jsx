import {useState} from 'react';
export default function Home(){
  const [domain,setDomain]=useState('');
  const [urls,setUrls]=useState('');
  const [res,setRes]=useState(null);
  async function run(){
    const list = urls.split('\n').map(s=>s.trim()).filter(Boolean);
    const r = await fetch('/api/audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({domain, urls:list})});
    const j = await r.json();
    setRes(j);
  }
  return (<div style={{padding:20}}>
    <h1>BizzBuzz — Audit Runner</h1>
    <div><input style={{width:400}} placeholder='example.com' value={domain} onChange={e=>setDomain(e.target.value)}/></div>
    <div><textarea rows=6 style={{width:600}} placeholder='one url per line' value={urls} onChange={e=>setUrls(e.target.value)}/></div>
    <button onClick={run}>Run Audit</button>
    {res && <pre>{JSON.stringify(res,null,2)}</pre>}
  </div>);
}
