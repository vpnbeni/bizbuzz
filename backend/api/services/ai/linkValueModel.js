// linkValueModel.js - heuristic to score backlinks for predicted ranking contribution
// For production, replace with ML model trained on historical data.
function scoreLink(backlink){
  // backlink: {refDomainAuth, anchorTextQuality, relevancyScore, follow}
  const da = backlink.refDomainAuth || 10;
  const rel = backlink.relevancyScore || 0.5;
  const anchor = backlink.anchorTextQuality || 0.5;
  const follow = backlink.follow ? 1 : 0.5;
  const score = (Math.log10(Math.max(1, da)) * 0.4) + (rel * 0.4) + (anchor * 0.1) + (follow * 0.1);
  return Math.max(0, Math.min(1, score/10));
}
module.exports = { scoreLink };
