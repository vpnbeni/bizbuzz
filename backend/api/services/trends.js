const googleTrends = require('google-trends-api');
const db = require('../db');
async function fetchTrends(keyword, geo, startTime, endTime) {
  try {
    const res = await googleTrends.interestOverTime({ keyword, startTime, endTime, geo });
    const parsed = JSON.parse(res);
    const timeline = parsed.default.timelineData || [];
    const insert = db.prepare('INSERT INTO trends_data (keyword, location, date, interest_score) VALUES (?, ?, ?, ?)');
    for (const item of timeline) {
      const date = new Date(Number(item.time)*1000).toISOString().slice(0,10);
      const score = item.value[0];
      insert.run(keyword, geo||'global', date, score);
    }
    return timeline.length;
  } catch (e) {
    console.error('trends error', e.message);
    return 0;
  }
}
module.exports = { fetchTrends };
