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

      // Check: duplicate_title
      const title = $local('title').text().trim() || '';
        if(!title) return { ok:false, severity:'High', message:'Missing title tag', fix:'Add a unique title tag' };
        if(title.length < 10) return { ok:false, severity:'Low', message:'Very short title', fix:'Make title descriptive (50-60 chars recommended)' };
        if(title.length > 70) return { ok:false, severity:'Low', message:'Title too long', fix:'Shorten to 50-60 chars' };
        return { ok:true };

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
