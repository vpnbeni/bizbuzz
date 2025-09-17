// embeddings.js - wrapper to generate embeddings for text (OpenAI or other provider)
const axios = require("axios");
const db = require("../../db");

async function generateEmbedding(text, meta = {}) {
  if (!process.env.OPENAI_API_KEY) {
    // placeholder: store a simple hash-based vector for demo
    const vector = Buffer.from(text.slice(0, 200)).toString("base64");
    const insert = db.prepare(
      "INSERT INTO embeddings (domain, url, vector, created_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)"
    );
    insert.run(meta.domain || "", meta.url || "", vector);
    return vector;
  }
  // Real implementation would call OpenAI embeddings API
  // e.g., POST https://api.openai.com/v1/embeddings
  // For security, keep key in OPENAI_API_KEY
  throw new Error("OpenAI integration not configured in demo");
}

module.exports = { generateEmbedding };
