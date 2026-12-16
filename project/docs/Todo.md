# AI Study Mate 개발 Todo

## 현재 상태

- 웹서비스는 로그인 없이 진입하며 7개 화면으로 구성됩니다. PDF 업로드·텍스트 추출·미리보기·삭제·IndexedDB 저장과 문제 생성 화면·Vercel API·응답 검증·문제 저장·목록/상세 보기가 구현됐습니다. 실제 OpenAI 호출은 클라이언트·서버 설정을 모두 명시적으로 활성화해야 합니다. 기본 비활성화 모드에서는 7주차 교안의 출처 근거가 표시된 예시 문제 세트를 불러올 수 있으며, 실제 AI 생성과 구분합니다. 저장된 문제의 선택·채점·해설 표시도 구현됐습니다. 풀이 시간·이력 저장, 오답·복습·통계는 미구현입니다.
- 이번 변경에서는 `public/materials/week-7-lecture.pdf`를 최초 실행 시 IndexedDB로 등록해 PDF.js로 추출하고, 학습자료 화면에서 원본을 새 탭으로 여는 링크를 제공했습니다. 브라우저 새로고침 후 10페이지 자료가 1개만 유지되는 것을 확인했습니다.
- 정적 가짜 자료·학습 수치를 제거했습니다. 대시보드는 IndexedDB의 자료·문제 세트만 집계하고, 오답·복습·통계는 미구현 빈 상태를 표시합니다. 미리 작성된 예시 문항은 실제 AI 생성으로 오인되지 않도록 명시하고, API 호출이나 텍스트 전송 없이 IndexedDB에 저장합니다.
- 이번 변경의 `npm.cmd run build`, `npm.cmd run lint`, `npm.cmd test`가 통과했습니다. PDF 원본은 production `dist`에도 포함되며, 375px 너비에서 7개 화면의 가로 넘침이 없고 대시보드 버튼 글자가 검은색인 것을 확인했습니다.
- 이번 작업에서 AI 문제 생성 기능을 코드로 구현하고 `Todo.md`, `README.md`를 필요한 범위에서 갱신했습니다. `screen-design-draft.md`는 수정하지 않았습니다.
- 로컬 OpenAI 연결 점검 결과, 별도 OpenAI SDK 없이 Node.js 내장 `fetch`를 사용합니다. 공급자 인증·한도·네트워크·시간 초과 오류 구분 및 중복 클릭 차단을 보완했습니다. 실제 키의 존재 여부나 값은 확인하지 않았으며, OpenAI 호출은 하지 않았습니다.
- API 비활성화가 기본값입니다. 비활성화 모드에서는 7주차 교안의 준비된 문제 세트를 불러올 수 있고, 실제 API 설정이 켜진 경우에만 AI 요청이 가능합니다. 통계 화면에는 가짜 학습 기록을 표시하지 않습니다.
- `project/README.md`와 `proposal/README.md`가 있습니다. 저장소 루트 `README.md`는 없습니다.
- 기존 `screen-design-draft.md`를 보존하고, `planning.md`, `requirements.md`, `screen-design.md`, `technical-design.md`의 정식 문서 구조를 유지합니다. 정식 문서의 인증·사용자 모델은 MVP 제외 정책으로 정리했습니다.
- `project/`에는 React + TypeScript + Vite 기반 공통 레이아웃과 재사용 UI 컴포넌트가 있습니다. 실제 학습자료·문제 세트는 브라우저 IndexedDB에 저장하며, 풀이 결과는 현재 세션에서만 표시합니다. 풀이 이력·오답·복습·통계 저장은 미구현입니다.
- `proposal/`은 서비스 소개 홈페이지입니다. 제품 대시보드·문제 화면은 정적 목업이며 실제 기능과 구분되어 있습니다.
- 확정된 MVP 정책: 로그인 없는 단일 시연 서비스, PDF 최대 20MB·100페이지 및 IndexedDB 로컬 저장, 일반 텍스트 PDF만 지원(OCR 제외), 문제 유형·문항 수·난이도 선택, 게임화 및 실제 결제 제외, 정답 여부·풀이 시간을 복습 판단에 반영.
- 최신 요금제 기획 가설은 Free, Student 월 9,900원, Premium 월 19,900원(모든 기능 무제한)입니다. 최초 Student 월 4,900원은 이후 지시로 변경됐고, 실제 결제는 MVP에서 제외됩니다.
- Node.js `v26.15.0`, npm `11.21.3`. React, TypeScript, Vite, Tailwind CSS가 `project/`와 `proposal/`에 각각 설치되어 있습니다. `pdfjs-dist`는 PDF 텍스트 추출에 사용합니다. 문제 생성 API 코드는 OpenAI Responses API와 Vercel Node.js Function을 대상으로 구현했으나 실제 호출과 Vercel 배포는 검증하지 않았습니다. Supabase는 사용하지 않습니다.
- 이번 PDF 작업 후 `project/`에서 `npm.cmd run build`, `npm.cmd run lint`가 통과했습니다. 브라우저에서 업로드·추출·저장·오류 흐름도 확인했습니다.
- 현재 브랜치는 `main`입니다. 이번 작업은 `project/`의 문제 생성·IndexedDB·API·UI 코드와 설정, `README.md`, `docs/Todo.md`를 수정했습니다. `proposal/`, `planning.md`, 요구사항·화면·기술 설계 문서, `screen-design-draft.md`는 수정하지 않았습니다.
- `npm.cmd run build`, `npm.cmd run lint`, `npm.cmd test`가 통과했습니다. 브라우저에서 IndexedDB v1→v2 기존 PDF 레코드 보존, 생성 결과 저장·새로고침 복원·자료 삭제 후 문제 세트 보존, 375px 화면 가로 넘침 없음을 확인했습니다. 무과금 모드의 API 요청은 서버에서 `AI_DISABLED`로 차단됨을 확인했습니다.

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

