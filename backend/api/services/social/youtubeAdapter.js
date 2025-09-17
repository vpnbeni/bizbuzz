// YouTube Adapter (using Google APIs via googleapis package is recommended). This is a minimal upload example.
const {google} = require('googleapis');
const fs = require('fs');

async function uploadVideo({oauth2Client, title, description, filePath, privacyStatus='public'}){
  if(!oauth2Client) throw new Error('Missing OAuth2 client');
  const youtube = google.youtube({ version: 'v3', auth: oauth2Client });
  const res = await youtube.videos.insert({
    part: ['snippet','status'],
    requestBody: { snippet: { title, description }, status: { privacyStatus } },
    media: { body: fs.createReadStream(filePath) }
  });
  return res.data;
}

module.exports = { uploadVideo };
