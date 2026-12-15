import type { StudyMaterial } from '../types/studyMaterial'

const DATABASE_NAME = 'ai-study-mate-local'
const DATABASE_VERSION = 1
const STORE_NAME = 'study-materials'

let databasePromise: Promise<IDBDatabase> | null = null

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('이 브라우저는 IndexedDB 로컬 저장을 지원하지 않습니다.'))
  }

  if (!databasePromise) {
    databasePromise = new Promise<IDBDatabase>((resolve, reject) => {
      let request: IDBOpenDBRequest

      try {
        request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
      } catch {
        databasePromise = null
        reject(new Error('브라우저 로컬 저장소를 열지 못했습니다. 브라우저 설정을 확인해 주세요.'))
        return
      }

      request.onupgradeneeded = () => {
        const database = request.result
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME, { keyPath: 'id' })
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

function transactionError(error: DOMException | null, action: string): Error {
  if (error?.name === 'QuotaExceededError') {
    return new Error('브라우저 저장 공간이 부족합니다. 저장 공간을 확보한 뒤 다시 시도해 주세요.')
  }

  return new Error(`학습자료 ${action}에 실패했습니다. 브라우저 저장소를 확인한 뒤 다시 시도해 주세요.`)
}

export async function getStoredMaterials(): Promise<StudyMaterial[]> {
  const database = await openDatabase()

  return new Promise<StudyMaterial[]>((resolve, reject) => {
    try {
      const transaction = database.transaction(STORE_NAME, 'readonly')
      const request = transaction.objectStore(STORE_NAME).getAll()
      let materials: StudyMaterial[] = []

      request.onsuccess = () => {
        materials = request.result as StudyMaterial[]
      }

      request.onerror = () => reject(transactionError(request.error, '목록 불러오기'))
      transaction.oncomplete = () => {
        resolve(materials.sort((left, right) => right.createdAt.localeCompare(left.createdAt)))
      }
      transaction.onerror = () => reject(transactionError(transaction.error, '목록 불러오기'))
      transaction.onabort = () => reject(transactionError(transaction.error, '목록 불러오기'))
    } catch (error) {
      reject(transactionError(error instanceof DOMException ? error : null, '목록 불러오기'))
    }
  })
}

export async function saveStoredMaterial(material: StudyMaterial): Promise<void> {
  const database = await openDatabase()

  return new Promise<void>((resolve, reject) => {
    try {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).put(material)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transactionError(transaction.error, '저장'))
      transaction.onabort = () => reject(transactionError(transaction.error, '저장'))
    } catch (error) {
      reject(transactionError(error instanceof DOMException ? error : null, '저장'))
    }
  })
}

export async function deleteStoredMaterial(id: string): Promise<void> {
  const database = await openDatabase()

  return new Promise<void>((resolve, reject) => {
    try {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).delete(id)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transactionError(transaction.error, '삭제'))
      transaction.onabort = () => reject(transactionError(transaction.error, '삭제'))
    } catch (error) {
      reject(transactionError(error instanceof DOMException ? error : null, '삭제'))
    }
  })
}
