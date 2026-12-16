import { useEffect, useState } from 'react'
import {
  extractPdfPages,
  validatePdfFile,
} from '../lib/pdfProcessor'
import {
  deleteStoredMaterial,
  getStoredMaterials,
  saveStoredMaterial,
} from '../lib/studyMaterialStore'
import type {
  PdfProgress,
  StudyMaterial,
} from '../types/studyMaterial'

const bundledFileName = '7주차_교안.pdf'
const bundledMaterialId = 'bundled-week-7-material'
const bundledMaterialMarker = 'ai-study-mate:week-7-material-loaded'

export interface StudyMaterialsState {
  materials: StudyMaterial[]
  isLoading: boolean
  uploadError: string | null
  loadError: string | null
  progressById: Record<string, PdfProgress>
  uploadFile: (file: File) => Promise<void>
  retryMaterial: (id: string) => Promise<void>
  deleteMaterial: (id: string) => Promise<void>
  clearUploadError: () => void
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

function sortMaterials(materials: StudyMaterial[]): StudyMaterial[] {
  return [...materials].sort((left, right) => right.createdAt.localeCompare(left.createdAt))
}

function hasBundledMaterialBeenLoaded(): boolean {
  try {
    return window.localStorage.getItem(bundledMaterialMarker) === 'true'
  } catch {
    return false
  }
}

function markBundledMaterialAsLoaded(): boolean {
  try {
    window.localStorage.setItem(bundledMaterialMarker, 'true')
    return true
  } catch {
    return false
  }
}

async function loadBundledMaterial(): Promise<StudyMaterial> {
  const response = await fetch('/materials/week-7-lecture.pdf')
  if (!response.ok) {
    throw new Error('기본 학습자료 PDF를 불러오지 못했습니다.')
  }

  const file = new File([await response.blob()], bundledFileName, { type: 'application/pdf' })
  await validatePdfFile(file, file.name)

  const processingMaterial: StudyMaterial = {
    id: bundledMaterialId,
    fileName: file.name,
    fileSizeBytes: file.size,
    pageCount: 0,
    status: 'processing',
    createdAt: new Date().toISOString(),
    originalFile: file,
    extractedPages: [],
    errorMessage: null,
  }

  await saveStoredMaterial(processingMaterial)

  try {
    const extractedPages = await extractPdfPages(file, () => undefined)
    const completedMaterial: StudyMaterial = {
      ...processingMaterial,
      pageCount: extractedPages.length,
      status: 'completed',
      extractedPages,
    }
    await saveStoredMaterial(completedMaterial)
    return completedMaterial
  } catch (error) {
    const failedMaterial: StudyMaterial = {
      ...processingMaterial,
      status: 'failed',
      errorMessage: errorMessage(error, 'PDF 텍스트 추출 중 알 수 없는 오류가 발생했습니다.'),
    }
    await saveStoredMaterial(failedMaterial)
    return failedMaterial
  }
}

export function useStudyMaterials(): StudyMaterialsState {
  const [materials, setMaterials] = useState<StudyMaterial[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [progressById, setProgressById] = useState<Record<string, PdfProgress>>({})

  useEffect(() => {
    let isMounted = true

    async function loadMaterials() {
      try {
        const storedMaterials = await getStoredMaterials()
        const recoveredMaterials: StudyMaterial[] = []

        for (const material of storedMaterials) {
          if (material.status !== 'processing') {
            recoveredMaterials.push(material)
            continue
          }

          const interruptedMaterial: StudyMaterial = {
            ...material,
            status: 'failed',
            errorMessage: '텍스트 추출이 중단되었습니다. 다시 추출을 눌러 처리해 주세요.',
          }

          try {
            await saveStoredMaterial(interruptedMaterial)
          } catch (error) {
            if (isMounted) {
              setLoadError(errorMessage(error, '중단된 분석 상태를 저장하지 못했습니다.'))
            }
          }

          recoveredMaterials.push(interruptedMaterial)
        }

        const bundledMaterialExists = recoveredMaterials.some(
          (material) => material.fileName === bundledFileName,
        )
        if (bundledMaterialExists) {
          if (!markBundledMaterialAsLoaded() && isMounted) {
            setLoadError('기본 학습자료 등록 상태를 브라우저에 기억하지 못했습니다.')
          }
        } else if (!hasBundledMaterialBeenLoaded()) {
          try {
            recoveredMaterials.push(await loadBundledMaterial())
            if (!markBundledMaterialAsLoaded() && isMounted) {
              setLoadError('기본 학습자료 등록 상태를 브라우저에 기억하지 못했습니다.')
            }
          } catch (error) {
            if (isMounted) {
              setLoadError(errorMessage(error, '기본 학습자료를 등록하지 못했습니다.'))
            }
          }
        }

        if (isMounted) {
          setMaterials(sortMaterials(recoveredMaterials))
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(errorMessage(error, '학습자료 목록을 불러오지 못했습니다.'))
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadMaterials()

    return () => {
      isMounted = false
    }
  }, [])

  function replaceMaterial(material: StudyMaterial) {
    setMaterials((current) =>
      sortMaterials([material, ...current.filter((item) => item.id !== material.id)]),
    )
  }

  function clearProgress(id: string) {
    setProgressById((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
  }

  async function analyzeMaterial(material: StudyMaterial) {
    setProgressById((current) => ({
      ...current,
      [material.id]: { currentPage: 0, totalPages: 0 },
    }))

    try {
      const extractedPages = await extractPdfPages(material.originalFile, (currentPage, totalPages) => {
        setProgressById((current) => ({
          ...current,
          [material.id]: { currentPage, totalPages },
        }))
      })

      const completedMaterial: StudyMaterial = {
        ...material,
        pageCount: extractedPages.length,
        status: 'completed',
        extractedPages,
        errorMessage: null,
      }

      await saveStoredMaterial(completedMaterial)
      replaceMaterial(completedMaterial)
    } catch (error) {
      const failedMaterial: StudyMaterial = {
        ...material,
        status: 'failed',
        extractedPages: [],
        errorMessage: errorMessage(error, 'PDF 텍스트 추출 중 알 수 없는 오류가 발생했습니다.'),
      }

      try {
        await saveStoredMaterial(failedMaterial)
        replaceMaterial(failedMaterial)
      } catch (saveError) {
        const failedToPersist: StudyMaterial = {
          ...failedMaterial,
          errorMessage: `${failedMaterial.errorMessage} 추출 실패 상태도 저장하지 못했습니다. ${errorMessage(saveError, '저장 공간을 확인해 주세요.')}`,
        }
        replaceMaterial(failedToPersist)
        setUploadError(failedToPersist.errorMessage)
      }
    } finally {
      clearProgress(material.id)
    }
  }

  async function uploadFile(file: File): Promise<void> {
    setUploadError(null)

    try {
      await validatePdfFile(file, file.name)
    } catch (error) {
      setUploadError(errorMessage(error, '선택한 파일을 PDF로 확인하지 못했습니다.'))
      return
    }

    const material: StudyMaterial = {
      id: crypto.randomUUID(),
      fileName: file.name,
      fileSizeBytes: file.size,
      pageCount: 0,
      status: 'processing',
      createdAt: new Date().toISOString(),
      originalFile: file,
      extractedPages: [],
      errorMessage: null,
    }

    try {
      await saveStoredMaterial(material)
    } catch (error) {
      setUploadError(errorMessage(error, 'PDF 원본을 브라우저에 저장하지 못했습니다.'))
      return
    }

    replaceMaterial(material)
    await analyzeMaterial(material)
  }

  async function retryMaterial(id: string): Promise<void> {
    setUploadError(null)
    const existingMaterial = materials.find((material) => material.id === id)

    if (!existingMaterial) {
      setUploadError('다시 분석할 자료를 찾지 못했습니다. 목록을 새로고침해 주세요.')
      return
    }

    try {
      await validatePdfFile(existingMaterial.originalFile, existingMaterial.fileName)
    } catch (error) {
      setUploadError(errorMessage(error, '저장된 PDF를 다시 확인하지 못했습니다.'))
      return
    }

    const processingMaterial: StudyMaterial = {
      ...existingMaterial,
      pageCount: 0,
      status: 'processing',
      extractedPages: [],
      errorMessage: null,
    }

    try {
      await saveStoredMaterial(processingMaterial)
    } catch (error) {
      setUploadError(errorMessage(error, '다시 분석 상태를 저장하지 못했습니다.'))
      return
    }

    replaceMaterial(processingMaterial)
    await analyzeMaterial(processingMaterial)
  }

  async function deleteMaterial(id: string): Promise<void> {
    setUploadError(null)

    try {
      await deleteStoredMaterial(id)
      setMaterials((current) => current.filter((material) => material.id !== id))
      clearProgress(id)
    } catch (error) {
      setUploadError(errorMessage(error, '학습자료를 삭제하지 못했습니다.'))
    }
  }

  return {
    materials,
    isLoading,
    uploadError,
    loadError,
    progressById,
    uploadFile,
    retryMaterial,
    deleteMaterial,
    clearUploadError: () => setUploadError(null),
  }
}
