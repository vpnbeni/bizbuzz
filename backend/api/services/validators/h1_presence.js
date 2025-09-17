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

      // Check: h1_presence
      const h1s = $local('h1'); if(h1s.length===0) return { ok:false, severity:'High', message:'No H1 found', fix:'Add one H1 per page' }; if(h1s.length>2) return { ok:false, severity:'Low', message:'Multiple H1s', fix:'Prefer single H1' }; return { ok:true };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
