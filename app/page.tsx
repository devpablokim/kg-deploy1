"use client";

import { useState } from "react";

interface PastLifeRecord {
  being: string;
  era: string;
  deathCause: string;
  achievement: string;
  remembrance: string;
}

interface ApiResponse {
  name: string;
  record: PastLifeRecord;
  category: string;
  error?: string;
}

const FIELD_LABELS: { key: keyof PastLifeRecord; label: string; icon: string }[] = [
  { key: "being", label: "전생의 직업 또는 존재", icon: "🧬" },
  { key: "era", label: "시대", icon: "🕰️" },
  { key: "deathCause", label: "사인", icon: "🕯️" },
  { key: "achievement", label: "전생의 업적", icon: "🏆" },
  { key: "remembrance", label: "사람들은 전생의 나를 어떻게 기억하는가", icon: "💫" },
];

export default function Home() {
  const [name, setName] = useState("");
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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
        150가지 전생 기록부에서 당신의 전생을 찾아드립니다.
      </p>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="이름을 입력하세요 (예: 김파블로)"
          maxLength={30}
          autoFocus
        />
        <button type="submit" disabled={loading || !name.trim()}>
          {loading ? "점치는 중..." : "전생 보기"}
        </button>
      </form>

      {loading && <p className="loading">🕯️ 전생 기록부를 펼치는 중...</p>}
      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <div className="record-header">
            <span className="record-name">{result.name}</span> 님의 전생 기록
            <span className="record-category">{result.category}</span>
          </div>
          <ol className="record-list">
            {FIELD_LABELS.map(({ key, label, icon }, i) => (
              <li key={key} className="record-item">
                <div className="record-label">
                  {i + 1}. {icon} {label}
                </div>
                <div className="record-value">{result.record[key]}</div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </main>
  );
}
