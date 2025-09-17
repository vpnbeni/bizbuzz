const axios = require("axios");
const cheerio = require("cheerio");
const db = require("../db");

async function fetchPage(url) {
  try {
    const res = await axios.get(url, { timeout: 20000, maxRedirects: 10 });
    return {
      url,
      html: res.data,
      finalUrl: res.request.res.responseUrl || url,
      status: res.status,
    };
  } catch (e) {
    return { url, error: e.message };
  }
}

async function runAudit(domain, urls) {
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO audits (domain, status) VALUES (?,?)",
      [domain, "running"],
      function (err) {
        if (err) return reject(err);

        const auditId = this.lastID;
        const results = [];

        // Process each URL
        Promise.all(
          urls.map(async (url) => {
            const page = await fetchPage(url);
            if (page.error) {
              return { url, error: page.error };
            }

            const $ = cheerio.load(page.html);
            const analysis = {
              url,
              title: $("title").text().trim() || "No title",
              metaDescription:
                $('meta[name="description"]').attr("content") ||
                "No meta description",
              h1: $("h1").first().text().trim() || "No H1",
              wordCount: $("body").text().split(/\s+/).filter(Boolean).length,
              images: $("img").length,
              imagesWithoutAlt: $("img:not([alt])").length,
              internalLinks: $('a[href^="/"], a[href*="' + domain + '"]')
                .length,
              externalLinks: $('a[href^="http"]:not([href*="' + domain + '"])')
                .length,
            };

            // Store basic issues
            const issues = [];
            if (!analysis.title)
              issues.push({
                type: "title",
                severity: "High",
                message: "Missing title tag",
              });
            if (!analysis.metaDescription)
              issues.push({
                type: "meta",
                severity: "Medium",
                message: "Missing meta description",
              });
            if (!analysis.h1)
              issues.push({
                type: "h1",
                severity: "Medium",
                message: "Missing H1 tag",
              });
            if (analysis.imagesWithoutAlt > 0)
              issues.push({
                type: "alt",
                severity: "Medium",
                message: `${analysis.imagesWithoutAlt} images missing alt text`,
              });

            // Store issues in database
            issues.forEach((issue) => {
              db.run(
                "INSERT INTO audit_issues (audit_id, url, check_key, severity, message, fix) VALUES (?, ?, ?, ?, ?, ?)",
                [
                  auditId,
                  url,
                  issue.type,
                  issue.severity,
                  issue.message,
                  "Fix manually",
                ],
                (err) => {
                  if (err) console.error("Error storing issue:", err);
                }
              );
            });

            return { ...analysis, issues };
          })
        )
          .then((results) => {
            // Update audit status
            db.run(
              "UPDATE audits SET status = ?, finished_at = CURRENT_TIMESTAMP WHERE id = ?",
              ["finished", auditId],
              (err) => {
                if (err) return reject(err);
                resolve({
                  auditId,
                  results,
                  domain,
                  urlsProcessed: urls.length,
                });
              }
            );
          })
          .catch(reject);
      }
    );
  });
}
module.exports = { runAudit };
