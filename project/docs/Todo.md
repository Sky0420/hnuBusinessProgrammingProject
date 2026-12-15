# AI Study Mate 개발 Todo

## 현재 상태

- 웹서비스는 로그인 없이 진입하며, 대시보드·자료 관리·문제 생성·문제 풀이·오답노트·맞춤 복습·학습 통계 7개 화면으로 구성됩니다. PDF 업로드·텍스트 추출·미리보기·삭제·브라우저 저장은 구현됐으며, 문제 생성·채점·복습 계산 등은 아직 구현하지 않았습니다.
- 이번 문서 정합화로 `planning.md`, `requirements.md`, `screen-design.md`, `technical-design.md`에 최신 무로그인·IndexedDB 정책과 실제 구현 상태를 반영했습니다. `screen-design-draft.md`는 이전 기록으로 보존합니다.
- `project/README.md`와 `proposal/README.md`가 있습니다. 저장소 루트 `README.md`는 없습니다.
- 기존 `screen-design-draft.md`를 보존하고, `planning.md`, `requirements.md`, `screen-design.md`, `technical-design.md`의 정식 문서 구조를 유지합니다. 정식 문서의 인증·사용자 모델은 MVP 제외 정책으로 정리했습니다.
- `project/`에는 React + TypeScript + Vite 기반 공통 레이아웃과 재사용 UI 컴포넌트가 있습니다. 7개 화면의 시연용 UI와 화면 이동을 제공하며, 실제 자료 PDF와 추출 텍스트는 브라우저 IndexedDB에 저장합니다. 문제 풀이 등 나머지 화면의 데이터는 아직 시연용입니다.
- `proposal/`은 서비스 소개 홈페이지입니다. 제품 대시보드·문제 화면은 정적 목업이며 실제 기능과 구분되어 있습니다.
- 확정된 MVP 정책: 로그인 없는 단일 시연 서비스, PDF 최대 20MB·100페이지 및 IndexedDB 로컬 저장, 일반 텍스트 PDF만 지원(OCR 제외), 문제 유형·문항 수·난이도 선택, 게임화 및 실제 결제 제외, 정답 여부·풀이 시간을 복습 판단에 반영.
- 최신 요금제 기획 가설은 Free, Student 월 9,900원, Premium 월 19,900원(모든 기능 무제한)입니다. 최초 Student 월 4,900원은 이후 지시로 변경됐고, 실제 결제는 MVP에서 제외됩니다.
- Node.js `v26.15.0`, npm `11.21.3`. React, TypeScript, Vite, Tailwind CSS가 `project/`와 `proposal/`에 각각 설치되어 있습니다. `pdfjs-dist`는 PDF 텍스트 추출을 위해 `project/`에 추가했습니다. Supabase·OpenAI·Vercel은 실제 연동하지 않았습니다.
- 이번 PDF 작업 후 `project/`에서 `npm.cmd run build`, `npm.cmd run lint`가 통과했습니다. 브라우저에서 업로드·추출·저장·오류 흐름도 확인했습니다.
- 현재 브랜치는 `main`입니다. 이번 문서 정합화 작업에서는 `project/docs/planning.md`, `requirements.md`, `screen-design.md`, `technical-design.md`, `Todo.md`만 수정했습니다. 실제 서비스 코드, `proposal/`, `screen-design-draft.md`는 변경하지 않았습니다.
- 문서 전용 변경이므로 빌드·린트는 실행하지 않았습니다. 변경 파일과 요구사항 ID 참조를 확인했으며 `git diff --check`가 통과했습니다.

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

### 3단계 — 핵심 화면 설계 및 요구사항 문서: 초안 작성 완료

