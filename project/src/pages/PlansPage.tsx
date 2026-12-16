import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'

interface Plan {
  name: string
  price: string
  description: string
  features: string[]
  highlighted?: boolean
}

const plans: Plan[] = [
  {
    name: 'Free',
    price: '무료',
    description: '기본 학습 기능을 체험하는 요금제 제안',
    features: [
      '월 30문제 생성',
      '학습자료 1개 등록',
      '기본 오답노트',
      '기본 학습 통계',
    ],
  },
  {
    name: 'Student',
    price: '월 9,900원',
    description: '꾸준한 학습 관리를 위한 요금제 제안',
    features: [
      '월 300문제 생성',
      '학습자료 확장 등록',
      '맞춤형 복습 관리',
      '상세 학습 통계',
      '취약 개념 분석',
    ],
    highlighted: true,
  },
  {
    name: 'Premium',
    price: '월 19,900원',
    description: '모든 기능을 무제한으로 이용하는 요금제 제안',
    features: ['모든 기능 무제한'],
  },
]

export function PlansPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        description="AI Study Mate 요금제와 기능 구성을 확인하세요."
        eyebrow="서비스 정보"
        title="요금제 안내"
      />

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
        <Icon className="mt-0.5" name="credit-card" />
        <p>
          아래 요금과 기능은 기획안에 따른 제안입니다. 현재 버전은 결제·구독 신청이나 요금제별 사용 제한을 제공하지 않습니다.
        </p>
      </div>

      <section aria-label="요금제 비교" className="grid gap-5 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card
            className={`flex h-full flex-col p-5 sm:p-6 ${
              plan.highlighted ? 'border-brand-300 ring-1 ring-brand-100' : ''
            }`}
            key={plan.name}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-ink">{plan.name}</h2>
                <p className="mt-1 text-xs leading-5 text-ink-muted">{plan.description}</p>
              </div>
              {plan.highlighted && (
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
                  학생 추천안
                </span>
              )}
            </div>

            <p className="mt-6 text-2xl font-bold text-ink">{plan.price}</p>

            <ul className="mt-5 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li className="flex items-start gap-2 text-sm text-ink-muted" key={feature}>
                  <Icon className="mt-0.5 h-4 w-4 text-emerald-600" name="check" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <p className="mt-6 border-t border-line pt-4 text-xs text-ink-subtle">
              결제 기능 미제공
            </p>
          </Card>
        ))}
      </section>
    </div>
  )
}
