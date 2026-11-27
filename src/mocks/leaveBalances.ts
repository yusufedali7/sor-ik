// İzin hakları kuralları. Yıllık hak kıdemden hesaplanır (src/lib/leave.ts),
// kullanılan günler ise leaveHistory.ts'teki onaylı kayıtlardan türetilir.
// Böylece bakiye ile geçmiş her zaman birbiriyle tutarlı kalır.

/** Kıdem eşikleri: [en az şu kadar tam yıl, yıllık izin günü] — büyükten küçüğe. */
export const ANNUAL_LEAVE_TIERS: Array<[minYears: number, days: number]> = [
  [15, 26],
  [5, 20],
  [1, 14],
]

/** Takvim yılı başına mazeret izni hakkı (gün). */
export const EXCUSE_LEAVE_DAYS = 5

/** Takvim yılı başına raporsuz ücretli hastalık izni hakkı (gün). */
export const SICK_LEAVE_DAYS = 10
