# AI Study Mate 개발 Todo

## 현재 상태

- `project/README.md`와 `proposal/README.md`가 있습니다. 저장소 루트 `README.md`는 없습니다.
- 기존 `screen-design-draft.md`를 보존하고, 이번에 `planning.md`, `requirements.md`, `screen-design.md`, `technical-design.md` 초안을 작성했습니다. 모두 사용자 검토·승인 전 상태입니다.
- `project/`에는 React + TypeScript + Vite 기반 공통 레이아웃과 UI 미리보기만 있으며 실제 학습 기능은 아직 구현되지 않았습니다.
- `proposal/`은 서비스 소개 홈페이지입니다. 제품 대시보드·문제 화면은 정적 목업이며 실제 기능과 구분되어 있습니다.
- 확정된 MVP 정책: 일반 텍스트 PDF만 지원(OCR 제외), 문제 유형·문항 수·난이도 선택, 게임화 제외, 복습 알고리즘에 정답 여부·풀이 시간을 반영.
- 최신 요금제 기획 가설은 Free, Student 월 9,900원, Premium 월 19,900원(모든 기능 무제한)입니다. 최초 Student 월 4,900원은 이후 지시로 변경됐고, 실제 결제는 MVP에서 제외됩니다.
- Node.js `v26.15.0`, npm `11.21.3`. React, TypeScript, Vite, Tailwind CSS가 `project/`와 `proposal/`에 각각 설치되어 있습니다. Supabase·PDF.js·OpenAI·Vercel은 기획에 있으나 실제 연동은 없습니다.
- `proposal/` 및 `project/`의 `npm run build`, `npm run lint`는 이전 코드 검증에서 통과했습니다. 이번 작업은 문서만 수정했으므로 실행하지 않았습니다.
- 현재 브랜치는 `main`입니다. 이번 작업에서는 `project/docs/`의 문서만 수정·추가했으며 코드나 `proposal/` 파일은 변경하지 않았습니다.

## 단계별 진행 상황

### 1단계 — 기존 프로젝트 분석 및 개발 환경 점검: 완료

- [x] 저장소 및 `project/`, `proposal/` 구조 확인
- [x] 우선 확인 대상 문서 검색 및 부재 기록
- [x] 설치된 Node.js, npm, proposal 패키지 확인
- [x] proposal 빌드·린트 기준선 확인
- [x] 기획 홈페이지와 실제 서비스 코드의 차이 확인

### 2단계 — 기본 레이아웃 및 공통 디자인 시스템 구축: 완료

- [x] `project/`에 React + TypeScript + Vite 개발 환경 구성
- [x] Tailwind CSS 설정 및 공통 색상·타이포그래피·간격 기준 수립
- [x] 반응형 공통 레이아웃과 모바일 메뉴 구성
- [x] Button, TextInput, Card 공통 컴포넌트 구성
- [x] 미리보기 요소가 실제 학습 기능과 연결되지 않음을 화면에 명시

작업 파일:

- `project/package.json`, `project/package-lock.json`, `project/vite.config.ts`, `project/tsconfig*.json`
- `project/tailwind.config.js`, `project/postcss.config.js`, `project/index.html`
- `project/src/App.tsx`, `project/src/index.css`
- `project/src/components/layout/AppLayout.tsx`
- `project/src/components/ui/Button.tsx`, `Card.tsx`, `TextInput.tsx`
- `project/README.md`

검증 결과:

- `project/`에서 `npm run build`, `npm run lint` 통과
- 브라우저에서 모바일 메뉴와 앵커 이동 확인
- 320px, 390px, 768px, 1365px 화면 폭에서 가로 넘침 없음
- `proposal/` 파일은 수정하거나 삭제하지 않음

기획과 구현의 차이:

- 소개 기획에는 PDF, 문제 생성, 오답노트, 복습, 통계 기능이 포함되어 있지만, 이번 단계에서는 승인된 범위에 따라 해당 화면과 기능을 구현하지 않았습니다.
- 요청한 공식 요구사항·화면·기술 문서가 없어 세부 화면 동작과 기술 구조를 대조할 수 없습니다. 현재 공통 스타일은 확인 가능한 소개 페이지의 네이비·블루·퍼플 색상 방향을 따랐으며, 문서 미비는 해결되지 않은 항목으로 남깁니다.

