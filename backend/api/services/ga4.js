const {BetaAnalyticsDataClient} = require('@google-analytics/data');
const db = require('../db');
async function fetchGA4(propertyId, startDate, endDate) {
  const client = new BetaAnalyticsDataClient({ keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS });
  const [response] = await client.runReport({ property: `properties/${propertyId}`, dateRanges: [{ startDate, endDate }], metrics: [{ name: 'sessions' }, { name: 'screenPageViews' }], dimensions: [{ name: 'date' }, { name: 'sessionSource' }, { name: 'sessionMedium' }], limit: 10000 });
  const insert = db.prepare('INSERT INTO traffic_stats (domain, date, sessions, pageviews, source, medium) VALUES (?, ?, ?, ?, ?, ?)');
  if (!response.rows) return [];
  for (const row of response.rows) {
    const date = row.dimensionValues[0].value;
    const source = row.dimensionValues[1]?.value || 'unknown';
    const medium = row.dimensionValues[2]?.value || 'unknown';
    const sessions = Number(row.metricValues[0]?.value || 0);
    const pageviews = Number(row.metricValues[1]?.value || 0);
    insert.run('GA4', date, sessions, pageviews, source, medium);
  }
  return true;
}
module.exports = { fetchGA4 };
