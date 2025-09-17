// cmsConnector.js - simple WordPress (and generic CMS) connector using REST APIs.
const axios = require('axios');

async function updateWpPost(siteUrl, postId, data, auth){
  // auth: { user, pass } for Basic Auth or application password
  const url = siteUrl.replace(/\/$/, '') + `/wp-json/wp/v2/posts/${postId}`;
  const headers = {};
  if(auth && auth.user && auth.pass){
    const token = Buffer.from(`${auth.user}:${auth.pass}`).toString('base64');
    headers['Authorization'] = `Basic ${token}`;
  }
  const resp = await axios.post(url, data, { headers });
  return resp.data;
}

module.exports = { updateWpPost };
