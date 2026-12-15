# AI Study Mate 개발 Todo

## 현재 상태

- 개발 기준 문서(`README.md`, `docs/planning.md`, `docs/requirements.md`, `docs/screen-design.md`, `docs/technical-design.md`)는 저장소에서 찾지 못했습니다.
- `project/README.md`와 `proposal/README.md`는 있지만 저장소 루트 `README.md`와 위 개발 기준 문서는 없습니다.
- `project/docs/screen-design-draft.md`는 이번 작업에서 작성한 검토용 초안이며, 승인된 요구사항이나 정식 화면 설계서를 대체하지 않습니다.
- `project/`에는 React + TypeScript + Vite 기반 앱과 공통 레이아웃·UI 미리보기가 있습니다. 실제 학습 기능은 아직 구현되지 않았습니다.
- `proposal/`에는 서비스 소개용 React + TypeScript + Vite 홈페이지가 있으며, 소개용 목업과 실제 기능을 구분하고 있습니다.
- 현재 확인 가능한 기획 범위는 학습자료 PDF 등록, AI 문제 생성, 문제 풀이·채점, 오답노트, 맞춤 복습, 학습 통계, Freemium 요금제입니다. 세부 동작과 화면은 요구사항·화면 설계 문서가 준비되기 전까지 확정하지 않습니다.
- 요금제는 소개 페이지 기준 Free, Student 월 9,900원, Premium 월 19,900원(모든 기능 무제한)입니다.
- Node.js `v26.15.0`, npm `11.21.3`이 설치되어 있습니다. React, TypeScript, Vite, Tailwind CSS는 `project/`와 `proposal/` 각각의 패키지 환경에 설치되어 있습니다.
- `proposal/` 및 `project/`에서 각각 `npm run build`, `npm run lint` 통과했습니다.
- 현재 브랜치는 `main`입니다. 이번 작업으로 변경된 파일은 `project/` 내부에만 있습니다. 작업 시작 시점에는 기존 변경 사항이 없었습니다.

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

### 3단계 — 핵심 화면 구현: 화면 설계 초안 작성 완료, 구현 승인 대기

- [x] proposal 홈페이지, project 공통 레이아웃, README와 Todo 확인
- [x] 8개 화면 영역의 목적·구성·행동·이동·데이터·우선순위 초안 작성
- [x] PDF 등록부터 통계 확인까지의 흐름과 예외 상황 정리
- [x] 미확정 정책, 가격 변경 이력 및 후속 요구사항 문서 필요성 기록
- [ ] 화면 설계 초안 승인 및 미확정 범위 합의
- [ ] 합의된 핵심 화면을 우선순위에 따라 구현
- [ ] 데스크톱·모바일 레이아웃 확인

작업 파일:

- `project/docs/screen-design-draft.md`
- `project/docs/Todo.md`

검증 결과:

- 문서만 생성·수정했으며 React 코드, 컴포넌트, 실제 기능은 변경하지 않음
- 기존 `proposal/` 파일은 수정하거나 삭제하지 않음

문서 간 차이 및 미확정 사항:

- 최초 요청의 Student 월 4,900원과 이후 변경 지시·현재 소개 페이지의 Student 월 9,900원, Premium 월 19,900원이 다릅니다. 초안은 최신 지시를 참조하고 최종 가격 승인을 요구합니다.
- 기존 소개 흐름은 가입·로그인부터 복습까지 7단계이고, 이번 요청 흐름은 PDF 등록부터 통계까지 8단계입니다. 초안은 인증을 선행 조건으로, 통계를 마지막 단계로 제안했습니다.
- XP·연속 학습, PDF 처리 한도, 문제 생성 설정, 단답형 채점, 복습 규칙, 결제 정책 등은 확정하지 않고 검토 항목으로 남겼습니다.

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

화면 설계 초안을 검토·승인받고, `planning.md` 및 `requirements.md` 작성 방향을 합의합니다. 화면 범위와 요구사항 승인을 받기 전에는 핵심 학습 화면 구현을 시작하지 않습니다.
