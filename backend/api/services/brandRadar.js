const db = require('../db');
const Sentiment = require('sentiment');
const analyzer = new Sentiment();
async function storeMention(brand, platform, text, url, date) {
  const s = analyzer.analyze(text || '');
  const sentimentLabel = s.score>0?'positive':(s.score<0?'negative':'neutral');
  const insert = db.prepare('INSERT INTO brand_radar_mentions (brand_name, platform, mention_text, mention_url, mention_date, sentiment) VALUES (?, ?, ?, ?, ?, ?)');
  insert.run(brand, platform, text || '', url || '', date || new Date().toISOString(), sentimentLabel);
}
module.exports = { storeMention };