### 3단계 — 핵심 화면 설계 및 요구사항 문서: 초안 작성 완료, 승인 대기

- [x] 기존 화면 초안·Todo·README·공통 레이아웃·proposal 기획 확인
- [x] 정식 위치의 8개 화면 설계서 작성
- [x] 8단계 학습 흐름 및 오류·빈 상태 정리
- [x] 기능 요구사항 FR-01~FR-15와 수용 기준 작성
- [x] 비기능 요구사항 NFR-01~NFR-06 작성
- [x] 풀이 이력·숙련도·복습 일정 데이터 모델 초안 및 technical design 작성
- [x] 최신 MVP 정책, 요금제 변경 이력, 제외 기능, 미결정 사항 반영
- [ ] planning·requirements·screen-design·technical-design 승인
- [ ] 승인된 화면 범위에 대한 별도 동의 후 화면 구현 시작

이번 작업의 문서:

- `project/docs/planning.md`
- `project/docs/requirements.md`
- `project/docs/screen-design.md`
- `project/docs/technical-design.md`
- `project/docs/Todo.md`

기존 `project/docs/screen-design-draft.md`는 이전 검토 기록으로 보존했습니다. 새 정책과 충돌하는 초안의 항목은 정식 화면 설계서에서 갱신했습니다.

문서 간 일관성 검토:

- 화면별 기능은 FR-01~FR-15와 연결되어 있고, 학습 통계·대시보드 및 맞춤 복습 목록의 네 상태를 포함합니다.
- 문제 표시부터 제출까지의 풀이 시간과 정답 여부가 `learning_attempts`에 저장되고 숙련도·예정일 갱신으로 이어집니다.
- `learning_attempts`, `question_mastery`, `review_schedules`를 별도 데이터로 제안했습니다.
- OCR·게임화·실제 결제는 MVP에서 제외했습니다.
- 복습 계산식·기준 시간·구간, 인증·파일 제한·계정별 플랜 적용 등 미확정 정책은 수치를 임의로 채우지 않았습니다.

검증 결과:

- 문서만 작성·수정했습니다. React·TypeScript·CSS·DB·API 코드는 변경하지 않았습니다.
- 문서 전용 변경이므로 빌드·린트는 실행하지 않았습니다.
- 기존 `proposal/` 파일은 수정하거나 삭제하지 않았습니다.

### 4단계 — 각 화면의 기능 구현: 대기

- [ ] 요구사항 문서를 기준으로 화면별 상호작용 구현
- [ ] PDF 등록·분석, 문제 풀이·채점, 오답·복습·통계 흐름 검증
- [ ] 입력 오류와 빈 상태 등 예외 상황 처리

### 5단계 — 데이터베이스 및 외부 API 연동: 대기

- [ ] 기술 설계 확인 후 Supabase 데이터 구조와 접근 정책 설계
- [ ] PDF.js 처리 및 OpenAI API 연동 범위 확정
- [ ] 키와 비밀번호는 환경 변수로 관리하고 저장소에 포함하지 않기
- [ ] 연동 오류와 제한 상황 처리

### 6단계 — 전체 기능 통합 및 테스트: 대기

- [ ] 주요 사용자 흐름 통합 테스트
- [ ] 반응형·접근성·오류 상태 점검
- [ ] 빌드와 린트 실행 후 발견된 문제 수정

### 7단계 — 배포 준비 및 Vercel 배포: 대기

- [ ] 환경 변수와 배포 설정 준비
- [ ] 배포 전 빌드 및 운영 설정 검토
- [ ] 사용자 승인 후 Vercel 배포 및 동작 확인

## 다음 작업

사용자가 네 문서 초안을 검토하고 확정 정책 및 미결정 사항에 답변합니다. 승인받기 전에는 핵심 화면 구현, DB/API 연동을 시작하지 않습니다.
