# AI Study Mate 실제 서비스 프로젝트

실제 서비스 코드는 이 `project/` 폴더에서 개발합니다. React + TypeScript + Vite 기반 앱에서 PDF 자료 관리와 AI 문제 생성 기능을 제공합니다. PDF와 문제 데이터는 브라우저 IndexedDB에 저장됩니다.

## 개발 환경 실행

```bash
npm.cmd install
npm.cmd run dev
```

## 검사 명령

```bash
npm.cmd run build
npm.cmd run lint
npm.cmd test
```

## AI 문제 생성 로컬 설정

기본 설정에서는 실제 AI 문제 생성이 비활성화되어 있습니다. 문제 생성 화면에서는 7주차 교안 내용을 근거로 미리 작성된 예시 문제 세트를 불러올 수 있습니다. 이 세트는 실제 AI 생성 결과가 아니며, 불러올 때 OpenAI API 호출이나 PDF 텍스트 전송은 없습니다. `OPENAI_API_KEY`가 로컬 환경에 있어도 서버 설정과 클라이언트 모드를 모두 활성화하지 않으면 API 요청을 차단합니다.

```powershell
npm.cmd run dev
```

실제 OpenAI 호출은 사용량에 따른 비용이 발생할 수 있습니다. 유료 사용에 동의하고 실제 API를 테스트하려는 경우에만 `.env.local`에서 서버 측 `QUESTION_GENERATION_ENABLED=true`, 클라이언트 모드 `VITE_QUESTION_GENERATION_MODE=live`와 본인이 안전하게 관리하는 `OPENAI_API_KEY`를 함께 설정하세요. Vite 개발 서버가 `/api/question-generations` 요청을 처리합니다. 별도 OpenAI SDK 없이 Node.js 내장 `fetch`로 OpenAI Responses API를 호출합니다.

OpenAI 키는 `.env.local` 또는 Vercel의 서버 측 환경 변수에만 설정합니다. 키를 `VITE_` 접두사 변수나 소스 코드에 넣거나 GitHub에 커밋하지 마세요. Vercel에서 실제 API를 켜려면 `QUESTION_GENERATION_ENABLED=true`와 `OPENAI_API_KEY`를 서버 환경 변수로 등록하고, 빌드 환경에는 `VITE_QUESTION_GENERATION_MODE=live`를 설정해야 합니다. 기본값은 API 비활성화입니다. `OPENAI_MODEL`은 `gpt-5.4-mini`를 기본으로 사용하며 환경 변수로 변경할 수 있습니다.

요청 크기, 추출 텍스트 길이, 생성 시간, 분당 요청 수 및 출력 토큰 상한은 `.env.example`의 서버 환경 변수로 조정할 수 있습니다. 현재 분당 요청 제한은 서버 프로세스별 메모리 기반이므로 Vercel 인스턴스 간 전역 제한은 보장하지 않습니다. 공개 배포 전에는 공유 저장소 기반 제한 또는 Vercel 측 보호를 추가해야 합니다.

`npm.cmd test`는 모의 OpenAI 응답을 사용하는 자동 테스트이며 실제 API를 호출하거나 비용을 발생시키지 않습니다. 미리 작성된 예시 문제와 실제 API 생성 결과는 화면에서 구분합니다. API 호출은 서버와 화면 양쪽에서 명시적으로 켜지 않으면 실행되지 않습니다.

## 현재 구현 범위

사용자가 7주차 교안의 예시 문제 세트를 불러오면 IndexedDB에 저장됩니다. 이 예시는 실제 AI 생성 결과로 표현하지 않습니다. 저장된 문제 세트에서 답을 선택해 채점과 해설을 확인할 수 있습니다. 풀이 이력·시간은 저장하지 않습니다. 실제 API가 활성화된 경우 생성 결과도 별도 문제 세트로 저장됩니다. 학습 통계는 실제 학습 기록이 없어 비어 있습니다.

- React + TypeScript + Vite
- Tailwind CSS 디자인 토큰
- 반응형 공통 레이아웃
- 재사용 가능한 Button, TextInput, Card 컴포넌트
- PDF 업로드, 텍스트 추출 및 IndexedDB 저장
- AI 문제 생성 API, 생성 문제의 IndexedDB 저장 및 확인 화면

오답노트, 맞춤 복습과 통계는 아직 구현하지 않았습니다. 기획 소개 페이지는 `proposal/` 폴더에서 관리합니다.