- [x] 기존 화면 초안·Todo·README·공통 레이아웃·proposal 기획 확인
- [x] 정식 위치의 화면 설계서 작성
- [x] 7개 화면 기준 학습 흐름 및 오류·빈 상태 정리
- [x] 기능 요구사항 FR-01~FR-15와 수용 기준 작성
- [x] 비기능 요구사항 NFR-01~NFR-06 작성
- [x] 풀이 이력·숙련도·복습 일정 데이터 모델 초안 및 technical design 작성
- [x] 최신 MVP 정책, 요금제 변경 이력, 제외 기능, 미결정 사항 반영
- [x] IndexedDB 실제 구조·PDF 처리 상태와 화면별 미구현 범위를 문서에 반영
- [x] 기능 요구사항 ID를 유지하고 7개 화면과 FR-01~FR-14 간 참조표 추가
- [x] 무로그인 시연 정책과 실제 구현 상태에 맞춰 정식 기획 문서 정합화
- [ ] 복습 알고리즘과 데이터 저장 범위를 확정하고 수용 기준 갱신

이번 작업의 문서:

- `project/docs/planning.md`
- `project/docs/requirements.md`
- `project/docs/screen-design.md`
- `project/docs/technical-design.md`
- `project/docs/Todo.md`

기존 `project/docs/screen-design-draft.md`는 이전 검토 기록으로 보존했습니다. 새 정책과 충돌하는 초안의 항목은 정식 화면 설계서에서 갱신했습니다.

문서 간 일관성 검토:

- 화면별 기능은 FR-01~FR-14와 연결되어 있고, 학습 통계·대시보드 및 맞춤 복습 목록의 네 상태를 포함합니다. FR-15는 인증·계정 기능의 명시적 제외 항목입니다.
- 향후 설계 목표는 풀이 시간과 정답 여부를 이력에 저장해 숙련도·예정일에 반영하는 것입니다. 현재 이 기능과 저장소는 미구현입니다.
- `learning_attempts`, `question_mastery`, `review_schedules`는 역할 구분을 위한 설계 후보이며 실제 저장소는 아직 없습니다.
- OCR·게임화·실제 결제는 MVP에서 제외했습니다.
- 복습 계산식·기준 시간·구간, PDF 개수·보관 정책, 문제 데이터 저장 구조 등 미확정 정책은 수치를 임의로 채우지 않았습니다. 인증과 계정별 플랜은 미결정이 아니라 MVP 제외입니다.

검증 결과:

- 문서만 작성·수정했습니다. React·TypeScript·CSS·DB·API 코드는 변경하지 않았습니다.
- 문서 전용 변경이므로 빌드·린트는 실행하지 않았습니다.
- 기존 `proposal/` 파일은 수정하거나 삭제하지 않았습니다.

### 4단계 — 각 화면의 기능 구현: 기본 UI 및 PDF 자료 처리 완료, 나머지 기능 대기

- [x] PDF 업로드·형식/크기/페이지 검증·텍스트 추출·미리보기·삭제 구현
- [x] 업로드 중·완료·실패 상태, 재시도 및 사용자 안내 구현
- [x] 브라우저 새로고침 후 실제 학습자료 목록 복원
- [ ] 문제 풀이·채점, 오답·복습·통계의 실제 상호작용 구현
- [ ] 나머지 화면의 입력 오류와 빈 상태 등 예외 상황 처리

#### 기본 화면 구현 체크포인트

- [x] 로그인 없이 진입하는 7개 화면 구성
- [x] 공통 사이드바·상단 영역·모바일 메뉴·페이지 제목 구성
- [x] 기존 Button, Card 및 Tailwind 디자인 토큰 재사용
- [x] 시연용 예시 데이터와 미구현 기능 안내를 화면에 표시
- [x] 자료 관리 화면의 PDF 선택과 실제 PDF 처리 구성
- [x] 문제 생성/풀이/복습 화면 이동 구성 (문제 생성·채점 처리는 미구현)
- [x] 브라우저에서 7개 화면의 메뉴 이동과 모바일 메뉴 동작 확인
- [x] 320px, 375px, 768px, 1280px에서 7개 화면 가로 넘침 점검
- [x] `npm.cmd run build`, `npm.cmd run lint` 통과

검증 결과:

