import type { OvertimeMonth } from '../types'

// Son 3 ayın fazla mesai saatleri. Kasım mesaisi Aralık bordrosunda ödeneceği için paid: false.
const rows: Array<[employeeId: string, sep: number, oct: number, nov: number]> = [
  ['emp-elif', 6, 8, 4],
  ['emp-can', 0, 2, 3],
  ['emp-zeynep', 3, 1, 5],
  ['emp-murat', 12, 10, 14],
  ['emp-ayse', 4, 9, 6],
]

export const overtime: OvertimeMonth[] = rows.flatMap(([employeeId, sep, oct, nov]) => [
  { employeeId, month: '2026-09', label: 'Eylül', hours: sep, paid: true },
  { employeeId, month: '2026-10', label: 'Ekim', hours: oct, paid: true },
  { employeeId, month: '2026-11', label: 'Kasım', hours: nov, paid: false },
])
