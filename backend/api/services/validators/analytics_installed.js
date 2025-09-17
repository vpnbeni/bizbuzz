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

      // Check: analytics_installed
      if(/gtag\(|ga\(|googletagmanager|gtm.js/i.test(localHtml)) return { ok:true }; return { ok:false, severity:'Low', message:'Analytics not detected', fix:'Install GA4 or GTM as needed' };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
