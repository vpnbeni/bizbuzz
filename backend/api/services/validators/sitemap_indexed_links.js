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

      // Check: sitemap_indexed_links
      const origin = new URL(url).origin;
        const candidates = ['/sitemap.xml','/sitemap_index.xml'];
        for(const c of candidates){ try{ const r = await axios.get(origin + c, {timeout:5000}); if(r.status===200) return { ok:true }; }catch(e){} }
        return { ok:false, severity:'Low', message:'No sitemap.xml found', fix:'Generate sitemap.xml and submit to GSC' };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
