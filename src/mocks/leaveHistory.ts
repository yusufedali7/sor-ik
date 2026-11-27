import type { LeaveRecord } from '../types'

// Geçmiş izin kayıtları. `days` iş günü sayısıdır (testler countBusinessDays ile doğrular).
// Can Demir'in bilerek hiç kaydı yok ("Henüz izin kullanmadınız" senaryosu).
export const leaveHistory: LeaveRecord[] = [
  // Elif Yılmaz — 2026'da 11 gün yıllık izin kullandı, 4 gün onay bekliyor
  { id: 'lv-elif-1', employeeId: 'emp-elif', type: 'yillik', startDate: '2026-02-16', endDate: '2026-02-20', days: 5, status: 'onaylandi', approverName: 'Murat Kaya', note: 'Kayak tatili', createdAt: '2026-01-26' },
  { id: 'lv-elif-2', employeeId: 'emp-elif', type: 'yillik', startDate: '2026-07-13', endDate: '2026-07-15', days: 3, status: 'onaylandi', approverName: 'Murat Kaya', createdAt: '2026-06-22' },
  { id: 'lv-elif-3', employeeId: 'emp-elif', type: 'mazeret', startDate: '2026-09-10', endDate: '2026-09-10', days: 1, status: 'onaylandi', approverName: 'Murat Kaya', note: 'Taşınma', createdAt: '2026-09-04' },
  { id: 'lv-elif-4', employeeId: 'emp-elif', type: 'yillik', startDate: '2026-11-03', endDate: '2026-11-05', days: 3, status: 'onaylandi', approverName: 'Murat Kaya', createdAt: '2026-10-20' },
  { id: 'lv-elif-5', employeeId: 'emp-elif', type: 'yillik', startDate: '2026-12-28', endDate: '2026-12-31', days: 4, status: 'bekliyor', note: 'Yılbaşı', createdAt: '2026-11-18' },

  // Zeynep Arslan
  { id: 'lv-zeynep-1', employeeId: 'emp-zeynep', type: 'yillik', startDate: '2026-04-06', endDate: '2026-04-10', days: 5, status: 'onaylandi', approverName: 'Murat Kaya', createdAt: '2026-03-16' },
  { id: 'lv-zeynep-2', employeeId: 'emp-zeynep', type: 'yillik', startDate: '2026-08-17', endDate: '2026-08-21', days: 5, status: 'reddedildi', approverName: 'Murat Kaya', note: 'Bordro dönemi yoğunluğu nedeniyle reddedildi', createdAt: '2026-08-03' },

  // Murat Kaya
  { id: 'lv-murat-1', employeeId: 'emp-murat', type: 'yillik', startDate: '2026-01-05', endDate: '2026-01-09', days: 5, status: 'onaylandi', approverName: 'Hakan Şahin', createdAt: '2025-12-15' },
  { id: 'lv-murat-2', employeeId: 'emp-murat', type: 'yillik', startDate: '2026-06-22', endDate: '2026-07-03', days: 10, status: 'onaylandi', approverName: 'Hakan Şahin', note: 'Yaz tatili', createdAt: '2026-05-25' },
  { id: 'lv-murat-3', employeeId: 'emp-murat', type: 'hastalik', startDate: '2026-10-14', endDate: '2026-10-15', days: 2, status: 'onaylandi', approverName: 'Hakan Şahin', createdAt: '2026-10-14' },
  { id: 'lv-murat-4', employeeId: 'emp-murat', type: 'mazeret', startDate: '2026-11-20', endDate: '2026-11-20', days: 1, status: 'onaylandi', approverName: 'Hakan Şahin', createdAt: '2026-11-16' },
  { id: 'lv-murat-5', employeeId: 'emp-murat', type: 'yillik', startDate: '2026-12-21', endDate: '2026-12-24', days: 4, status: 'bekliyor', createdAt: '2026-11-24' },

  // Ayşe Öztürk
  { id: 'lv-ayse-1', employeeId: 'emp-ayse', type: 'yillik', startDate: '2026-03-16', endDate: '2026-03-20', days: 5, status: 'onaylandi', approverName: 'Deniz Koç', createdAt: '2026-02-23' },
  { id: 'lv-ayse-2', employeeId: 'emp-ayse', type: 'yillik', startDate: '2026-09-28', endDate: '2026-10-02', days: 5, status: 'onaylandi', approverName: 'Deniz Koç', createdAt: '2026-09-07' },
  { id: 'lv-ayse-3', employeeId: 'emp-ayse', type: 'hastalik', startDate: '2026-11-09', endDate: '2026-11-10', days: 2, status: 'onaylandi', approverName: 'Deniz Koç', createdAt: '2026-11-09' },
]
