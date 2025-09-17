const axios = require('axios');
const db = require('../db');
async function fetchSERP(keyword, domain) {
  if (process.env.SERP_API_KEY) {
    const resp = await axios.get('https://serpapi.com/search', { params: { q: keyword, api_key: process.env.SERP_API_KEY }});
    const organic = resp.data.organic_results || resp.data.org_results || [];
    let pos = null;
    for (let i=0;i<organic.length;i++){
      const item = organic[i];
      if ((item.link || item.url||'').includes(domain)) { pos = i+1; break; }
    }
    const insert = db.prepare('INSERT INTO serp_rankings (domain, keyword, position, date) VALUES (?, ?, ?, DATE("now"))');
    insert.run(domain, keyword, pos===null?0:pos);
    return pos;
  } else {
    console.warn('No SERP API key configured; scraper not implemented in scaffold.');
    return null;
  }
}
module.exports = { fetchSERP };
