const db = require('../db');
function upsertToken(provider, accountId, accessToken, refreshToken, scope, expiresAt){
  const existing = db.prepare('SELECT id FROM social_tokens WHERE provider = ? AND account_id = ?').get(provider, accountId);
  if(existing){
    db.prepare('UPDATE social_tokens SET access_token = ?, refresh_token = ?, scope = ?, expires_at = ?, created_at = datetime("now") WHERE id = ?').run(accessToken, refreshToken, scope, expiresAt, existing.id);
    return existing.id;
  }else{
    const info = db.prepare('INSERT INTO social_tokens (provider, account_id, access_token, refresh_token, scope, expires_at) VALUES (?, ?, ?, ?, ?, ?)').run(provider, accountId, accessToken, refreshToken, scope, expiresAt);
    return info.lastInsertRowid;
  }
}
function getToken(provider, accountId){
  return db.prepare('SELECT * FROM social_tokens WHERE provider = ? AND account_id = ?').get(provider, accountId);
}
module.exports = { upsertToken, getToken };
