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

      // Check: non_www_redirect
      try{ const r = await axios.get(url, { maxRedirects: 10, validateStatus: null, timeout:10000 }); const redirects = r.request._redirectable ? r.request._redirectable._redirectCount : 0; if(redirects>2) return { ok:false, severity:'Medium', message:'Redirect chain >2', fix:'Shorten redirect chain' }; return { ok:true }; }catch(e){ return { ok:false, severity:'Low', message:'Redirect check failed' }; }

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
