import { Card } from './Card'
import { Icon, type IconName } from './Icon'

type MetricTone = 'blue' | 'purple' | 'amber' | 'green'

interface MetricCardProps {
  helper: string
  icon: IconName
  label: string
  tone?: MetricTone
  value: string
}

const toneClasses: Record<MetricTone, string> = {
  blue: 'bg-brand-50 text-brand-600',
  purple: 'bg-violet-50 text-violet-600',
  amber: 'bg-amber-50 text-amber-600',
  green: 'bg-emerald-50 text-emerald-600',
}

export function MetricCard({ helper, icon, label, tone = 'blue', value }: MetricCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink-muted">{label}</p>
          <p className="mt-3 text-2xl font-bold tracking-tight text-ink">{value}</p>
        </div>
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${toneClasses[tone]}`}>
          <Icon name={icon} />
        </span>
      </div>
      <p className="mt-3 text-xs leading-5 text-ink-subtle">{helper}</p>
    </Card>
  )
}
