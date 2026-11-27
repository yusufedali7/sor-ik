import { TODAY } from '../mocks/today'

/** Demo saati: tarih her zaman TODAY, saat gerçek saat. Analitik grafikleri bu sayede tutarlı kalır. */
export function nowISO(): string {
  return `${TODAY}T${new Date().toISOString().slice(11)}`
}

export function newId(prefix = 'id'): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${prefix}-${Date.now().toString(36)}-${rand}`
}
