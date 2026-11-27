// Tarih yardımcıları. Tüm hesaplar UTC gece yarısı üzerinden yapılır;
// böylece kullanıcının saat dilimi sonuçları kaydırmaz.

const MONTHS_TR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
]
const WEEKDAYS_TR = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']
const DAY_MS = 24 * 60 * 60 * 1000

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

export function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function formatDateTR(iso: string): string {
  const [y, m, d] = iso.split('-')
  return `${d}.${m}.${y}`
}

export function formatDateLongTR(iso: string): string {
  const d = parseISODate(iso)
  return `${d.getUTCDate()} ${MONTHS_TR[d.getUTCMonth()]} ${d.getUTCFullYear()} ${WEEKDAYS_TR[d.getUTCDay()]}`
}

export function monthNameTR(monthIndex: number): string {
  return MONTHS_TR[monthIndex]
}

export function fullYearsBetween(fromIso: string, toIso: string): number {
  const a = parseISODate(fromIso)
  const b = parseISODate(toIso)
  let years = b.getUTCFullYear() - a.getUTCFullYear()
  const beforeAnniversary =
    b.getUTCMonth() < a.getUTCMonth() ||
    (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())
  if (beforeAnniversary) years--
  return Math.max(0, years)
}

export function addDays(iso: string, n: number): string {
  return toISODate(new Date(parseISODate(iso).getTime() + n * DAY_MS))
}

export function isWeekend(iso: string): boolean {
  const day = parseISODate(iso).getUTCDay()
  return day === 0 || day === 6
}

export function countBusinessDays(startIso: string, endIso: string): number {
  if (endIso < startIso) return 0
  let count = 0
  for (let cur = startIso; cur <= endIso; cur = addDays(cur, 1)) {
    if (!isWeekend(cur)) count++
  }
  return count
}
