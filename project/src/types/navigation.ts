export type PageId =
  | 'dashboard'
  | 'materials'
  | 'generation'
  | 'practice'
  | 'mistakes'
  | 'review'
  | 'statistics'
  | 'plans'

export interface NavigationOptions {
  questionSetId?: string
  questionIds?: string[]
}

export interface PageActions {
  onNavigate: (page: PageId, options?: NavigationOptions) => void
  onNotice: (message: string) => void
}
