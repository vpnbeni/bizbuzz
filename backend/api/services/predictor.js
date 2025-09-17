const db = require('../db');

async function predictLift(keyword, url){
  // Simple heuristic: use latest GSC clicks/impr trend and semantic gap to estimate probability
  const gapRow = db.prepare('SELECT gap_score FROM semantic_gaps WHERE keyword = ? ORDER BY ROWID DESC LIMIT 1').get(keyword) || {gap_score:0.5};
  const gsc = db.prepare('SELECT clicks, impressions FROM gsc_stats WHERE domain = ? ORDER BY date DESC LIMIT 1').get('example.com') || {clicks:100, impressions:1000};
  const ctr = gsc.impressions ? (gsc.clicks / gsc.impressions) : 0.05;
  const gap = gapRow.gap_score || 0.5;
  // heuristic score: higher gap + low CTR -> higher lift potential
  let score = Math.min(0.99, Math.max(0.01, gap * 0.7 + (1-ctr) * 0.3));
  const insert = db.prepare('INSERT INTO predictions (keyword, url, predicted_lift, model_version, created_at) VALUES (?, ?, ?, ?, datetime("now"))');
  insert.run(keyword, url, score, 'v1-heuristic');
  return { keyword, url, predicted_lift: score };
}

module.exports = { predictLift };
