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

      // Check: tls_certificate
      try{ const host = new URL(url).hostname; const tls = require('tls'); return await new Promise((resolve)=>{ const sock = tls.connect(443, host, { servername: host, timeout:5000 }, ()=>{ const cert = sock.getPeerCertificate(); if(!cert || !cert.valid_to) return resolve({ ok:false, severity:'High', message:'Invalid TLS certificate' }); const expires = new Date(cert.valid_to); const daysLeft = Math.floor((expires - Date.now())/(1000*60*60*24)); if(daysLeft < 7) return resolve({ ok:false, severity:'High', message:'TLS cert expiring soon', fix:'Renew cert' }); resolve({ ok:true }); }); sock.on('error', ()=>resolve({ ok:false, severity:'High', message:'TLS connection failed'})); }); }catch(e){ return { ok:false }; }

    } catch (e) {
      return { ok: false, severity: 'Low', message: 'Validator error: ' + e.message };
    }
  }
};
