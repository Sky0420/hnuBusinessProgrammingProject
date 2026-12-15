import { Card } from './components/ui/Card'
import { Button } from './components/ui/Button'
import { TextInput } from './components/ui/TextInput'
import { AppLayout } from './components/layout/AppLayout'

function App() {
  return (
    <AppLayout>
      <div className="page-container py-12 sm:py-16 lg:py-20">
        <section id="main-content" aria-labelledby="page-title" className="max-w-3xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-brand-600">
            Project foundation
          </p>
          <h1 id="page-title" className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            서비스 화면보다 먼저,<br className="hidden sm:block" /> 공통 기반을 준비합니다.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-ink-muted sm:text-base">
            이 단계에서는 반응형 레이아웃과 공통 디자인 요소만 구성합니다.
            공식 요구사항과 화면 설계가 확인되기 전까지 학습 기능은 구현하지 않습니다.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3 py-2 text-xs font-medium text-brand-700">
            <span className="h-2 w-2 rounded-full bg-brand-500" aria-hidden="true" />
            2단계 · 공통 디자인 시스템
          </div>
        </section>

        <section id="design-system" aria-labelledby="design-system-title" className="mt-12 sm:mt-16">
          <div className="mb-5">
            <h2 id="design-system-title" className="text-xl font-bold tracking-tight sm:text-2xl">
              공통 UI 미리보기
            </h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              아래 컨트롤은 디자인 시스템 확인용 예시이며, 실제 학습 기능과 연결되어 있지 않습니다.
            </p>
          </div>

          <Card className="p-5 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-ink">버튼 스타일</h3>
                <p className="mt-1 text-xs leading-5 text-ink-muted">공통 버튼 컴포넌트의 기본 변형입니다.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button type="button">Primary</Button>
                  <Button type="button" variant="secondary">Secondary</Button>
                  <Button type="button" variant="outline">Outline</Button>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-ink">입력 필드</h3>
                <p className="mt-1 text-xs leading-5 text-ink-muted">레이블과 안내 문구를 지원하는 입력 컴포넌트입니다.</p>
                <div className="mt-4 grid gap-4">
                  <TextInput
                    id="preview-text-input"
                    label="기본 입력 필드"
                    placeholder="예시 텍스트"
                    hint="미리보기용 입력 필드이며 저장되거나 전송되지 않습니다."
                  />
                  <TextInput
                    id="preview-disabled-input"
                    label="비활성 입력 필드"
                    defaultValue="비활성 상태 예시"
                    disabled
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-line pt-7">
              <h3 className="text-sm font-semibold text-ink">카드와 타이포그래피</h3>
              <p className="mt-1 text-xs leading-5 text-ink-muted">색상 토큰과 여백을 공유하는 기본 콘텐츠 카드입니다.</p>
              <Card className="mt-4 max-w-xl p-5">
                <p className="text-xs font-semibold text-brand-600">공통 카드</p>
                <h4 className="mt-2 text-lg font-bold tracking-tight text-ink">화면 설계에 재사용할 수 있어요.</h4>
                <p className="mt-2 text-sm leading-6 text-ink-muted">
                  실제 서비스 화면은 확인된 요구사항에 맞춰 다음 단계에서 구성합니다.
                </p>
              </Card>
            </div>
          </Card>
        </section>
      </div>
    </AppLayout>
  )
}

export default App
