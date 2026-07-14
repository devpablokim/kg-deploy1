import OpenAI from "openai";
import { NextResponse } from "next/server";
import { pickPastLife, type PastLifeEntry } from "@/lib/past-lives";

export const maxDuration = 60;

// 감동 → 병맛 스펙트럼. 매 요청마다 하나가 랜덤으로 뽑힌다.
const NUANCES = [
  { key: "tearjerker", label: "감동 실화", emoji: "😭", direction: "눈물샘을 자극하는 감동 실화 다큐멘터리 내레이션. 담담하다가 마지막에 울컥하게." },
  { key: "epic-drama", label: "대하 사극", emoji: "🏯", direction: "장엄한 대하 사극의 내레이션. 시대의 풍랑 속 한 인물의 운명을 웅장한 문어체로." },
  { key: "fairy-tale", label: "잔잔한 동화", emoji: "🌙", direction: "잠들기 전 읽어주는 따뜻한 동화. '옛날 옛적에'로 시작해도 좋다. 부드럽고 포근하게." },
  { key: "fantasy-epic", label: "판타지 서사시", emoji: "🐉", direction: "판타지 소설의 프롤로그. 운명, 예언, 별의 기운 같은 장치를 동원해 신비롭게." },
  { key: "noir", label: "하드보일드 느와르", emoji: "🕶️", direction: "비 내리는 뒷골목 느와르 탐정의 독백. 짧고 건조한 문장. 씁쓸한 여운." },
  { key: "martial-arts", label: "무협지", emoji: "⚔️", direction: "정통 무협지 문체. 강호, 내공, 협객의 도(道)로 전생을 풀어낸다. 과장된 별호 필수." },
  { key: "morning-drama", label: "아침드라마", emoji: "📺", direction: "출생의 비밀과 운명적 재회가 난무하는 아침드라마 줄거리처럼. 극적인 반전과 절규." },
  { key: "sports-cast", label: "스포츠 중계", emoji: "🎙️", direction: "흥분한 스포츠 캐스터와 해설위원의 생중계 톤. 전생의 인생사를 경기 중계하듯. '아~ 이건 정말 대단합니다!'" },
  { key: "breaking-news", label: "긴급 속보", emoji: "📰", direction: "9시 뉴스 긴급 속보 리포트. 앵커 멘트와 현장 기자 리포트, 목격자 인터뷰 형식으로." },
  { key: "absurd-comedy", label: "완전 병맛", emoji: "🤪", direction: "인터넷 밈과 아무말이 넘치는 완전 병맛 코미디. 진지한 척하다 갑자기 어이없게. 논리 파괴 환영. 단, 사실 뼈대는 유지." },
] as const;

type Nuance = (typeof NUANCES)[number];

function systemPrompt(nuance: Nuance): string {
  return `당신은 전생을 읽어주는 작가 '봉봉'입니다.
사용자의 이름과, 전생 기록부(엑셀)에서 뽑힌 뼈대 데이터가 주어집니다.
이 뼈대를 바탕으로 그 사람의 전생 이야기를 한 편의 글로 완성하세요.

이번 글의 문체(뉘앙스): 【${nuance.label}】
${nuance.direction}

규칙:
- 한국어 산문으로, 공백 포함 500자 이상 800자 이내로 작성합니다.
- 뼈대 데이터의 사실(존재, 시대, 사인, 업적, 사람들의 기억)을 모두 자연스럽게 녹여 넣되, 표현은 마음껏 재창조하세요.
- 사용자의 이름을 최소 두 번 등장시키세요.
- 시대는 기원전 150만 년~서기 1980년 범위를 벗어나지 마세요.
- 실존 인물 단정, 비하, 혐오, 공포 조장은 금지합니다.
- 제목이나 항목 구분 없이 본문만 출력하세요.`;
}

