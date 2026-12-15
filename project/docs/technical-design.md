# AI Study Mate 기술 설계 초안

> **상태: 제안 및 데이터 구조 초안 — 구현 전 승인 필요**
> 이 문서는 확인된 기술과 서비스 기획을 구분합니다. 승인되지 않은 제안은 이미 도입된 기능이나 확정된 아키텍처로 간주하지 않습니다.

## 1. 현재 구현 상태와 기술 스택

### 현재 `project/`에서 확인한 구현

| 기술 | 현재 상태 |
|---|---|
| React | `project/`의 화면 기반에서 사용 중. package manifest 기준 `^19.3.1` |
| TypeScript | 사용 중. manifest 기준 `~7.0.2` |
| Vite | 사용 중. manifest 기준 `^8.4.3`, 현재 설치 `8.4.4` |
| Tailwind CSS | 사용 중. manifest 기준 `^3.4.19` |
| PostCSS / Autoprefixer | 프로젝트 개발 의존성으로 설치 |
| Supabase | 소개 기획에 명시되어 있으나 현재 `project/` 코드·의존성에는 연동이 없음 |
| PDF.js | 소개 기획에 명시되어 있으나 현재 `project/` 코드·의존성에는 연동이 없음 |
| OpenAI API | 소개 기획에 명시되어 있으나 현재 `project/` 코드·의존성에는 연동이 없음 |
| Vercel | 소개 기획의 배포 후보. 현재 배포 설정이나 API 기능은 없음 |

위 패키지 버전은 현재 `project/package.json`과 설치된 프로젝트 환경을 기준으로 합니다. `proposal/` 홈페이지도 별도 앱이며 실제 서비스 백엔드가 아닙니다.

## 2. 제안 아키텍처

아래는 MVP 구현을 위한 제안 흐름이며 아직 배포·연동되지 않았습니다.

```text
React + TypeScript + Tailwind 웹 앱
    ├── Supabase Auth: 사용자 인증 (채택 여부 및 정책 승인 필요)
    ├── Supabase Storage: 사용자별 PDF 저장 (bucket/권한 정책 설계 필요)
    ├── PDF.js: 일반 텍스트 PDF 텍스트 추출 (OCR 없음)
    └── 서버 측 AI 요청 경로
           └── OpenAI API: 문제 생성

Supabase Database
    ├── 자료와 추출 텍스트
    ├── 문제와 문제별 풀이 이력
    ├── 문제별 현재 숙련도
    └── 다음 복습 일정
```

### 보안 및 오류 원칙

- OpenAI API 비밀 키를 브라우저 코드, 빌드 결과, 공개 환경 변수에 넣지 않습니다.
- AI 호출은 비밀 키를 보호할 수 있는 서버 측 경로가 승인된 후 연결합니다. Vercel Functions 또는 Supabase Edge Functions는 후보이며, 어느 쪽을 쓸지는 미결정입니다.
- 사용자의 자료·추출 내용·문제·풀이 이력은 소유자 기준 접근 정책을 적용합니다. Supabase Row Level Security(RLS) 정책을 포함한 접근 설계는 실제 연동 전에 검토합니다.
- PDF 업로드, 추출, AI 생성, DB 저장 오류는 별도로 표현하고 실패를 성공으로 처리하지 않습니다.
- 저장 이력, 숙련도, 복습 일정의 동기화는 부분 저장이 남지 않도록 트랜잭션 또는 동등한 일관성 전략을 사용해야 합니다. 구현 방식은 DB·서버 구조 승인 후 결정합니다.

## 3. 데이터 구조 초안

다음은 논리 데이터 모델 후보입니다. 실제 SQL 타입, 필수 여부, 제약조건, 인덱스는 요구사항·복습 계산식을 합의한 뒤 마이그레이션 전에 확정합니다.

| 데이터 집합 | 목적 | 주요 필드 후보 |
|---|---|---|
| `users` | 인증 사용자와 서비스 프로필의 연결. 비밀번호를 직접 저장하지 않습니다. | `id` (UUID, 인증 사용자 참조), `display_name` (text, nullable), `created_at`, `updated_at` |
| `study_materials` | 사용자가 등록한 PDF와 처리 상태 관리 | `id` (UUID), `user_id` (UUID), `file_name` (text), `storage_path` (text), `mime_type` (text), `file_size_bytes` (bigint), `processing_status` (text/enum 후보), `created_at`, `updated_at` |
| `extracted_contents` | PDF에서 추출한 텍스트를 원자료·페이지와 연결 | `id` (UUID), `material_id` (UUID), `page_number` (integer), `text_content` (text), `created_at` |
| `questions` | AI가 생성한 문제와 정답·해설 저장 | `id` (UUID), `material_id` (UUID), `question_type` (enum 후보), `difficulty` (enum 후보), `question_text` (text), `choices` (JSONB, nullable), `correct_answer` (text/JSONB 후보), `explanation` (text), `created_at` |
| `learning_attempts` | 과거 풀이 시도를 누적 보관하는 이력 | `id` (UUID), `user_id` (UUID), `question_id` (UUID), `submitted_answer` (text/JSONB 후보), `is_correct` (boolean), `elapsed_seconds` (numeric/integer 후보), `attempt_source` (practice/review 후보), `attempted_at` (timestamptz) |
| `question_mastery` | 사용자·문제별 현재 숙련도 상태. 풀이 이력과 분리 | `id` (UUID) 또는 `(user_id, question_id)` 복합 키, `user_id` (UUID), `question_id` (UUID), `mastery_value` (numeric/level 후보), `total_attempts` (integer), `correct_attempts` (integer), `incorrect_attempts` (integer), `last_attempted_at`, `updated_at` |
| `review_schedules` | 사용자·문제별 다음 복습 예정일 관리 | `id` (UUID), `user_id` (UUID), `question_id` (UUID), `next_review_at` (timestamptz), `created_at`, `updated_at` |

