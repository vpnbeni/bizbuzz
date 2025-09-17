import { useState } from "react";
export default function Home() {
  const [domain, setDomain] = useState("");
  const [urls, setUrls] = useState("");
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function run() {
    if (!domain || !urls.trim()) {
      setError("Please enter both domain and URLs");
      return;
    }

    setLoading(true);
    setError(null);
    setRes(null);

    try {
      const list = urls
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const r = await fetch("http://localhost:4000/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, urls: list }),
      });

      if (!r.ok) {
        throw new Error(`HTTP ${r.status}: ${r.statusText}`);
      }

      const j = await r.json();
      setRes(j);
    } catch (err) {
      setError(err.message);
      console.error("Audit error:", err);
    } finally {
      setLoading(false);
    }
  }
  return (
    <div style={{ padding: 20 }}>
      <h1>BizzBuzz — Audit Runner</h1>
      <div style={{ marginBottom: 15 }}>
        <label
          style={{ display: "block", marginBottom: 5, fontWeight: "bold" }}
        >
          Domain to audit:
        </label>
        <input
          style={{
            width: 400,
            padding: 8,
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
          placeholder="example.com (without https://)"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
        />
        <div style={{ fontSize: "12px", color: "#666", marginTop: 3 }}>
          Enter just the domain name, e.g., "basecamp.com"
        </div>
      </div>

      <div style={{ marginBottom: 15 }}>
        <label
          style={{ display: "block", marginBottom: 5, fontWeight: "bold" }}
        >
          URLs to audit:
        </label>
        <textarea
          rows={6}
          style={{
            width: 600,
            padding: 8,
            border: "1px solid #ccc",
            borderRadius: "4px",
          }}
          placeholder={`https://basecamp.com/
https://basecamp.com/about
https://basecamp.com/pricing
https://basecamp.com/features`}
          value={urls}
          onChange={(e) => setUrls(e.target.value)}
        />
        <div style={{ fontSize: "12px", color: "#666", marginTop: 3 }}>
          Enter full URLs, one per line. Each URL should start with http:// or
          https://
        </div>
      </div>
      <button
        onClick={run}
        disabled={loading}
        style={{
          padding: "10px 20px",
          backgroundColor: loading ? "#ccc" : "#007bff",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Running Audit..." : "Run Audit"}
      </button>

      {loading && (
        <div
          style={{
            marginTop: 20,
            padding: 10,
            backgroundColor: "#f0f8ff",
            border: "1px solid #007bff",
            borderRadius: "4px",
          }}
        >
          <strong>🔍 Audit in Progress...</strong>
          <p>
            Analyzing your pages for SEO issues. This may take a few moments.
          </p>
        </div>
      )}

      {error && (
        <div
          style={{
            marginTop: 20,
            padding: 10,
            backgroundColor: "#ffe6e6",
            border: "1px solid #ff0000",
            borderRadius: "4px",
          }}
        >
          <strong>❌ Error:</strong> {error}
        </div>
      )}

      {res && (
        <div style={{ marginTop: 20 }}>
          <h3>📊 Audit Results</h3>
          <pre
            style={{
              backgroundColor: "#f5f5f5",
              padding: 15,
              borderRadius: "4px",
              overflow: "auto",
            }}
          >
            {JSON.stringify(res, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
