const axios = require('axios');
const cheerio = require('cheerio');
const db = require('../db');
const { runValidator } = require('./validatorRunner');
const { runLighthouse } = require('./lighthouseRunner');
async function fetchPage(url){
  try{
    const res = await axios.get(url, { timeout: 20000, maxRedirects: 10 });
    return { url, html: res.data, finalUrl: res.request.res.responseUrl || url, status: res.status };
  }catch(e){
    return { url, error: e.message };
  }
}
async function runAudit(domain, urls){
  const insert = db.prepare('INSERT INTO audits (domain, status) VALUES (?,?)');
  const info = insert.run(domain, 'running');
  const auditId = info.lastInsertRowid;
  const issuesInsert = db.prepare('INSERT INTO audit_issues (audit_id, url, check_key, severity, message, fix) VALUES (?, ?, ?, ?, ?, ?)');
  for(const url of urls){
    const page = await fetchPage(url);
    const $ = page.html ? cheerio.load(page.html) : null;
    const validators = Object.keys(require('./validatorRunner').validators || {});
    for(const key of validators){
      try{
        const result = await runValidator(key, { url, html: page.html, $ });
        if(!result.ok){ issuesInsert.run(auditId, url, key, result.severity || 'Medium', result.message || '', result.fix || ''); }
      }catch(e){ issuesInsert.run(auditId, url, key, 'High', 'Validator error: '+e.message, 'Check validator'); }
    }
    try{
      const lh = await runLighthouse(url);
      const insertLh = db.prepare('INSERT INTO lighthouse_runs (audit_id, url, device, report_json) VALUES (?, ?, ?, ?)');
      insertLh.run(auditId, url, 'mobile', JSON.stringify(lh));
    }catch(e){ console.error('lighthouse run error', e.message); }
  }
  db.prepare('UPDATE audits SET status = ?, finished_at = CURRENT_TIMESTAMP WHERE id = ?').run('finished', auditId);
  return { auditId };
}
module.exports = { runAudit };
