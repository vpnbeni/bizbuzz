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

      // Check: ads_extensions_presence
      /* PPC checks require third-party APIs (SerpApi/Google Ads). This check verifies presence of ad-related markup or ad links. */ if(/adsbygoogle|doubleclick.net|googlesyndication/i.test(localHtml)) return { ok:true }; return { ok:false, severity:'Low', message:'No ad markers found; use PPC adapter for full checks', fix:'Connect PPC adapter' };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