### 3단계 — 핵심 화면 설계 및 요구사항 문서: 초안 및 AI 문제 생성 설계 완료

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
- [x] AI 문제 생성의 프론트엔드·서버·IndexedDB 책임 및 처리 흐름 설계
- [x] 서버 선택지 비교 및 Vercel Node.js Function 권고안 기록 (아직 미승인·미구현)
- [x] 문제 생성 요청·유형별 응답 DTO와 검증 기준 설계
- [x] 긴 PDF 입력 분할·근거 검증 전략과 IndexedDB 학습 데이터 모델 제안
- [x] 문제 생성 전 외부 AI 텍스트 전송 고지, 오류 상태와 사용자 메시지 설계
- [x] 미결정 정책을 구분하고 FR-03·FR-04 및 화면 참조 연결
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
- [x] AI 문제 생성 설정을 실제 IndexedDB 자료와 연결하고 명시적 전송 확인 구현
- [x] 생성 진행·취소·완료·실패 상태, 결과 목록·상세 및 저장 재시도 구현
- [x] 저장된 문제 세트 풀이, 정답 제출 후 채점·해설·결과 요약 구현
- [ ] 풀이 시간·답안·정답 여부를 IndexedDB에 저장하고 오답노트·복습·통계와 연결
- [ ] 나머지 화면의 입력 오류와 빈 상태 등 예외 상황 처리

#### 기본 화면 구현 체크포인트

- [x] 로그인 없이 진입하는 7개 화면 구성
- [x] 공통 사이드바·상단 영역·모바일 메뉴·페이지 제목 구성
- [x] 기존 Button, Card 및 Tailwind 디자인 토큰 재사용
- [x] 저장된 실제 자료 기반 요약과 미구현 기능의 빈 상태 표시
- [x] `7주차_교안.pdf` 최초 등록·텍스트 추출 및 원본 PDF 보기
- [x] 대시보드 복습 버튼의 글자색 대비 개선
- [x] 가짜 학습자료·통계 제거 및 미리 작성한 예시 문제와 실제 AI 생성 결과 구분
- [x] 교안 기반 예시 문제 세트를 IndexedDB에 저장하고 새로고침 후 복원
- [x] 예시 문제 흐름에서 API 요청이 발생하지 않는지 브라우저 확인
- [x] 객관식·OX는 답 선택 후, 단답형은 제출 후에만 정답과 해설 표시
- [x] 채점 후 다음 문제 이동·결과 요약·다시 풀기 지원
- [x] 자료 관리 화면의 PDF 선택과 실제 PDF 처리 구성
- [x] 문제 생성/풀이/복습 화면 이동 구성 (문제 생성·저장·기본 풀이/채점 구현, 타이머·풀이 이력 저장은 미구현)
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
- [x] IndexedDB 버전 2 업그레이드 중 기존 `study-materials` 레코드 유지 확인
- [x] PDF 자료 삭제 시 연관 문제 세트는 유지하고 원본 삭제 시각 기록
- [x] 분석 중 상태 복원 및 실패 자료 재시도 지원
- [x] `project/`에서 `npm.cmd run build`, `npm.cmd run lint` 통과
- [x] 브라우저에서 정상 PDF 1·2페이지 추출, 새로고침 후 복원, 삭제 확인
- [x] 잘못된 확장자, 20 MB 초과, 텍스트 없는 PDF, 100페이지 초과, 손상된 PDF의 오류 처리 확인
- [x] 저장 공간 부족을 강제로 재현해 한국어 오류 안내 및 저장 성공 오표시 방지 확인
- [x] 자료 관리 화면을 320px, 375px, 768px, 1280px 너비에서 확인

저장 방식 및 제한:

