const {google} = require('googleapis');
const db = require('../db');
async function fetchGSC(domain, startDate, endDate) {
  const auth = new google.auth.GoogleAuth({ scopes: ['https://www.googleapis.com/auth/webmasters.readonly'], keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS });
  const webmasters = google.webmasters({ version: 'v3', auth });
  try {
    const res = await webmasters.searchanalytics.query({ siteUrl: domain, requestBody: { startDate, endDate, dimensions: ['query'], rowLimit: 2500 } });
    const rows = res.data.rows || [];
    const insert = db.prepare('INSERT INTO gsc_stats (domain, date, clicks, impressions, ctr, position) VALUES (?, ?, ?, ?, ?, ?)');
    let clicks = 0, impressions = 0, position = 0;
    for (const r of rows) { clicks += r.clicks || 0; impressions += r.impressions || 0; position += r.position || 0; }
    const avgPos = rows.length ? (position/rows.length) : null;
    insert.run(domain, endDate, clicks, impressions, impressions? (clicks/impressions):0, avgPos);
    return { clicks, impressions, avgPos };
  } catch (e) { console.error('GSC fetch error', e.message); throw e; }
}
module.exports = { fetchGSC };
