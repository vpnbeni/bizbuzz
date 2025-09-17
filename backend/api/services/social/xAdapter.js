// X (Twitter) Adapter - posting using OAuth 2.0 Bearer + OAuth 1.0a option or app tokens
const axios = require('axios');

async function postTweet({text, mediaIds, oauthBearer}){
  if(!oauthBearer) throw new Error('Missing X OAuth Bearer token');
  const url = 'https://api.twitter.com/2/tweets';
  const body = { text };
  if(mediaIds && mediaIds.length) body.media = { media_ids: mediaIds };
  const resp = await axios.post(url, body, { headers: { Authorization: `Bearer ${oauthBearer}`, 'Content-Type':'application/json' } });
  return resp.data;
}

module.exports = { postTweet };