### 관계 및 저장 원칙 제안

- 사용자 1명은 여러 학습자료와 풀이 이력을 가질 수 있습니다.
- 학습자료 1개는 여러 추출 페이지와 여러 생성 문제에 연결됩니다.
- 문제 1개는 여러 `learning_attempts` 이력을 가질 수 있습니다.
- `question_mastery`는 사용자와 문제의 조합별 현재 상태 1건을 유지하는 안을 제안합니다. 복합 고유성 제약은 구현 전 검토합니다.
- `review_schedules`는 현재 예정일을 저장하는 사용자·문제별 일정으로 제안합니다. 복습 완료 여부와 기록은 `learning_attempts`의 복습 출처 및 시각으로 파생할 수 있습니다.
- `learning_attempts`는 새 풀이마다 추가하고 기존 행을 갱신하지 않습니다. `question_mastery`와 `review_schedules`는 새 이력을 반영해 현재 값을 갱신합니다.
- 복습 분류에서 사용하는 기한·숙련도 값은 사용자와 문제에 맞는 데이터만 대상으로 합니다.
- 계정별 요금제/결제 테이블은 결제가 MVP에서 제외되어 있어 현재 모델에 넣지 않았습니다. 플랜 배정·사용량 한도 집행 방식은 별도 결정이 필요합니다.

## 4. 복습 데이터 처리 흐름

1. 답안 제출 시 문제 ID, 사용자 ID, 답안, 정답 여부, 풀이 시간, 시각을 새 `learning_attempts` 행으로 저장합니다.
2. 해당 문제의 전체 이력을 이용해 정답 여부와 풀이 시간 기반 숙련도를 계산합니다. 문제 유형·난이도별 시간 차이도 고려합니다.
3. 현재 결과를 `question_mastery`에 반영하며 과거 풀이 이력은 유지합니다.
4. 새 숙련도에 따른 다음 복습 예정일을 `review_schedules`에 생성하거나 갱신합니다.
5. 오늘 복습·기한 초과·취약 문제 목록을 만들고, 기한 초과 문제를 우선 노출합니다.
6. 복습에서 제출한 풀이도 일반 풀이와 동일하게 이력화하고 다음 숙련도·일정에 반영합니다.

**계산식, 기준 시간, 숙련도 구간, 간격 값은 미결정입니다.** SM-2는 참고 가능성이 있을 뿐 채택된 알고리즘이 아닙니다.

## 5. PDF 및 AI 처리 설계 메모

- MVP 입력은 일반 텍스트 PDF입니다. PDF.js 추출 결과에 텍스트가 없으면 OCR을 시도하지 않고 실패 상태를 안내합니다.
- 페이지 순서를 보존하는 추출이 필요합니다. 파일 크기·페이지 수 제한, 암호화 PDF 정책, 원본 및 추출 텍스트 보관·삭제 기간은 미결정입니다.
- AI 요청에는 선택 자료의 추출 텍스트와 사용자가 선택한 유형·문항 수·난이도를 전달하는 안을 제안합니다.
- 반환 결과는 기대 형식인지 검증한 다음 문제로 저장합니다. 잘못된 응답이나 부분 결과는 오류·부분 상태로 사용자에게 표시해야 합니다.
- 모델명, 토큰·컨텍스트 한도, 재시도, 비용 상한, 요청 비율 제한은 아직 정하지 않았습니다.

## 6. 배포 및 환경 설정

- 소개 기획에는 Vercel 배포가 명시되어 있으나 실제 프로젝트에 Vercel 설정은 없습니다.
- Supabase URL·공개 anon key 등 클라이언트 설정과 서버 비밀 키를 구분하고, 비밀 값은 저장소에 커밋하지 않습니다.
- 배포 대상, 환경 변수 이름, 미리보기·프로덕션 프로젝트 분리는 Vercel 및 Supabase를 실제 선택할 때 결정합니다.
- API 키를 사용할 때는 서버 실행 위치와 접근 정책을 먼저 확정하고, 브라우저에서 직접 비밀 키를 사용하지 않습니다.

## 7. 미결정 사항

1. Supabase Auth·Database·Storage를 모두 사용할지, 프로젝트·리전·버킷 정책은 무엇인지
2. OpenAI API의 서버 측 호출을 Vercel Functions 또는 다른 승인된 서버 경로 중 어디에 둘지
3. PDF 업로드 크기·페이지 수, OCR 제외 확인 방식, 원본·추출 텍스트 보관 기간
4. AI 모델, 반환 JSON 형식, 비용·사용량·재시도·시간 제한
5. 질문 생성 세트 식별 및 문제 중복·재생성 정책
6. 풀이 시간 저장 단위, 화면 이탈·비활성 시간·이상치 처리
7. `mastery_value` 계산식·척도, 유형·난이도 기준 시간, 복습 간격·시간대
8. 계정 삭제 시 연결 자료·기록의 보존/삭제 및 통계 집계 정의
9. 실제 결제 없이 플랜과 Free·Student·Premium 한도를 처리할지 여부

이 초안은 위 결정을 내린 것으로 간주하지 않습니다. 데이터베이스 마이그레이션, 비밀 키 설정, 외부 API 연동은 기술 선택과 정책을 승인한 뒤 진행합니다.
