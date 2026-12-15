import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { demoMaterials } from '../data/demoData'
import type { PageActions } from '../types/navigation'

export function MaterialsPage({ onNotice, onNavigate }: PageActions) {
  const [selectedFileName, setSelectedFileName] = useState('')

  return (
    <div className="space-y-6">
      <PageHeader
        description="PDF 선택과 자료 목록 화면을 미리 확인할 수 있습니다. 실제 파일 업로드와 텍스트 분석은 아직 구현되지 않았습니다."
        eyebrow="학습 공간 · 시연 데이터"
        title="학습자료 관리"
      />

      <Card className="p-5 sm:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-base font-bold">PDF 학습자료 등록</h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              일반 텍스트 PDF를 선택하는 화면 예시입니다. 선택한 파일은 업로드되거나 저장되지 않습니다.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50">
              <Icon name="file" />
              PDF 파일 선택
              <input
                accept="application/pdf,.pdf"
                className="sr-only"
                onChange={(event) => setSelectedFileName(event.currentTarget.files?.[0]?.name ?? '')}
                type="file"
              />
            </label>
            <Button
              onClick={() =>
                onNotice(
                  selectedFileName
                    ? `${selectedFileName}: 시연 화면에서는 파일을 업로드하거나 분석하지 않습니다.`
                    : '시연 화면입니다. PDF 업로드와 분석 기능은 아직 구현되지 않았습니다.',
                )
              }
              variant="secondary"
            >
              자료 등록
            </Button>
          </div>
        </div>
        {selectedFileName && (
          <p className="mt-4 rounded-xl bg-page px-4 py-3 text-sm text-ink-muted" role="status">
            선택된 파일명: <span className="font-semibold text-ink">{selectedFileName}</span> · 브라우저에서만 표시됩니다.
          </p>
        )}
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50 p-4 text-amber-800">
          <Icon className="mt-0.5" name="clock" />
          <p className="text-xs leading-5">
            OCR은 지원하지 않습니다. 이 화면의 분석 상태는 예시이며 실제 파일 처리 결과가 아닙니다.
          </p>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-bold">등록된 학습자료</h2>
            <p className="mt-1 text-xs text-ink-muted">목록은 모두 시연용 예시입니다.</p>
          </div>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">예시 3개</span>
        </div>
        <div className="divide-y divide-line">
          {demoMaterials.map((material) => (
            <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6" key={material.id}>
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon name="file" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{material.name}</p>
                  <p className="mt-1 text-xs text-ink-muted">{material.detail}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">{material.status}</span>
                <Button onClick={() => onNavigate('generation')} size="sm" variant="outline">
                  문제 만들기
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
