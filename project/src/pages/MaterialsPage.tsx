import { useState, type ChangeEvent } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { demoMaterials } from '../data/demoData'
import type { StudyMaterialsState } from '../hooks/useStudyMaterials'
import type { StudyMaterial } from '../types/studyMaterial'
import type { PageActions } from '../types/navigation'

type MaterialsPageProps = PageActions & StudyMaterialsState

const statusClasses = {
  processing: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
  failed: 'bg-rose-50 text-rose-700',
}

const statusLabels = {
  processing: '분석 중',
  completed: '분석 완료',
  failed: '분석 실패',
}

function formatFileSize(size: number): string {
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.ceil(size / 1024))}KB`
  }
  return `${(size / (1024 * 1024)).toFixed(1)}MB`
}

function formatCreatedAt(value: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function MaterialCard({
  material,
  progress,
  onDelete,
  onRetry,
}: {
  material: StudyMaterial
  progress?: { currentPage: number; totalPages: number }
  onDelete: (id: string) => Promise<void>
  onRetry: (id: string) => Promise<void>
}) {
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewPage, setPreviewPage] = useState(1)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const selectedPage = material.extractedPages.find((page) => page.pageNumber === previewPage)
  const progressPercent =
    progress && progress.totalPages > 0
      ? Math.round((progress.currentPage / progress.totalPages) * 100)
      : 0

  return (
    <Card className="min-w-0 p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
            <Icon name="file" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="break-all text-sm font-bold text-ink">{material.fileName}</h2>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusClasses[material.status]}`}>
                {statusLabels[material.status]}
              </span>
            </div>
            <p className="mt-1 text-xs leading-5 text-ink-muted">
              {formatFileSize(material.fileSizeBytes)}
              {material.pageCount > 0 ? ` · ${material.pageCount}페이지` : ''}
              {' · '}
              {formatCreatedAt(material.createdAt)}
            </p>
            {material.status === 'processing' && (
              <div className="mt-3 max-w-md">
                {progress && progress.totalPages > 0 ? (
                  <>
                    <div className="mb-1 flex justify-between text-[11px] text-ink-muted">
                      <span>페이지별 텍스트 추출 중</span>
                      <span>{progress.currentPage}/{progress.totalPages}</span>
                    </div>
                    <div
                      aria-label="PDF 텍스트 추출 진행 상황"
                      aria-valuemax={progress.totalPages}
                      aria-valuemin={0}
                      aria-valuenow={progress.currentPage}
                      className="h-1.5 overflow-hidden rounded-full bg-brand-100"
                      role="progressbar"
                    >
                      <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${progressPercent}%` }} />
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-ink-muted" role="status">PDF를 확인하고 있습니다…</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {material.status === 'completed' && (
            <Button
              aria-expanded={previewOpen}
              onClick={() => setPreviewOpen((open) => !open)}
              size="sm"
              variant="outline"
            >
              {previewOpen ? '미리보기 닫기' : '텍스트 미리보기'}
            </Button>
          )}
          {material.status === 'failed' && (
            <Button onClick={() => void onRetry(material.id)} size="sm" variant="secondary">
              다시 분석
            </Button>
          )}
          {confirmDelete ? (
            <>
              <span className="text-xs font-medium text-rose-700">원본과 텍스트를 삭제할까요?</span>
              <Button
                onClick={() => {
                  void onDelete(material.id)
                  setConfirmDelete(false)
                  setPreviewOpen(false)
                }}
                size="sm"
                variant="outline"
              >
                삭제 확인
              </Button>
              <Button onClick={() => setConfirmDelete(false)} size="sm" variant="ghost">
                취소
              </Button>
            </>
          ) : (
            <Button
              disabled={material.status === 'processing'}
              onClick={() => setConfirmDelete(true)}
              size="sm"
              variant="ghost"
            >
              삭제
            </Button>
          )}
        </div>
      </div>

      {material.errorMessage && (
        <div className="mt-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800" role="alert">
          <p>{material.errorMessage}</p>
          {material.status === 'failed' && (
            <p className="mt-1 font-medium">원본 파일은 브라우저에 남아 있습니다. 다시 분석하거나 자료를 삭제할 수 있습니다.</p>
          )}
        </div>
      )}

      {previewOpen && material.status === 'completed' && (
        <section aria-label={`${material.fileName} 텍스트 미리보기`} className="mt-5 border-t border-line pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-sm font-bold">추출 텍스트 미리보기</h3>
              <p className="mt-1 text-xs text-ink-muted">페이지별로 추출된 텍스트입니다. 자료는 이 브라우저에 저장됩니다.</p>
            </div>
            <label className="grid gap-1 text-xs font-medium text-ink-muted" htmlFor={`preview-page-${material.id}`}>
              페이지 선택
              <select
                className="min-h-9 rounded-lg border border-line bg-white px-3 text-sm text-ink"
                id={`preview-page-${material.id}`}
                onChange={(event) => setPreviewPage(Number(event.currentTarget.value))}
                value={previewPage}
              >
                {material.extractedPages.map((page) => (
                  <option key={page.pageNumber} value={page.pageNumber}>페이지 {page.pageNumber}</option>
                ))}
              </select>
            </label>
          </div>
          <pre className="mt-4 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-2xl bg-page p-4 text-xs leading-6 text-ink">
            {selectedPage?.text || '이 페이지에서는 텍스트를 추출하지 못했습니다.'}
          </pre>
        </section>
      )}
    </Card>
  )
}

export function MaterialsPage({
  onNavigate,
  materials,
  isLoading,
  uploadError,
  loadError,
  progressById,
  uploadFile,
  retryMaterial,
  deleteMaterial,
  clearUploadError,
}: MaterialsPageProps) {
  const hasProcessingMaterial = materials.some((material) => material.status === 'processing')

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''

    if (file) {
      void uploadFile(file)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description="PDF 원본과 페이지별 텍스트를 이 브라우저에 저장합니다. 서버 업로드나 OCR은 사용하지 않습니다."
        eyebrow="학습 공간 · 로컬 저장"
        title="학습자료 관리"
      />

      <Card className="p-5 sm:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-base font-bold">PDF 학습자료 등록</h2>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              최대 20MB, 100페이지의 일반 텍스트 PDF를 지원합니다. 스캔 이미지의 OCR은 지원하지 않습니다.
            </p>
            <p className="mt-1 text-xs leading-5 text-ink-subtle">
              브라우저를 바꾸거나 사이트 데이터를 삭제하면 로컬 자료에 접근할 수 없게 됩니다.
            </p>
          </div>
          <label
            className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50 ${
              isLoading || hasProcessingMaterial ? 'cursor-not-allowed opacity-50' : ''
            }`}
            htmlFor="pdf-upload"
          >
            <Icon name="file" />
            {hasProcessingMaterial ? '분석 중…' : 'PDF 파일 선택'}
            <input
              accept="application/pdf,.pdf"
              className="sr-only"
              disabled={isLoading || hasProcessingMaterial}
              id="pdf-upload"
              onChange={handleFileChange}
              type="file"
            />
          </label>
        </div>
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4 text-brand-800">
          <Icon className="mt-0.5" name="check" />
          <p className="text-xs leading-5">
            PDF 원본과 페이지별 추출 텍스트는 IndexedDB에 저장됩니다. 별도 로그인 없이 이 브라우저에서만 확인할 수 있습니다.
          </p>
        </div>
      </Card>

      {(uploadError || loadError) && (
        <div className="flex items-start justify-between gap-4 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
          <p>{uploadError || loadError}</p>
          {uploadError && (
            <Button className="shrink-0" onClick={clearUploadError} size="sm" variant="ghost">
              닫기
            </Button>
          )}
        </div>
      )}

      <section aria-labelledby="materials-title" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold" id="materials-title">내 학습자료</h2>
            <p className="mt-1 text-xs text-ink-muted">IndexedDB에서 복원한 자료와 처리 상태</p>
          </div>
          <span className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700">
            {materials.length}개
          </span>
        </div>

        {isLoading ? (
          <Card className="p-8 text-center text-sm text-ink-muted" role="status">
            저장된 학습자료를 불러오는 중입니다…
          </Card>
        ) : materials.length > 0 ? (
          <div className="grid gap-4">
            {materials.map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                onDelete={deleteMaterial}
                onRetry={retryMaterial}
                progress={progressById[material.id]}
              />
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center sm:p-10">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
              <Icon name="file" />
            </span>
            <h3 className="mt-4 text-sm font-bold">저장된 학습자료가 없습니다.</h3>
            <p className="mt-2 text-xs leading-5 text-ink-muted">
              PDF를 선택하면 분석 상태와 결과가 이 브라우저의 IndexedDB에 저장됩니다.
            </p>
          </Card>
        )}
      </section>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-bold">화면 예시 자료</h2>
            <p className="mt-1 text-xs text-ink-muted">기존 목업 데이터를 구분해 보존했습니다. 실제 파일이 아닙니다.</p>
          </div>
          <span className="rounded-full bg-page px-3 py-1 text-xs font-bold text-ink-muted">시연용</span>
        </div>
        <div className="divide-y divide-line">
          {demoMaterials.map((material) => (
            <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6" key={material.id}>
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-page text-ink-muted">
                  <Icon name="file" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{material.name}</p>
                  <p className="mt-1 text-xs text-ink-muted">{material.detail} · 목업</p>
                </div>
              </div>
              <Button onClick={() => onNavigate('generation')} size="sm" variant="outline">
                생성 화면 보기
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
