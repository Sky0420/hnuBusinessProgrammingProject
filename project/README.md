# AI Study Mate 실제 서비스 프로젝트

실제 서비스 코드는 이 `project/` 폴더에서 개발합니다. React + TypeScript + Vite 기반 앱에서 PDF 자료 관리와 AI 문제 생성 기능을 제공합니다. PDF와 문제 데이터는 브라우저 IndexedDB에 저장됩니다.

## 개발 환경 실행

```bash
npm install
npm run dev
```

## 검사 명령

```bash
npm run build
npm run lint
npm test
```

## AI 문제 생성 로컬 설정

1. `.env.example`을 `.env.local`로 복사합니다.
2. `.env.local`의 `OPENAI_API_KEY`에 OpenAI API 키를 입력합니다.
3. `npm run dev`를 실행하면 Vite 개발 API가 `/api/question-generations` 요청을 처리합니다.

OpenAI 키는 `.env.local` 또는 Vercel의 서버 측 환경 변수에만 설정합니다. 키를 `VITE_` 접두사 변수나 소스 코드에 넣거나 GitHub에 커밋하지 마세요. Vercel 배포 시 `OPENAI_API_KEY`를 서버 환경 변수로 등록해야 합니다. `OPENAI_MODEL`은 구조화 출력을 지원하는 `gpt-5.4-mini`를 기본으로 사용하며 환경 변수로 변경할 수 있습니다.

요청 크기, 추출 텍스트 길이, 생성 시간, 분당 요청 수 및 출력 토큰 상한은 `.env.example`의 서버 환경 변수로 조정할 수 있습니다. 현재 분당 요청 제한은 서버 프로세스별 메모리 기반이므로 Vercel 인스턴스 간 전역 제한은 보장하지 않습니다. 공개 배포 전에는 공유 저장소 기반 제한 또는 Vercel 측 보호를 추가해야 합니다.

## 현재 구현 범위

- React + TypeScript + Vite
- Tailwind CSS 디자인 토큰
- 반응형 공통 레이아웃
- 재사용 가능한 Button, TextInput, Card 컴포넌트
- PDF 업로드, 텍스트 추출 및 IndexedDB 저장
- AI 문제 생성 API, 생성 문제의 IndexedDB 저장 및 확인 화면

문제 풀이, 오답노트, 맞춤 복습과 통계는 아직 구현하지 않았습니다. 기획 소개 페이지는 `proposal/` 폴더에서 관리합니다.
