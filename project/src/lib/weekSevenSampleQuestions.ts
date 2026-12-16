import type { MultipleChoiceQuestion } from '../types/question'

export const weekSevenSampleSetId = 'week-seven-source-sample'

interface SampleQuestionContent {
  prompt: string
  choices: [string, string, string, string]
  correctChoiceIndex: number
  explanation: string
  concepts: string[]
  quote: string
  pageNumber: number
}

const sampleQuestionContent: SampleQuestionContent[] = [
  {
    prompt: 'JSX에 대한 설명으로 가장 적절한 것은 무엇인가요?',
    choices: [
      'JavaScript 코드 안에서 HTML과 비슷한 태그를 쓸 수 있게 해주는 문법이다.',
      '브라우저가 변환 없이 실행하는 별도의 HTML 파일 형식이다.',
      'React 컴포넌트를 저장하는 데이터베이스 형식이다.',
      'CSS 선택자를 JavaScript 함수로 바꾸는 규칙이다.',
    ],
    correctChoiceIndex: 0,
    explanation: '교안은 JSX를 JavaScript 코드 안에서 HTML과 비슷한 태그를 쓰게 해주는 문법으로 설명합니다.',
    concepts: ['JSX', 'JavaScript XML'],
    quote: 'JSX는 자바스크립트 코드 안에 HTML과 비슷한 태그를 바로 쓸 수 있게 해주는 문법이다.',
    pageNumber: 2,
  },
  {
    prompt: '교안에서 JSX를 브라우저가 이해할 수 있는 코드로 변환한다고 설명한 도구는 무엇인가요?',
    choices: [
      'Vite(esbuild)',
      'Supabase',
      'PDF.js',
      'Tailwind CSS',
    ],
    correctChoiceIndex: 0,
    explanation: '교안에 따르면 Vite(esbuild)는 코드를 저장할 때 JSX를 일반 JavaScript 함수 호출로 변환합니다.',
    concepts: ['Vite', 'esbuild', 'JSX 변환'],
    quote: 'Vite(esbuild)가 JSX를 브라우저가 이해할 수 있는 일반 자바스크립트 함수 호출로 자동 변환해준다.',
    pageNumber: 2,
  },
  {
    prompt: 'React 컴포넌트에서 Props의 주된 역할은 무엇인가요?',
    choices: [
      '부모 컴포넌트가 자식 컴포넌트에 데이터를 전달한다.',
      '브라우저의 주소를 자동으로 변경한다.',
      'PDF 파일에서 텍스트를 추출한다.',
      '컴포넌트의 CSS를 데이터베이스에 저장한다.',
    ],
    correctChoiceIndex: 0,
    explanation: '교안은 Props를 부모 컴포넌트가 자식 컴포넌트에 데이터를 전달하는 방법으로 설명합니다.',
    concepts: ['Props', '컴포넌트 데이터 전달'],
    quote: 'Props(properties)는 부모 컴포넌트가 자식 컴포넌트에게 데이터를 전달하는 방법이다.',
    pageNumber: 2,
  },
  {
    prompt: '교안에서 함수형 컴포넌트 이름의 작성 규칙으로 안내한 내용은 무엇인가요?',
    choices: [
      '항상 대문자로 시작한다.',
      '항상 숫자로 시작한다.',
      '모두 소문자로만 작성한다.',
      '파일 확장자와 같은 이름으로 작성한다.',
    ],
    correctChoiceIndex: 0,
    explanation: '교안은 Greeting, ProductCard처럼 컴포넌트 이름을 대문자로 시작한다고 안내합니다.',
    concepts: ['함수형 컴포넌트', '컴포넌트 이름'],
    quote: '컴포넌트 이름은 항상 대문자로 시작한다.',
    pageNumber: 3,
  },
  {
    prompt: 'imageUrl을 전달하지 않은 카드에 표시할 수 있는 기본값으로 교안이 제시한 것은 무엇인가요?',
    choices: [
      '기본 이모지나 기본 이미지',
      '빈 화면만 표시',
      '오류 페이지로 자동 이동',
      '새 PDF 파일을 자동 업로드',
    ],
    correctChoiceIndex: 0,
    explanation: '교안은 선택적 imageUrl이 없을 때 기본 이모지나 기본 이미지를 보여주는 연습을 제안합니다.',
    concepts: ['선택적 Props', '기본값'],
    quote: 'imageUrl이 없을 때는 기본 이모지나 기본 이미지가 보이도록',
    pageNumber: 6,
  },
]

export function createWeekSevenSampleQuestions(setId: string): MultipleChoiceQuestion[] {
  return sampleQuestionContent.map((content, index) => {
    const position = index + 1
    const id = `${setId}-question-${position}`
    const choices = content.choices.map((text, choiceIndex) => ({
      id: `${id}-choice-${choiceIndex + 1}`,
      text,
    }))
    const correctChoice = choices[content.correctChoiceIndex]

    if (!correctChoice) {
      throw new Error(`시연 문항 ${position}의 정답 선택지를 찾지 못했습니다.`)
    }

    return {
      id,
      setId,
      position,
      type: 'multiple_choice',
      prompt: content.prompt,
      choices,
      correctOptionId: correctChoice.id,
      explanation: content.explanation,
      concepts: content.concepts,
      evidence: [{ pageNumber: content.pageNumber, quote: content.quote }],
    }
  })
}
