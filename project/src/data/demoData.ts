export const demoMaterials = [
  { id: 'material-1', name: '데이터베이스 개론.pdf', detail: '24페이지 · 2025년 5월 12일', status: '분석 완료 · 예시' },
  { id: 'material-2', name: '경영학 강의 노트.pdf', detail: '18페이지 · 2025년 5월 10일', status: '분석 완료 · 예시' },
  { id: 'material-3', name: '마케팅 중간고사 정리.pdf', detail: '32페이지 · 2025년 5월 8일', status: '확인 필요 · 예시' },
]

export const demoQuestion = {
  question: '데이터베이스 정규화의 주된 목적으로 가장 적절한 것은 무엇인가요?',
  choices: [
    { id: 'a', label: '데이터의 중복을 줄이고 갱신 이상을 방지한다.' },
    { id: 'b', label: '모든 조회 쿼리의 실행 속도를 항상 높인다.' },
    { id: 'c', label: '테이블의 개수를 가능한 한 줄인다.' },
    { id: 'd', label: '데이터베이스의 보안 설정을 자동으로 구성한다.' },
  ],
}

export const demoMistakes = [
  { id: 'mistake-1', topic: '데이터베이스 정규화', material: '데이터베이스 개론.pdf', date: '오늘 · 예시' },
  { id: 'mistake-2', topic: '시장 세분화의 기준', material: '마케팅 중간고사 정리.pdf', date: '어제 · 예시' },
  { id: 'mistake-3', topic: '재무제표의 구성 요소', material: '경영학 강의 노트.pdf', date: '5월 10일 · 예시' },
]

export const demoReviewGroups = [
  {
    id: 'overdue',
    title: '기한 초과',
    description: '먼저 확인하면 좋은 문제',
    count: '2문제',
    tone: 'rose',
    items: ['관계형 데이터베이스의 키 종류', '시장 세분화의 기준'],
  },
  {
    id: 'today',
    title: '오늘 복습',
    description: '오늘 예정된 복습',
    count: '4문제',
    tone: 'blue',
    items: ['데이터베이스 정규화', '재무제표의 구성 요소'],
  },
  {
    id: 'weak',
    title: '취약 문제',
    description: '반복 확인이 필요한 항목',
    count: '3문제',
    tone: 'amber',
    items: ['시장 세분화의 기준', '관계형 데이터베이스의 키 종류'],
  },
  {
    id: 'complete',
    title: '오늘 완료',
    description: '오늘 풀이한 복습 예시',
    count: '1문제',
    tone: 'green',
    items: ['마케팅 믹스의 4P'],
  },
]
