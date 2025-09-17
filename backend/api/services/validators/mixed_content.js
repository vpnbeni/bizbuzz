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

      // Check: mixed_content
      if(/src=\"http:\/\//i.test(localHtml) || /href=\"http:\/\//i.test(localHtml)) return { ok:false, severity:'High', message:'Mixed content assets found', fix:'Serve assets over HTTPS' }; return { ok:true };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
