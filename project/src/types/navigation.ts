export type PageId =
  | 'dashboard'
  | 'materials'
  | 'generation'
  | 'practice'
  | 'mistakes'
  | 'review'
  | 'statistics'

export interface PageActions {
  onNavigate: (page: PageId) => void
  onNotice: (message: string) => void
}
