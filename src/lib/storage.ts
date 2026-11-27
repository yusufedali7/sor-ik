// localStorage sarmalayıcısı. Gizli pencere, kota dolması veya elle bozulmuş JSON gibi
// durumlarda asla hata fırlatmaz; uygulama varsayılan değerlerle çalışmaya devam eder.

export const STORAGE_PREFIX = 'sorik.'

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value))
  } catch {
    // Kalıcılık bir kolaylık; yazılamazsa oturum bellekte devam eder.
  }
}

/** Tüm demo verisini sıfırlar (Yönetim panelindeki "Demo verisini sıfırla"). */
export function clearAppStorage(): void {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    // yok say
  }
}
