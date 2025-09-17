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

      // Check: broken_links_check
      const links = []; $local('a').each((i,el)=>{ const href = $local(el).attr('href')||''; if(href && !href.startsWith('mailto:') && !href.startsWith('javascript:')) links.push(href); } ); let broken=0; for(const l of links.slice(0,50)){ try{ const full = l.startsWith('http')? l : new URL(l, url).href; const r = await axios.head(full, { timeout:5000, validateStatus: null }); if(r.status >=400) broken++; }catch(e){ broken++; } } if(broken>0) return { ok:false, severity:'Medium', message: broken+' broken links found', fix:'Fix or remove broken links' }; return { ok:true };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
