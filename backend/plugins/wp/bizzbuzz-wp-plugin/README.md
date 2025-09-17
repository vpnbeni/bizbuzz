  BizzBuzz WordPress Plugin (skeleton)

This plugin is a lightweight collector that sends anonymized audit data to BizzBuzz partner ingest API.

Install steps (developer):
- Place plugin under wp-content/plugins/bizzbuzz-wp-plugin
- Implement a scheduled wp-cron job to send JSON reports to https://YOUR_BIZZBUZZ_SERVER/api/partner/ingest
- Include options for site owner to opt-in and supply API key

Fields to send:
- domain
- top_pages (list of URLs and titles)
- basic audit summary (counts of issues)
- optional GSC summary (only if owner grants access via OAuth)

Privacy: Respect user consent and do not send PII.
