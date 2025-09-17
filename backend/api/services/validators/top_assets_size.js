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

      // Check: top_assets_size
      const assets = []; $local('img').each((i,el)=> assets.push($local(el).attr('src'))); let large=0; for(const a of assets){ if(!a) continue; try{ const full = a.startsWith('http')? a : new URL(a, url).href; const h = await axios.head(full,{timeout:5000}); const len = Number(h.headers.get('content-length')||h.headers.get('content-length')||0); if(len>200000) large++; }catch(e){} } if(large>5) return { ok:false, severity:'Medium', message: large+' large assets', fix:'Optimize assets' }; return { ok:true };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
