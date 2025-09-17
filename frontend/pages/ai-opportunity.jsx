import {useState} from 'react'
export default function Page(){
  const [kw,setKw]=useState(''); const [out,setOut]=useState(null);
  async function probe(){
    const r = await fetch('/api/serp/probe', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({keyword:kw})});
    const j = await r.json(); setOut(j);
  }
  return (<div style={{padding:20}}>
    <h1>AI Opportunities</h1>
    <input value={kw} onChange={e=>setKw(e.target.value)} placeholder='keyword' style={{width:400}}/>
    <button onClick={probe}>Probe SERP</button>
    <pre>{JSON.stringify(out,null,2)}</pre>
  </div>)
}
