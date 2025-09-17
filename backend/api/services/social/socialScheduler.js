// socialScheduler.js - reads scheduled posts from DB and attempts to post them.
const db = require('../db');
const { postTweet } = require('./social/xAdapter');
const { postToFacebookPage, postToInstagram } = require('./social/facebookAdapter');
const { postShare } = require('./social/linkedinAdapter');
const { uploadVideo } = require('./social/youtubeAdapter');

async function runOnce(){
  const maxRetries = 5;
  const sleep = (ms)=> new Promise(r=>setTimeout(r,ms));

  const rows = db.prepare('SELECT * FROM social_posts WHERE posted = 0 AND scheduled_time <= datetime("now")').all();
  for(const r of rows){
      let attempts = r.attempts || 0;
      let lastError = null;
    try{
      const payload = JSON.parse(r.content);
      const platforms = payload.platforms || [];
      let results = {};
      for(const p of platforms){
        if(p === 'x'){
          const out = await postTweet({ text: payload.text, oauthBearer: process.env.X_BEARER_TOKEN || payload.x_token });
          results.x = out;
        } else if(p === 'facebook'){
          const out = await postToFacebookPage({ pageId: payload.facebook_page_id, accessToken: process.env.FB_PAGE_TOKEN || payload.facebook_page_token, message: payload.text });
          results.facebook = out;
        } else if(p === 'instagram'){
          const out = await postToInstagram({ igUserId: payload.ig_user_id, accessToken: process.env.FB_PAGE_TOKEN || payload.facebook_page_token, imageUrl: payload.image_url, caption: payload.text });
          results.instagram = out;
        } else if(p === 'linkedin'){
          const out = await postShare({ authorUrn: payload.linkedin_author_urn, text: payload.text, accessToken: process.env.LINKEDIN_TOKEN || payload.linkedin_token });
          results.linkedin = out;
        } else if(p === 'youtube'){
          // Note: for youtube we expect oauth2Client info in payload or env; uploading requires file access
          results.youtube = { warning: 'YouTube upload requires oauth2 client and file path' };
        }
      }
      db.prepare('UPDATE social_posts SET posted = 1, attempts = ?, last_error = NULL, response_json = ? WHERE id = ?').run(attempts+1, JSON.stringify(results), r.id);
      console.log('Posted social post', r.id, results);
    }catch(e){
      console.error('Failed to post social post', r.id, e.message);
    }
  }
}

module.exports = { runOnce };
