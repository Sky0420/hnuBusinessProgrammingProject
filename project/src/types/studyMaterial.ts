export type StudyMaterialStatus = 'processing' | 'completed' | 'failed'

export interface ExtractedPage {
  pageNumber: number
  text: string
}

export interface StudyMaterial {
  id: string
  fileName: string
  fileSizeBytes: number
  pageCount: number
  status: StudyMaterialStatus
  createdAt: string
  originalFile: Blob
  extractedPages: ExtractedPage[]
  errorMessage: string | null
}

export interface PdfProgress {
  currentPage: number
  totalPages: number
}
