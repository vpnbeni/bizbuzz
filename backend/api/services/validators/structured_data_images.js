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

      // Check: structured_data_images
      let missing=0; $local('img').each((i,el)=>{ const alt = $local(el).attr('alt')||''; if(alt.trim()==='') missing++; }); if(missing>0) return { ok:false, severity:'Low', message: missing+' images missing alt', fix:'Add descriptive alt attributes' }; return { ok:true };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
