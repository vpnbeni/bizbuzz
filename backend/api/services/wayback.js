// wayback.js - fetch snapshots from Wayback Machine and store HTML
const axios = require('axios');
const db = require('./db');
async function fetchArchive(url){
  try{
    const api = `http://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(url)}&output=json&limit=1&filter=statuscode:200`;
    const res = await axios.get(api, { timeout: 10000 });
    const data = res.data;
    if(!Array.isArray(data) || data.length < 2) return null;
    const rec = data[1];
    const timestamp = rec[1];
    const snapshotUrl = `http://web.archive.org/web/${timestamp}/${url}`;
    const snap = await axios.get(snapshotUrl, { timeout: 15000 });
    const insert = db.prepare('INSERT INTO wayback_snapshots (domain, url, archived_at, raw_html) VALUES (?, ?, ?, ?)');
    insert.run(new URL(url).hostname, url, timestamp, snap.data);
    return { snapshotUrl, timestamp };
  }catch(e){ console.error('wayback fetch error', e.message); return null; }
}
module.exports = { fetchArchive };
