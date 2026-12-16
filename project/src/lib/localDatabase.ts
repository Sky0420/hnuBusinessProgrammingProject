export const LOCAL_DATABASE_NAME = 'ai-study-mate-local'
export const LOCAL_DATABASE_VERSION = 3
export const STUDY_MATERIALS_STORE = 'study-materials'
export const QUESTION_SETS_STORE = 'question-sets'
export const QUESTIONS_STORE = 'questions'
export const LEARNING_ATTEMPTS_STORE = 'learning-attempts'
export const REVIEW_SCHEDULES_STORE = 'review-schedules'

let databasePromise: Promise<IDBDatabase> | null = null

export function openLocalDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('이 브라우저는 IndexedDB 로컬 저장을 지원하지 않습니다.'))
  }

  if (!databasePromise) {
    databasePromise = new Promise<IDBDatabase>((resolve, reject) => {
      let request: IDBOpenDBRequest

      try {
        request = indexedDB.open(LOCAL_DATABASE_NAME, LOCAL_DATABASE_VERSION)
      } catch {
        databasePromise = null
        reject(new Error('브라우저 로컬 저장소를 열지 못했습니다. 브라우저 설정을 확인해 주세요.'))
        return
      }

      request.onupgradeneeded = () => {
        const database = request.result

        if (!database.objectStoreNames.contains(STUDY_MATERIALS_STORE)) {
          database.createObjectStore(STUDY_MATERIALS_STORE, { keyPath: 'id' })
        }
        if (!database.objectStoreNames.contains(QUESTION_SETS_STORE)) {
          const questionSets = database.createObjectStore(QUESTION_SETS_STORE, { keyPath: 'id' })
          questionSets.createIndex('materialId', 'materialId', { unique: false })
          questionSets.createIndex('createdAt', 'createdAt', { unique: false })
        }
        if (!database.objectStoreNames.contains(QUESTIONS_STORE)) {
          const questions = database.createObjectStore(QUESTIONS_STORE, { keyPath: 'id' })
          questions.createIndex('setId', 'setId', { unique: false })
          questions.createIndex('setId_position', ['setId', 'position'], { unique: true })
        }
        if (!database.objectStoreNames.contains(LEARNING_ATTEMPTS_STORE)) {
          const attempts = database.createObjectStore(LEARNING_ATTEMPTS_STORE, { keyPath: 'id' })
          attempts.createIndex('questionId', 'questionId', { unique: false })
          attempts.createIndex('questionSetId', 'questionSetId', { unique: false })
          attempts.createIndex('attemptedAt', 'attemptedAt', { unique: false })
        }
        if (!database.objectStoreNames.contains(REVIEW_SCHEDULES_STORE)) {
          const schedules = database.createObjectStore(REVIEW_SCHEDULES_STORE, { keyPath: 'questionId' })
          schedules.createIndex('nextReviewAt', 'nextReviewAt', { unique: false })
          schedules.createIndex('questionSetId', 'questionSetId', { unique: false })
        }
      }

      request.onsuccess = () => {
        const database = request.result
        database.onversionchange = () => {
          database.close()
          databasePromise = null
        }
        resolve(database)
      }

      request.onerror = () => {
        databasePromise = null
        reject(new Error('브라우저 로컬 저장소를 열지 못했습니다. 브라우저 설정을 확인해 주세요.'))
      }

      request.onblocked = () => {
        databasePromise = null
        reject(new Error('다른 탭에서 저장소를 사용 중입니다. 다른 AI Study Mate 탭을 닫고 다시 시도해 주세요.'))
      }
    })
  }

  return databasePromise
}
