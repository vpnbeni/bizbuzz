const axios = require('axios');
const cheerio = require('cheerio');
module.exports = {
  validate: async ({url, html, $}) => {
    try {
      let localHtml = html;
      if(!localHtml){
        const resp = await axios.get(url, { timeout: 10000 });
        localHtml = resp.data;
      }
      const $local = $ || cheerio.load(localHtml);

      // Check: robots_indexing_issues
      const origin = new URL(url).origin;
        try{ const r = await axios.get(origin + '/robots.txt', {timeout:5000}); if(r.status===200 && r.data && r.data.length>10) { return { ok:true }; } }catch(e){}
        return { ok:false, severity:'Low', message:'Missing or unreachable robots.txt', fix:'Add robots.txt' };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
