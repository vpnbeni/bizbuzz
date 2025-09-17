// serpVolatility.js - detects volatility in SERP positions using historical serp_rankings
const db = require('./db');
function computeVolatility(keyword, days=14){
  const rows = db.prepare('SELECT position, date FROM serp_rankings WHERE keyword = ? ORDER BY date DESC LIMIT ?').all(keyword, days);
  if(!rows || rows.length<2) return 0.5;
  const vals = rows.map(r=>r.position || 100);
  // simple std deviation heuristic
  const mean = vals.reduce((a,b)=>a+b,0)/vals.length;
  const variance = vals.reduce((a,b)=>a+(b-mean)*(b-mean),0)/vals.length;
  const std = Math.sqrt(variance);
  const norm = Math.min(1, std/10);
  return norm;
}
module.exports = { computeVolatility };
