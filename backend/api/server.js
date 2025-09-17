const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const db = require("./db");
const { fetchPage } = require("./services/simpleCrawler");
const { fetchDomainAge } = require("./services/whois");
const { fetchGSC } = require("./services/gsc");
const { fetchGA4 } = require("./services/ga4");
const { fetchTrends } = require("./services/trends");
const { fetchSERP } = require("./services/serp");
const { storeMention } = require("./services/brandRadar");
const app = express();
app.use(cors());
app.use(bodyParser.json());
app.post("/api/crawl", async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: "url required" });

  db.run(
    "INSERT INTO crawls (url, status) VALUES (?, ?)",
    [url, "running"],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      const crawlId = this.lastID;

      fetchPage(url)
        .then((page) => {
          db.run(
            "INSERT INTO pages (crawl_id, url, title, meta_description, h1, word_count, raw_html) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [
              crawlId,
              page.url,
              page.title || "",
              page.meta_description || "",
              page.h1 || "",
              page.word_count || 0,
              page.raw_html || "",
            ],
            function (err) {
              if (err) return res.status(500).json({ error: err.message });

              db.run(
                "UPDATE crawls SET status = ? WHERE id = ?",
                ["finished", crawlId],
                function (err) {
                  if (err) return res.status(500).json({ error: err.message });
                  res.json({ crawlId, page });
                }
              );
            }
          );
        })
        .catch((err) => {
          res.status(500).json({ error: err.message });
        });
    }
  );
});
app.post("/api/audit", async (req, res) => {
  const { domain, urls } = req.body;
  if (!domain || !urls || !Array.isArray(urls))
    return res.status(400).json({ error: "domain and urls[] required" });
  try {
    const { runAudit } = require("./services/auditRunner");
    const out = await runAudit(domain, urls);
    res.json(out);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
const port = process.env.PORT_API || 4000;
app.listen(port, () => console.log("API listening on", port));

// AI-first endpoints
const { probe } = require("./services/serpProbe");
const { computeGap } = require("./services/ai/semanticCompare");
const { predictLift } = require("./services/predictor");

app.post("/api/serp/probe", async (req, res) => {
  const { keyword, geo } = req.body;
  const out = await probe(keyword, geo);
  res.json(out);
});

app.post("/api/ai/brief", async (req, res) => {
  const { keyword, url, pageText, snippets } = req.body;
  try {
    const out = await computeGap(keyword, pageText || "", snippets || []);
    res.json(out);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/predict", async (req, res) => {
  const { keyword, url } = req.body;
  try {
    const out = await predictLift(keyword, url);
    res.json(out);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/cms/apply-title", async (req, res) => {
  const { site, postId, title, auth } = req.body;
  try {
    const { applyTitleFix } = require("./services/autoFixer");
    const out = await applyTitleFix(site, postId, title, auth);
    res.json(out);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Social posts endpoints
app.post("/api/social/schedule", async (req, res) => {
  const { platforms, text, scheduled_time, meta } = req.body; // meta can include tokens or platform params
  try {
    const content = JSON.stringify({ platforms, text, meta, ...meta });
    db.run(
      "INSERT INTO social_posts (platform, content, scheduled_time, posted) VALUES (?, ?, ?, ?)",
      ["multi", content, scheduled_time || new Date().toISOString(), 0],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID });
      }
    );
    res.json({ id: info.lastInsertRowid });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/social/list", (req, res) => {
  db.all(
    "SELECT * FROM social_posts ORDER BY scheduled_time DESC",
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.post("/api/social/run", async (req, res) => {
  try {
    const { runOnce } = require("./services/social/socialScheduler");
    await runOnce();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// --- OAuth flows for social platforms ---
const querystring = require("querystring");

// Rate limiter for auth endpoints
const rateLimit = require("express-rate-limit");
const authLimiter = rateLimit({ windowMs: 60 * 1000, max: 30 });
app.use("/auth/", authLimiter);

// LinkedIn OAuth
app.get("/auth/linkedin", (req, res) => {
  const state = Math.random().toString(36).slice(2);
  const params = querystring.stringify({
    response_type: "code",
    client_id: process.env.LINKEDIN_CLIENT_ID,
    redirect_uri: process.env.LINKEDIN_REDIRECT_URI,
    state,
    scope: "r_liteprofile w_member_social",
  });
  res.redirect("https://www.linkedin.com/oauth/v2/authorization?" + params);
});

app.get("/auth/linkedin/callback", async (req, res) => {
  const { code } = req.query;
  try {
    const axios = require("axios");
    const tokenResp = await axios.post(
      "https://www.linkedin.com/oauth/v2/accessToken",
      querystring.stringify({
        grant_type: "authorization_code",
        code,
        redirect_uri: process.env.LINKEDIN_REDIRECT_URI,
        client_id: process.env.LINKEDIN_CLIENT_ID,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET,
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );
    const { access_token, expires_in } = tokenResp.data;
    const { upsertToken } = require("./services/social/tokenStore");
    upsertToken(
      "linkedin",
      "me",
      access_token,
      null,
      "w_member_social",
      new Date(Date.now() + expires_in * 1000).toISOString()
    );
    res.send("LinkedIn connected. You can close this window.");
  } catch (e) {
    res.status(500).send("Error during LinkedIn OAuth: " + e.message);
  }
});

// Facebook OAuth
app.get("/auth/facebook", (req, res) => {
  const params = querystring.stringify({
    client_id: process.env.FB_APP_ID,
    redirect_uri: process.env.FB_REDIRECT_URI,
    state: "fb",
    scope:
      "pages_manage_posts,pages_read_engagement,pages_read_user_content,pages_manage_engagement,pages_show_list,publish_video,publish_to_groups",
  });
  res.redirect("https://www.facebook.com/v15.0/dialog/oauth?" + params);
});
app.get("/auth/facebook/callback", async (req, res) => {
  const { code } = req.query;
  try {
    const axios = require("axios");
    const tokenResp = await axios.get(
      "https://graph.facebook.com/v15.0/oauth/access_token",
      {
        params: {
          client_id: process.env.FB_APP_ID,
          redirect_uri: process.env.FB_REDIRECT_URI,
          client_secret: process.env.FB_APP_SECRET,
          code,
        },
      }
    );
    const { access_token, expires_in } = tokenResp.data;
    const { upsertToken } = require("./services/social/tokenStore");
    upsertToken(
      "facebook",
      "me",
      access_token,
      null,
      "",
      new Date(Date.now() + expires_in * 1000).toISOString()
    );
    res.send("Facebook connected.");
  } catch (e) {
    res.status(500).send("FB auth error: " + e.message);
  }
});

// Google OAuth (for YouTube)
app.get("/auth/google", (req, res) => {
  const params = querystring.stringify({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope:
      "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/userinfo.email",
    access_type: "offline",
    prompt: "consent",
  });
  res.redirect("https://accounts.google.com/o/oauth2/v2/auth?" + params);
});
app.get("/auth/google/callback", async (req, res) => {
  const { code } = req.query;
  try {
    const axios = require("axios");
    const tokenResp = await axios.post(
      "https://oauth2.googleapis.com/token",
      querystring.stringify({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code",
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );
    const tok = tokenResp.data;
    const { upsertToken } = require("./services/social/tokenStore");
    upsertToken(
      "google",
      tok.id_token || "me",
      tok.access_token,
      tok.refresh_token,
      "",
      new Date(Date.now() + (tok.expires_in || 3600) * 1000).toISOString()
    );
    res.send("Google connected.");
  } catch (e) {
    res.status(500).send("Google auth error: " + e.message);
  }
});

// Webhook endpoint (social callbacks)
app.post("/webhooks/social/:provider", bodyParser.json(), (req, res) => {
  const provider = req.params.provider;
  // basic handling: log event and store in a table (not implemented fully)
  console.log("Webhook from", provider, req.body);
  res.json({ ok: true });
});

// Partner ingest endpoint - accept anonymized data from plugins/partners
app.post("/api/partner/ingest", bodyParser.json(), (req, res) => {
  try {
    const payload = req.body;
    db.run(
      "INSERT INTO partner_ingest (partner_name, payload_json) VALUES (?, ?)",
      [payload.partner || "unknown", JSON.stringify(payload)],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ ok: true });
      }
    );
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
