import OpenAI from "openai";
import { NextResponse } from "next/server";

export const maxDuration = 60;

const SYSTEM_PROMPT = `당신은 신비로운 전생 점술가 '봉봉'입니다.
사용자가 이름을 알려주면, 그 이름의 울림과 기운을 바탕으로 그 사람의 전생 이야기를 들려줍니다.

규칙:
- 시대, 장소, 직업, 성격, 결정적 사건, 그리고 현생과 이어지는 인연 한 가지를 포함하세요.
- 재미있고 극적이며 따뜻한 톤으로, 한국어로 작성하세요.
- 400~600자 분량으로 작성하세요.
- 실존 인물에 대한 단정이나 불쾌할 수 있는 내용은 피하세요.
- 마지막 줄에는 전생이 현생에 남긴 한 줄 조언을 덧붙이세요.`;

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "서버에 OPENAI_API_KEY가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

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

  const openai = new OpenAI({ apiKey });
  const model = process.env.OPENAI_MODEL ?? "gpt-5.5";

  try {
    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `이름: ${name.trim()}` },
      ],
    });

    const story = completion.choices[0]?.message?.content?.trim();
    if (!story) {
      return NextResponse.json(
        { error: "이야기를 생성하지 못했어요. 다시 시도해주세요." },
        { status: 502 }
      );
    }

    return NextResponse.json({ story });
  } catch (err) {
    console.error("OpenAI API error:", err);
    return NextResponse.json(
      { error: "점술가가 잠시 자리를 비웠어요. 잠시 후 다시 시도해주세요." },
      { status: 502 }
    );
  }
}
