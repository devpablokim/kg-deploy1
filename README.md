# 🔮 전생 봉봉 (kg-deploy1)

이름을 입력하면 OpenAI 모델이 그 사람의 **전생 이야기**를 지어주는 단일 기능 웹 서비스입니다.
Next.js (TypeScript) 기반이며 Vercel 배포를 전제로 만들어졌습니다.

## 로컬 실행

```bash
# 1. 의존성 설치
npm install

# 2. .env 파일에 OpenAI API 키 입력
#    OPENAI_API_KEY=sk-...

# 3. 개발 서버 실행
npm run dev
# → http://localhost:3000
```

## 환경 변수

| 변수 | 설명 |
|------|------|
| `OPENAI_API_KEY` | OpenAI API 키 (필수) |
| `OPENAI_MODEL` | 사용할 모델 이름 (기본값: `gpt-5.5`) |

`.env`는 gitignore 처리되어 있어 커밋되지 않습니다.

## 배포 (GitHub → Vercel)

1. 이 저장소를 GitHub(`devpablokim/kg-deploy1`)에 push
2. [Vercel](https://vercel.com/new)에서 해당 GitHub 저장소 Import
3. Vercel 프로젝트 설정 → **Environment Variables**에 `OPENAI_API_KEY` (필요시 `OPENAI_MODEL`) 추가
4. Deploy — 이후 main 브랜치에 push할 때마다 자동 배포됩니다

## 구조

```
app/
├── page.tsx               # 이름 입력 UI (클라이언트 컴포넌트)
├── layout.tsx             # 루트 레이아웃
├── globals.css            # 스타일
└── api/past-life/route.ts # OpenAI 호출 API 라우트 (서버 전용, 키 노출 없음)
```
