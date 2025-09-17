const whois = require('whois-json');
const db = require('../db');
async function fetchDomainAge(domain) {
  try {
    const info = await whois(domain);
    const created = info.creationDate || info.created || info['Creation Date'] || info['created'];
    if (!created) return null;
    const createdDate = new Date(created);
    const ageDays = Math.floor((Date.now() - createdDate.getTime())/(1000*60*60*24));
    const insert = db.prepare('INSERT INTO domain_info (domain, domain_age_days) VALUES (?, ?)');
    insert.run(domain, ageDays);
    return ageDays;
  } catch (e) {
    console.error('whois error', e.message);
    return null;
  }
}
module.exports = { fetchDomainAge };
