// Facebook / Instagram Adapter - uses Facebook Graph API. For Instagram publishing, Instagram Business account required.
const axios = require('axios');

async function postToFacebookPage({pageId, accessToken, message}){
  if(!pageId || !accessToken) throw new Error('Missing pageId or page access token');
  const url = `https://graph.facebook.com/${pageId}/feed`;
  const resp = await axios.post(url, { message, access_token: accessToken });
  return resp.data;
}

// Instagram Content Publishing (simple image post) - requires IG Business Account ID and page token
async function postToInstagram({igUserId, accessToken, imageUrl, caption}){
  if(!igUserId || !accessToken) throw new Error('Missing IG user id or access token');
  // Step 1: create container
  const createUrl = `https://graph.facebook.com/${igUserId}/media`;
  const createResp = await axios.post(createUrl, { image_url: imageUrl, caption, access_token: accessToken });
  const containerId = createResp.data.id;
  // Step 2: publish
  const publishUrl = `https://graph.facebook.com/${igUserId}/media_publish`;
  const publishResp = await axios.post(publishUrl, { creation_id: containerId, access_token: accessToken });
  return publishResp.data;
}

module.exports = { postToFacebookPage, postToInstagram };
