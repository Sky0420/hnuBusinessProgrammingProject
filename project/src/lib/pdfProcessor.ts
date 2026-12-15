import type { ExtractedPage } from '../types/studyMaterial'

export const MAX_PDF_SIZE_BYTES = 20 * 1024 * 1024
export const MAX_PDF_PAGES = 100

type PdfProcessingErrorCode =
  | 'invalid_file'
  | 'file_too_large'
  | 'too_many_pages'
  | 'no_text'
  | 'read_failed'

export class PdfProcessingError extends Error {
  readonly code: PdfProcessingErrorCode

  constructor(
    code: PdfProcessingErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'PdfProcessingError'
    this.code = code
  }
}

export async function validatePdfFile(file: Blob, fileName: string): Promise<void> {
  if (file.size === 0 || !fileName.toLowerCase().endsWith('.pdf')) {
    throw new PdfProcessingError(
      'invalid_file',
      'PDF 파일만 등록할 수 있습니다. 파일 확장자와 내용을 확인해 주세요.',
    )
  }

  if (file.size > MAX_PDF_SIZE_BYTES) {
    throw new PdfProcessingError('file_too_large', 'PDF 파일은 20MB 이하만 등록할 수 있습니다.')
  }

  const header = new TextDecoder('ascii').decode(await file.slice(0, 1024).arrayBuffer())
  if (!header.includes('%PDF-')) {
    throw new PdfProcessingError(
      'invalid_file',
      '선택한 파일의 내용이 PDF 형식이 아닙니다. 올바른 PDF 파일을 선택해 주세요.',
    )
  }
}

export async function extractPdfPages(
  file: Blob,
  onProgress: (currentPage: number, totalPages: number) => void,
): Promise<ExtractedPage[]> {
  let destroyLoadingTask: (() => Promise<void>) | undefined

  try {
    const [pdfjs, workerUrl] = await Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ])
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl.default
    const data = new Uint8Array(await file.arrayBuffer())
    const loadingTask = pdfjs.getDocument({ data })
    destroyLoadingTask = () => loadingTask.destroy()
    const pdf = await loadingTask.promise

    if (pdf.numPages > MAX_PDF_PAGES) {
      throw new PdfProcessingError(
        'too_many_pages',
        'PDF는 100페이지 이하만 등록할 수 있습니다.',
      )
    }

    const pages: ExtractedPage[] = []
    onProgress(0, pdf.numPages)

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber)
      const content = await page.getTextContent()
      const text = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()

      pages.push({ pageNumber, text })
      onProgress(pageNumber, pdf.numPages)
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0))
    }

    if (!pages.some((page) => page.text.length > 0)) {
      throw new PdfProcessingError(
        'no_text',
        '텍스트를 찾을 수 없는 PDF입니다. OCR은 지원하지 않으므로 텍스트가 포함된 PDF를 선택해 주세요.',
      )
    }

    return pages
  } catch (error) {
    if (error instanceof PdfProcessingError) {
      throw error
    }

    throw new PdfProcessingError(
      'read_failed',
      'PDF를 읽거나 분석하지 못했습니다. 파일이 손상되었거나 암호가 설정되어 있는지 확인해 주세요.',
    )
  } finally {
    if (destroyLoadingTask) {
      await destroyLoadingTask()
    }
  }
}
