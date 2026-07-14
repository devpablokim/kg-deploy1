# 🔮 전생 봉봉 (kg-deploy1)

이름을 입력하면 **150건의 전생 기록부(엑셀)** 에서 그 이름의 전생을 뽑고,
OpenAI 모델이 다섯 항목의 **전생 기록**으로 다시 써주는 단일 기능 웹 서비스입니다.
Next.js (TypeScript) 기반이며 Vercel 배포를 전제로 만들어졌습니다.

## 동작 방식

1. 이름을 해시해 엑셀 150건 중 하나의 전생 뼈대를 뽑는다 (같은 이름 = 같은 전생)
2. 10가지 뉘앙스(😭 감동 실화 ~ 🤪 완전 병맛) 중 하나를 랜덤 선택
3. GPT가 뼈대 사실을 지키며 해당 뉘앙스로 **500~800자** 전생 이야기를 집필
4. '같은 전생, 다른 뉘앙스로 다시 듣기' 버튼으로 무한 재생성

### 뼈대 데이터 항목 (엑셀 컬럼)

1. 전생의 직업 또는 존재
2. 시대 (기원전 150만 년 ~ 서기 1980년)
3. 사인 (죽은 이유)
4. 전생의 업적
5. 사람들은 전생의 나를 어떻게 기억하는가

## 전생 기록부 (데이터셋)

- [data/past-lives.xlsx](data/past-lives.xlsx) — 인간 106 · 동물 30 · 식물 9 · 기타생물 5, 총 **150건**
- 원본 데이터: [scripts/past-lives-data.mjs](scripts/past-lives-data.mjs)
- 재생성: `node scripts/generate-xlsx.mjs`
- 같은 이름은 항상 같은 전생이 나옵니다(이름 해시 기반). OpenAI 호출이 실패해도 엑셀 데이터만으로 기록을 보여줍니다.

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
