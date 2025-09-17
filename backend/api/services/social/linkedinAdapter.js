// LinkedIn Adapter - simple share on behalf of authenticated organization or member
const axios = require('axios');

async function postShare({authorUrn, text, accessToken}){
  if(!accessToken) throw new Error('Missing LinkedIn access token');
  const payload = {
    author: authorUrn, // 'urn:li:person:xxxx' or 'urn:li:organization:xxxxx'
    lifecycleState: 'PUBLISHED',
    specificContent: { 'com.linkedin.ugc.ShareContent': { shareCommentary: { text }, shareMediaCategory: 'NONE' } },
    visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' }
  };
  const resp = await axios.post('https://api.linkedin.com/v2/ugcPosts', payload, { headers: { Authorization: `Bearer ${accessToken}`, 'X-Restli-Protocol-Version':'2.0.0', 'Content-Type':'application/json' } });
  return resp.data;
}

module.exports = { postShare };
