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

      // Check: thin_content
      const text = $local('body').text().replace(/\s+/g,' ').trim(); const words = text.split(' ').filter(Boolean).length; if(words < 150) return { ok:false, severity:'Medium', message:'Thin content (<150 words)', fix:'Increase content depth' }; return { ok:true };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
