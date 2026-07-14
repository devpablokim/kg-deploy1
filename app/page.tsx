"use client";

import { useState } from "react";

export default function Home() {
  const [name, setName] = useState("");
  const [story, setStory] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setStory("");
    setError("");

    try {
      const res = await fetch("/api/past-life", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "전생을 불러오지 못했어요.");
      }
      setStory(data.story);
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
        수정 구슬이 당신의 전생을 들려드립니다.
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

      {loading && <p className="loading">🕯️ 수정 구슬을 들여다보는 중...</p>}
      {error && <p className="error">{error}</p>}
      {story && <div className="result">{story}</div>}
    </main>
  );
}
