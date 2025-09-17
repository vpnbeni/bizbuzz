// serpProbe.js - targeted SERP fetching (adapter). Uses SerpApi if API key provided, otherwise placeholder.
const axios = require('axios');
const db = require('../db');

async function probe(keyword, geo){
  if(process.env.SERP_API_KEY){
    const resp = await axios.get('https://serpapi.com/search', { params: { q: keyword, api_key: process.env.SERP_API_KEY, location: geo || '' } });
    const organic = resp.data.organic_results || resp.data.org_results || [];
    const snippets = organic.slice(0,10).map(o=>({title:o.title, snippet:o.snippet || o.snippet_text || '', url:o.link||o.url}));
    const insert = db.prepare('INSERT INTO serp_snapshots (keyword, fetch_at, snippets_json) VALUES (?, datetime("now"), ?)');
    insert.run(keyword, JSON.stringify(snippets));
    return snippets;
  } else {
    // Placeholder: return empty set and warn
    return [{ title: 'SERP adapter not configured', snippet: 'Provide SERP_API_KEY or use Puppeteer worker', url: '' }];
  }
}

module.exports = { probe };