- DB: 브라우저 IndexedDB (`ai-study-mate-local` 데이터베이스, 버전 2)
- Object Store: 기존 `study-materials` 및 추가 `question-sets`, `questions`
- 원본 PDF `Blob`, 페이지별 추출 텍스트, 파일 메타데이터와 처리 상태를 자료별 레코드로 저장합니다.
- 브라우저/기기 간 동기화나 원격 백업은 없습니다. 브라우저 사이트 데이터를 지우면 저장 자료도 삭제됩니다.
- Supabase는 사용하지 않습니다. OpenAI API 서버 연동 코드는 구현했지만 키 미설정으로 실제 OpenAI 응답은 테스트하지 않았습니다.
- `technical-design.md`는 현재 IndexedDB 구조를 반영하며, Supabase Auth·Storage·DB는 MVP에서 사용하지 않는다고 명시합니다.

### 5단계 — 데이터 저장 및 외부 API 연동: 문제 생성 구현, 실제 API 키 확인 대기

- [x] PDF 원본 및 추출 텍스트를 IndexedDB에 저장하는 로컬 데이터 구조 구현
- [x] PDF.js를 이용한 클라이언트 측 페이지별 텍스트 추출
- [x] `technical-design.md`에 실제 IndexedDB 구조와 인증·Supabase 미사용 정책 반영
- [x] Vercel Node.js Function 및 Vite 개발 API 구현
- [x] 서버에서 OpenAI Responses API를 호출하고 구조화 JSON·문항 수·유형·중복·PDF 출처 검증
- [x] 입력 크기·문항 수·출력 토큰·요청 빈도 기본 제한 구현
- [x] 잘못된 키/권한, OpenAI 사용량 한도, 네트워크·시간 초과, 잘못된 응답의 오류를 구분
- [x] 생성 진행 중 중복 요청 방지 및 실제 API와 모의 테스트 경로 구분
- [x] 기본 설정에서 실제 API 호출을 비활성화하고 서버에서 요청을 차단
- [x] IndexedDB v2에 문제 세트·문제 Object Store 추가 및 기존 PDF 데이터 보존
- [x] 문제 세트·문제를 하나의 트랜잭션으로 저장하고 PDF 삭제 시 세트를 보존
- [ ] `.env.local` 또는 Vercel 서버 환경 변수에 `OPENAI_API_KEY` 설정 (비밀 값은 GitHub에 저장하지 않기)
- [ ] 실제 API 키로 OpenAI 연동 성공·실패 및 실제 PDF 기반 생성 확인
- [ ] 실제 API 수동 검증: 객관식·OX·단답형 각각 생성, 5·10·20개 수량, 쉬움·보통·어려움 설정 확인
- [ ] 실제 API 수동 검증: 정답·해설·허용 답변·페이지 근거를 원본 PDF와 대조하고 IndexedDB 저장 및 새로고침 복원 확인
- [ ] 실제 API 수동 검증: 키 오류, 사용량 제한, 네트워크 실패, 비정상 응답 시 한국어 오류 표시 확인
- [x] PDF 저장 오류와 크기·페이지 제한 등 실패 상황 처리

### 6단계 — AI 문제 생성 통합 및 테스트: 코드·모의 응답 검증 완료, 실제 OpenAI 확인 대기

- [x] AI API 입력 검증, 미설정 키, 공급자 오류, 잘못된/불완전한 JSON, 중복·출처 오류 단위 테스트
- [x] 세 문제 유형과 5·10·20개 요청의 문항 수 검증 테스트
- [x] 브라우저에서 자료 선택·동의·모의 API 응답·IndexedDB 저장·새로고침 복원 확인
- [x] IndexedDB 업그레이드 및 삭제된 원본의 문제 세트 보존 확인
- [x] 375px 모바일 화면 가로 넘침 점검
- [x] `npm.cmd run build`, `npm.cmd run lint`, `npm.cmd test`
- [x] 모의 API 테스트에 인증 오류, 사용량 한도, 네트워크 실패 및 키 비노출 검증 추가
- [x] 무과금 모드의 기본값 및 서버 API 호출 차단 단위 테스트 추가
- [ ] 비밀 키 설정 후 실제 OpenAI와 정상 PDF로 최종 생성 테스트
- [ ] Vercel 배포 환경에서 서버 실행·요청 제한 확인

### 7단계 — 배포 준비 및 Vercel 배포: 대기

- [ ] Vercel의 서버 측 `OPENAI_API_KEY`와 모델·제한 환경 변수 설정
- [ ] 배포 전 빌드 및 운영 설정 검토
- [ ] 사용자 승인 후 Vercel 배포 및 동작 확인

## 다음 작업

실제 AI 연결이 비활성화된 기본 설정에서는 API를 호출하지 않습니다. 7주차 교안 예시 문제는 출처 근거가 표시된 사전 작성 문항이며, 실제 AI 생성 결과와 구분합니다. 기본 문제 풀이·채점은 가능하지만 답안과 풀이 시간은 아직 저장하지 않습니다. 다음 단계는 풀이 이력·시간 저장을 구현하고 오답노트·맞춤 복습·통계와 연결하는 것입니다.
