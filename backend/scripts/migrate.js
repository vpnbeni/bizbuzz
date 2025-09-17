const db = require("../api/db");

// Since we're using sqlite3 instead of better-sqlite3, we need to use serialize and run
db.serialize(() => {
  // Main tables
  const tables = [
    `CREATE TABLE IF NOT EXISTS crawls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT,
      status TEXT,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      crawl_id INTEGER,
      url TEXT,
      title TEXT,
      meta_description TEXT,
      h1 TEXT,
      word_count INTEGER,
      raw_html TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS serp_rankings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT,
      keyword TEXT,
      position INTEGER,
      date DATE DEFAULT CURRENT_DATE
    )`,
    `CREATE TABLE IF NOT EXISTS competitors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      main_domain TEXT,
      competitor_domain TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS domain_info (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT,
      domain_age_days INTEGER,
      checked_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS traffic_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT,
      date DATE,
      sessions INTEGER,
      pageviews INTEGER,
      source TEXT,
      medium TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS gsc_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT,
      date DATE,
      clicks INTEGER,
      impressions INTEGER,
      ctr REAL,
      position REAL
    )`,
    `CREATE TABLE IF NOT EXISTS broken_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT,
      url TEXT,
      status_code INTEGER,
      checked_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS trends_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      keyword TEXT,
      location TEXT,
      date DATE,
      interest_score INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS keyword_volume (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      keyword TEXT,
      location TEXT,
      date DATE,
      search_volume INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS brand_radar_mentions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brand_name TEXT,
      platform TEXT,
      mention_text TEXT,
      mention_url TEXT,
      mention_date DATETIME,
      sentiment TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS social_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT,
      content TEXT,
      scheduled_time DATETIME,
      posted BOOLEAN DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS audits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      finished_at DATETIME,
      status TEXT,
      score INTEGER
    )`,
    `CREATE TABLE IF NOT EXISTS audit_issues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      audit_id INTEGER,
      url TEXT,
      check_key TEXT,
      severity TEXT,
      message TEXT,
      fix TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS lighthouse_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      audit_id INTEGER,
      url TEXT,
      device TEXT,
      report_json TEXT,
      run_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS ppc_ads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT,
      provider TEXT,
      ad_text TEXT,
      ad_url TEXT,
      impressions_est INTEGER,
      cpc_est REAL,
      fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS social_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider TEXT,
      account_id TEXT,
      access_token TEXT,
      refresh_token TEXT,
      scope TEXT,
      expires_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS wayback_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT,
      url TEXT,
      archived_at DATETIME,
      raw_html TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS plugin_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT,
      domain TEXT,
      report_json TEXT,
      received_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS partner_ingest (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      partner_name TEXT,
      payload_json TEXT,
      received_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS crawler_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT,
      priority INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      scheduled_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
  ];

  tables.forEach((sql) => {
    db.run(sql, (err) => {
      if (err) {
        console.error("Error creating table:", err);
      }
    });
  });

  console.log("migrations applied");
});