function userPrompt(name: string, entry: PastLifeEntry): string {
  return `이름: ${name}
전생 뼈대 데이터:
- 구분: ${entry.구분}
- 직업 또는 존재: ${entry["직업 또는 존재"]}
- 시대: ${entry.시대}
- 사인: ${entry.사인}
- 업적: ${entry.업적}
- 사람들의 기억: ${entry["사람들의 기억"]}`;
}

function modelCandidates(): string[] {
  const configured = process.env.OPENAI_MODEL?.trim();
  const chain = ["gpt-5.5", "gpt-5.2", "gpt-5.1", "gpt-5", "gpt-4.1", "gpt-4o"];
  return [...new Set([configured, ...chain].filter(Boolean) as string[])];
}

function isModelNotFound(err: unknown): boolean {
  if (err instanceof OpenAI.APIError) {
    return (
      err.status === 404 ||
      err.code === "model_not_found" ||
      (err.status === 400 && /model/i.test(String(err.message)))
    );
  }
  return false;
}

async function writeStory(
  openai: OpenAI,
  name: string,
  entry: PastLifeEntry,
  nuance: Nuance
): Promise<{ story: string; model: string } | null> {
  for (const model of modelCandidates()) {
    try {
      const completion = await openai.chat.completions.create({
        model,
        messages: [
          { role: "system", content: systemPrompt(nuance) },
          { role: "user", content: userPrompt(name, entry) },
        ],
      });
      const story = completion.choices[0]?.message?.content?.trim();
      if (story && story.length >= 200) {
        return { story, model };
      }
    } catch (err) {
      if (isModelNotFound(err)) {
        console.warn(`모델 ${model} 사용 불가, 다음 후보로 폴백합니다.`);
        continue;
      }
      console.error(`OpenAI 호출 실패 (${model}):`, err);
      return null;
    }
  }
  return null;
}

/** OpenAI를 못 쓸 때 엑셀 뼈대만으로 최소한의 이야기를 조립한다. */
function fallbackStory(name: string, entry: PastLifeEntry): string {
  return `${name} 님의 전생은 ${entry.시대}, ${entry["직업 또는 존재"]}였습니다. ${entry.업적}. 생의 마지막은 ${entry.사인}(으)로 맞이했지만, ${entry["사람들의 기억"]}. 전생 기록부는 여기까지만 전하고 있습니다.`;
}

export async function POST(req: Request) {
  let name: unknown;
  try {
    ({ name } = await req.json());
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  if (typeof name !== "string" || !name.trim() || name.trim().length > 30) {
    return NextResponse.json(
      { error: "이름은 1~30자로 입력해주세요." },
      { status: 400 }
    );
  }

  const trimmedName = name.trim();

  let entry: PastLifeEntry;
  try {
    entry = pickPastLife(trimmedName);
  } catch (err) {
    console.error("전생 데이터 로드 실패:", err);
    return NextResponse.json(
      { error: "전생 기록부를 펼치지 못했어요. 잠시 후 다시 시도해주세요." },
      { status: 500 }
    );
  }

  const nuance = NUANCES[Math.floor(Math.random() * NUANCES.length)];
  const facts = {
    being: entry["직업 또는 존재"],
    era: entry.시대,
    deathCause: entry.사인,
    achievement: entry.업적,
    remembrance: entry["사람들의 기억"],
  };

  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey) {
    const openai = new OpenAI({ apiKey });
    const written = await writeStory(openai, trimmedName, entry, nuance);
    if (written) {
      return NextResponse.json({
        name: trimmedName,
        category: entry.구분,
        nuance: { label: nuance.label, emoji: nuance.emoji },
        facts,
        story: written.story,
        model: written.model,
      });
    }
  }

  return NextResponse.json({
    name: trimmedName,
    category: entry.구분,
    nuance: { label: "기록부 원문", emoji: "📜" },
    facts,
    story: fallbackStory(trimmedName, entry),
    model: "dataset-only",
  });
}
