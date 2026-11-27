import { addDays, isWeekend, toISODate } from './dates'

/** Maaş ödeme günü kuralı (Bordro dokümanı): ayın 15'i, hafta sonuysa önceki iş günü. */
export const PAYDAY_OF_MONTH = 15

function paydayOf(year: number, monthIndex: number): string {
  let iso = toISODate(new Date(Date.UTC(year, monthIndex, PAYDAY_OF_MONTH)))
  while (isWeekend(iso)) iso = addDays(iso, -1)
  return iso
}

/** Bugün veya sonrasındaki ilk maaş ödeme günü. */
export function nextPayday(today: string): string {
  const [y, m] = today.split('-').map(Number)
  const thisMonth = paydayOf(y, m - 1)
  if (thisMonth >= today) return thisMonth
  return paydayOf(m === 12 ? y + 1 : y, m % 12)
}
