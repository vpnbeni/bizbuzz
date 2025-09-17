const { execFile } = require('child_process');
module.exports = {
  runLighthouse: async (url) => {
    // Placeholder: run Lighthouse CLI in prod and parse JSON output.
    return { metrics: { LCP: 2500, CLS: 0.1, INP: 100 }, audits: {} };
  }
};
