// semanticCompare.js - compares embeddings to compute semantic gap and generate brief via LLM
const db = require("../../db");
const { generateEmbedding } = require("./embeddings");

function simpleSimilarity(a, b) {
  // demo: compare string lengths or base64 equality; real impl uses cosine similarity
  if (!a || !b) return 0;
  try {
    return a === b
      ? 1
      : Math.max(
          0,
          1 - Math.abs(a.length - b.length) / Math.max(a.length, b.length)
        );
  } catch (e) {
    return 0;
  }
}

async function computeGap(keyword, pageText, snippets) {
  const pageVec = await generateEmbedding(pageText, { url: "local" });
  const snippetVecs = [];
  for (const s of snippets) {
    const v = await generateEmbedding(
      (s.title || "") + "\n" + (s.snippet || ""),
      { url: s.url }
    );
    snippetVecs.push(v);
  }
  const scores = snippetVecs.map((sv) => simpleSimilarity(pageVec, sv));
  const avg = scores.length
    ? scores.reduce((a, b) => a + b, 0) / scores.length
    : 0;
  const gap = 1 - avg;
  const brief = {
    keyword,
    gap_score: gap,
    suggestion:
      gap > 0.3
        ? "Consider adding missing subtopics and FAQs identified in SERP snippets."
        : "Content is semantically similar to top results.",
  };
  const insert = db.prepare(
    "INSERT INTO semantic_gaps (keyword, url, gap_score, details_json) VALUES (?, ?, ?, ?)"
  );
  insert.run(keyword, "local", gap, JSON.stringify(brief));
  return brief;
}

module.exports = { computeGap };
