// autoFixer.js - applies suggested fixes to connected CMS (WordPress example)
const db = require('../db');
const { updateWpPost } = require('./cmsConnector');

async function applyTitleFix(siteUrl, postId, newTitle, auth){
  // update post title via WP REST API
  const out = await updateWpPost(siteUrl, postId, { title: newTitle }, auth);
  const insert = db.prepare('INSERT INTO social_posts (platform, content, scheduled_time, posted) VALUES (?, ?, ?, ?)');
  insert.run('internal', `Applied title fix to ${postId}`, new Date().toISOString(), 1);
  return out;
}

module.exports = { applyTitleFix };
