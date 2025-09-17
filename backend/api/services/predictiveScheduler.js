// predictiveScheduler.js - creates crawl jobs prioritized by AI heuristics
const db = require('./db');
// Simple heuristic: priority = (volatility_score * 10) + (importance_score)
function scoreSite(metrics){
  const vol = metrics.volatility || 0.5; const importance = metrics.importance || 1;
  return Math.round((vol * 10) + importance);
}
async function scheduleCrawl(domain, metrics){
  const priority = scoreSite(metrics);
  const insert = db.prepare('INSERT INTO crawler_jobs (domain, priority, status, scheduled_at) VALUES (?, ?, ?, datetime("now"))');
  const info = insert.run(domain, priority, 'queued');
  return info.lastInsertRowid;
}
async function getNextJob(){
  const row = db.prepare('SELECT * FROM crawler_jobs WHERE status IN ("pending","queued") ORDER BY priority DESC, created_at ASC LIMIT 1').get();
  return row;
}
module.exports = { scheduleCrawl, getNextJob };
