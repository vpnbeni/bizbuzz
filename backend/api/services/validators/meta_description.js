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

      // Check: meta_description
      const desc = $local('meta[name="description"]').attr('content') || '';
        if(!desc) return { ok:false, severity:'Medium', message:'Missing meta description', fix:'Add unique meta description (120-160 chars)' };
        if(desc.length < 50) return { ok:false, severity:'Low', message:'Meta description short', fix:'Use 120-160 chars' };
        if(desc.length > 320) return { ok:false, severity:'Low', message:'Meta description too long', fix:'Shorten to 120-160 chars' };
        return { ok:true };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
