# Implementation Guide

This monorepo contains backend and frontend scaffolding. To turn into production:
- Replace sqlite with Postgres
- Add Redis + Bull for workers
- Run Lighthouse in container workers
- Add SERP API keys and proxies
- Secure credentials in secret manager
- Add CI/CD and monitoring



# AI-First Features & CMS Integration

This final build includes:
- Embeddings pipeline (backend/api/services/ai/embeddings.js)
- Targeted SERP probing (backend/api/services/serpProbe.js)
- Semantic comparison and brief generation (backend/api/services/ai/semanticCompare.js)
- Simple heuristic predictor (backend/api/services/predictor.js)
- CMS connector and auto-fixer for WordPress (backend/api/services/cmsConnector.js, autoFixer.js)

## How to use
1. Configure OPENAI_API_KEY (optional) and SERP_API_KEY (optional) in .env
2. Start the app and visit /ai-opportunity to probe keywords
3. Use /cms-fix to apply simple fixes to WordPress sites using Application Passwords or Basic Auth (only for demo)

Security: Use application passwords and secure storage for credentials. Obey robots.txt and legal constraints when crawling external domains.


# Social Platform Integration Setup

To enable posting to platforms you must provide credentials/tokens for each provider.

X/Twitter:
- Provide X OAuth2 Bearer token or app access token in env: X_BEARER_TOKEN or include in post meta.

Facebook/Instagram:
- Create Facebook App, obtain Page Access Token with publish_pages permissions. Provide FB_PAGE_TOKEN or include in post meta.
- For Instagram publishing, IG Business Account and connected FB Page are required. Use IG user id and page token.

LinkedIn:
- Use OAuth2 to obtain an access token for the member or organization URN. Store token in env or DB and provide author URN when posting.

YouTube:
- Uploads require OAuth2 client; use googleapis and OAuth2 flow. The adapter expects an oauth2Client object (not serialized in DB).

Scheduling:
- Use /api/social/schedule to schedule posts; run /api/social/run to execute scheduled posts (or wire a cron to call it regularly).

Security:
- Store tokens in Secrets Manager in production, do not commit tokens to repo.


# OAuth, Retries, Rate-limiting & Error Reporting

## OAuth
- Configure the following env vars for each provider:
  - LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, LINKEDIN_REDIRECT_URI
  - FB_APP_ID, FB_APP_SECRET, FB_REDIRECT_URI
  - GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI
- Use /auth/linkedin, /auth/facebook, /auth/google to start the OAuth flow.
- Tokens are stored in `social_tokens` table.

## Retries & Backoff
- Scheduler will retry failed posts with exponential backoff. Attempts and last_error stored in `social_posts` table.

## Rate-limiting
- Global and auth-specific rate-limiting is enabled using express-rate-limit.

## Error Reporting
- Use POST /api/report/error to send client-side errors or webhook events for logging.


# Data Bootstrapping Modules (added in final ZIP)

Modules added:
- backend/api/services/wayback.js -> fetch historical snapshots from Wayback Machine
- backend/api/services/predictiveScheduler.js -> schedule crawl jobs prioritized by AI heuristics
- backend/api/services/serpVolatility.js -> compute volatility score for keywords
- backend/api/services/ai/linkValueModel.js -> heuristic backlink scoring
- backend/plugins/wp/bizzbuzz-wp-plugin -> WP plugin skeleton to collect anonymized reports
- /api/partner/ingest -> endpoint for partners/plugins to send aggregated data

How these help:
- Wayback snapshots provide historical content for backfill
- Partner plugin crowdsources audits & GSC snippets with user permission
- Predictive scheduler focuses crawling budget where it matters
- Volatility detector helps prioritize SERP probing
- Link score provides quick heuristic for backlink value

Next steps for full implementation:
- Implement ML training pipelines for linkValueModel and rank prediction
- Build analytics to merge archived, partner, and live crawl data into a unified index
- Launch WP plugin beta to onboard partners and agencies
