import OpenAI from "openai";
import { NextResponse } from "next/server";
import { pickPastLife, type PastLifeEntry } from "@/lib/past-lives";

export const maxDuration = 60;

interface PastLifeRecord {
  being: string; // 1. 전생의 직업 또는 존재
  era: string; // 2. 시대
  deathCause: string; // 3. 사인
  achievement: string; // 4. 전생의 업적
  remembrance: string; // 5. 사람들의 기억
}

const SYSTEM_PROMPT = `당신은 신비로운 전생 점술가 '봉봉'입니다.
사용자의 이름과, 수정 구슬(전생 기록부)에서 뽑힌 전생 데이터가 주어집니다.
이 데이터를 뼈대로 삼아, 그 사람만의 전생 기록을 다섯 항목으로 다시 써 주세요.

반드시 아래 키를 가진 JSON 객체 하나만 출력하세요:
{
  "being": "전생의 직업 또는 존재 (한 줄, 데이터의 존재를 유지하되 생생하게)",
  "era": "시대 (기원전 150만 년~서기 1980년 범위, 데이터의 시대를 유지하며 풍경이 그려지게 1~2문장)",
  "deathCause": "사인 — 죽음의 이유와 그 순간의 장면 (1~2문장, 무섭지 않고 담담하게)",
  "achievement": "전생의 업적 (1~2문장, 이름의 기운과 연결해 극적으로)",
  "remembrance": "사람들은 전생의 나를 어떻게 기억하는가 (1~2문장, 여운 있게)"
}

규칙:
- 한국어로 작성합니다.
- 데이터의 사실 뼈대(존재·시대·사인·업적·기억)를 바꾸지 말고 살을 붙이세요.
- 사용자의 이름을 최소 한 번 자연스럽게 녹여 넣으세요.
- 실존 인물 단정, 비하, 공포 조장은 피하세요.
- JSON 외의 다른 텍스트는 출력하지 마세요.`;

function fallbackRecord(entry: PastLifeEntry): PastLifeRecord {
  return {
    being: entry["직업 또는 존재"],
    era: entry.시대,
    deathCause: entry.사인,
    achievement: entry.업적,
    remembrance: entry["사람들의 기억"],
  };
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
      /model/i.test(String(err.message)) === true && err.status === 400
    );
  }
  return false;
}

async function generateRecord(
  openai: OpenAI,
  name: string,
  entry: PastLifeEntry
): Promise<{ record: PastLifeRecord; model: string } | null> {
  const userPrompt = `이름: ${name}
전생 데이터:
- 구분: ${entry.구분}
- 직업 또는 존재: ${entry["직업 또는 존재"]}
- 시대: ${entry.시대}
- 사인: ${entry.사인}
- 업적: ${entry.업적}
- 사람들의 기억: ${entry["사람들의 기억"]}`;

  for (const model of modelCandidates()) {
    try {
      const completion = await openai.chat.completions.create({
        model,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      });
      const raw = completion.choices[0]?.message?.content;
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<PastLifeRecord>;
      if (
        parsed.being &&
        parsed.era &&
        parsed.deathCause &&
        parsed.achievement &&
        parsed.remembrance
      ) {
        return { record: parsed as PastLifeRecord, model };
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

  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey) {
    const openai = new OpenAI({ apiKey });
    const generated = await generateRecord(openai, trimmedName, entry);
    if (generated) {
      return NextResponse.json({
        name: trimmedName,
        record: generated.record,
        category: entry.구분,
        model: generated.model,
      });
    }
  }

  // OpenAI 사용 불가 시에도 엑셀 데이터만으로 기록을 보여준다.
  return NextResponse.json({
    name: trimmedName,
    record: fallbackRecord(entry),
    category: entry.구분,
    model: "dataset-only",
  });
}
