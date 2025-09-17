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

      // Check: structured_data_errors
      const hasJson = /<script\s+type=\"application\/ld\+json\">/i.test(localHtml); if(!hasJson) return { ok:false, severity:'Low', message:'No JSON-LD found', fix:'Add JSON-LD structured data' }; return { ok:true };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
