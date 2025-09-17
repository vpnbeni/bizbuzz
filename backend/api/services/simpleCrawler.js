const axios = require('axios');
const cheerio = require('cheerio');
async function fetchPage(url) {
  try {
    const res = await axios.get(url, { timeout: 15000 });
    const html = res.data;
    const $ = cheerio.load(html);
    const title = $('title').text().trim();
    const meta_description = $('meta[name="description"]').attr('content') || '';
    const h1 = $('h1').first().text().trim() || '';
    const text = $('body').text();
    const word_count = text.split(/\s+/).filter(Boolean).length;
    return { url, title, meta_description, h1, word_count, raw_html: html };
  } catch (err) {
    console.error('fetch error', url, err.message);
    return { url, error: err.message };
  }
}
module.exports = { fetchPage };