- TypeScript 검사와 Vite production build 통과
- Oxlint 통과
- 모바일 메뉴 열기·닫기 및 화면 선택 동작 확인
- 전체 7개 화면에서 지정한 네 뷰포트 너비 기준 가로 넘침 없음
- PowerShell 실행 정책이 `npm.ps1`을 차단해 `npm.cmd`로 검증했으며 실행 정책은 변경하지 않음

#### PDF 업로드·텍스트 추출 체크포인트

- [x] `pdfjs-dist`로 일반 텍스트 PDF의 페이지별 텍스트 추출 (OCR 미지원)
- [x] PDF 확장자·헤더 검증, 20 MB 이하 및 최대 100페이지 제한
- [x] 추출 텍스트 미리보기, 분석 진행률·성공·실패 상태와 재시도 제공
- [x] IndexedDB에 PDF 원본과 페이지별 추출 텍스트를 함께 저장하고, 삭제 시 함께 제거
- [x] 분석 중 상태 복원 및 실패 자료 재시도 지원
- [x] `project/`에서 `npm.cmd run build`, `npm.cmd run lint` 통과
- [x] 브라우저에서 정상 PDF 1·2페이지 추출, 새로고침 후 복원, 삭제 확인
- [x] 잘못된 확장자, 20 MB 초과, 텍스트 없는 PDF, 100페이지 초과, 손상된 PDF의 오류 처리 확인
- [x] 저장 공간 부족을 강제로 재현해 한국어 오류 안내 및 저장 성공 오표시 방지 확인
- [x] 자료 관리 화면을 320px, 375px, 768px, 1280px 너비에서 확인

저장 방식 및 제한:

- DB: 브라우저 IndexedDB (`ai-study-mate-local` 데이터베이스, `study-materials` 저장소)
- 원본 PDF `Blob`, 페이지별 추출 텍스트, 파일 메타데이터와 처리 상태를 자료별 레코드로 저장합니다.
- 브라우저/기기 간 동기화나 원격 백업은 없습니다. 브라우저 사이트 데이터를 지우면 저장 자료도 삭제됩니다.
- Supabase 및 OpenAI API는 연결하지 않았습니다. AI 문제 생성도 이번 작업 범위에서 제외했습니다.
- `technical-design.md`는 현재 IndexedDB 구조를 반영하며, Supabase Auth·Storage·DB는 MVP에서 사용하지 않는다고 명시합니다.

### 5단계 — 데이터 저장 및 외부 API 연동: PDF 브라우저 저장 완료, 나머지 대기

- [x] PDF 원본 및 추출 텍스트를 IndexedDB에 저장하는 로컬 데이터 구조 구현
- [x] PDF.js를 이용한 클라이언트 측 페이지별 텍스트 추출
- [x] `technical-design.md`에 실제 IndexedDB 구조와 인증·Supabase 미사용 정책 반영
- [ ] OpenAI API 문제 생성 연동을 별도 단계에서 설계·구현
- [ ] OpenAI API 키를 서버 측 비밀 환경 변수로 관리하고 브라우저 코드·GitHub 저장소에 포함하지 않기
- [x] PDF 저장 오류와 크기·페이지 제한 등 실패 상황 처리

### 6단계 — 전체 기능 통합 및 테스트: 대기

- [ ] 주요 사용자 흐름 통합 테스트
- [ ] 반응형·접근성·오류 상태 점검
- [ ] 빌드와 린트 실행 후 발견된 문제 수정

### 7단계 — 배포 준비 및 Vercel 배포: 대기

- [ ] 환경 변수와 배포 설정 준비
- [ ] 배포 전 빌드 및 운영 설정 검토
- [ ] 사용자 승인 후 Vercel 배포 및 동작 확인

## 다음 작업

문서 정합화 작업을 완료했습니다. 다음 작업은 AI 문제 생성 기능의 설계 및 구현 준비입니다. OpenAI API는 미연동 상태를 유지하고, 서버 측 키 관리, 요청·응답 형식, 문제 데이터의 저장 방식을 먼저 설계합니다. 문제 풀이·오답·복습 알고리즘·통계는 계속 미구현이며, 복습 수치 정책은 합의 전까지 확정하지 않습니다.
