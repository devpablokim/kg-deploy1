"use client";

import { useState } from "react";

interface PastLifeFacts {
  being: string;
  era: string;
  deathCause: string;
  achievement: string;
  remembrance: string;
}

interface ApiResponse {
  name: string;
  category: string;
  nuance: { label: string; emoji: string };
  facts: PastLifeFacts;
  story: string;
  error?: string;
}

const FACT_LABELS: { key: keyof PastLifeFacts; label: string }[] = [
  { key: "being", label: "전생의 직업 또는 존재" },
  { key: "era", label: "시대" },
  { key: "deathCause", label: "사인" },
  { key: "achievement", label: "전생의 업적" },
  { key: "remembrance", label: "사람들의 기억" },
];

export default function Home() {
  const [name, setName] = useState("");
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchPastLife() {
    const trimmed = name.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setResult(null);
    setError("");

    try {
      const res = await fetch("/api/past-life", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const data: ApiResponse = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "전생을 불러오지 못했어요.");
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했어요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>🔮 전생 봉봉</h1>
      <p className="subtitle">
        이름을 알려주세요.
        <br />
        150가지 전생 기록부에서 당신의 전생을 찾아,
        <br />
        매번 다른 뉘앙스로 들려드립니다.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchPastLife();
        }}
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="이름을 입력하세요 (예: 김파블로)"
          maxLength={30}
          autoFocus
        />
        <button type="submit" disabled={loading || !name.trim()}>
          {loading ? "집필 중..." : "전생 보기"}
        </button>
      </form>

      {loading && <p className="loading">🖋️ 봉봉 작가가 전생을 집필하는 중...</p>}
      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <div className="record-header">
            <span className="record-name">{result.name}</span> 님의 전생
            <span className="record-category">{result.category}</span>
            <span className="record-nuance">
              {result.nuance.emoji} {result.nuance.label}
            </span>
          </div>

          <p className="story">{result.story}</p>

          <details className="facts">
            <summary>📜 전생 기록부 원문 보기</summary>
            <ul>
              {FACT_LABELS.map(({ key, label }, i) => (
                <li key={key}>
                  <span className="fact-label">
                    {i + 1}. {label}
                  </span>
                  <span className="fact-value">{result.facts[key]}</span>
                </li>
              ))}
            </ul>
          </details>

          <button
            type="button"
            className="retry"
            onClick={fetchPastLife}
            disabled={loading}
          >
            🎲 같은 전생, 다른 뉘앙스로 다시 듣기
          </button>
        </div>
      )}
    </main>
  );
}
