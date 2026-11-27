import type { Employee } from '../types'

// Kurgusal Atlas Teknoloji A.Ş. çalışanları. Kıdemler TODAY (2026-11-26) referansıyla seçildi.
export const employees: Employee[] = [
  {
    id: 'emp-elif',
    firstName: 'Elif',
    lastName: 'Yılmaz',
    fullName: 'Elif Yılmaz',
    department: 'Yazılım Geliştirme',
    position: 'Kıdemli Yazılım Mühendisi',
    hireDate: '2019-03-04', // 7 yıl → 20 gün
    managerId: 'emp-murat',
    managerName: 'Murat Kaya',
    initials: 'EY',
    email: 'elif.yilmaz@atlasteknoloji.com.tr',
  },
  {
    id: 'emp-can',
    firstName: 'Can',
    lastName: 'Demir',
    fullName: 'Can Demir',
    department: 'Satış',
    position: 'Satış Temsilcisi',
    hireDate: '2026-09-01', // < 1 yıl → henüz hak yok
    managerId: null,
    managerName: 'Selin Aydın',
    initials: 'CD',
    email: 'can.demir@atlasteknoloji.com.tr',
  },
  {
    id: 'emp-zeynep',
    firstName: 'Zeynep',
    lastName: 'Arslan',
    fullName: 'Zeynep Arslan',
    department: 'İnsan Kaynakları',
    position: 'İK Uzmanı',
    hireDate: '2023-01-16', // 3 yıl → 14 gün
    managerId: 'emp-murat',
    managerName: 'Murat Kaya',
    initials: 'ZA',
    email: 'zeynep.arslan@atlasteknoloji.com.tr',
  },
  {
    id: 'emp-murat',
    firstName: 'Murat',
    lastName: 'Kaya',
    fullName: 'Murat Kaya',
    department: 'Yazılım Geliştirme',
    position: 'Mühendislik Müdürü',
    hireDate: '2010-06-01', // 16 yıl → 26 gün
    managerId: null,
    managerName: 'Hakan Şahin',
    initials: 'MK',
    email: 'murat.kaya@atlasteknoloji.com.tr',
  },
  {
    id: 'emp-ayse',
    firstName: 'Ayşe',
    lastName: 'Öztürk',
    fullName: 'Ayşe Öztürk',
    department: 'Finans',
    position: 'Muhasebe Uzmanı',
    hireDate: '2016-11-01', // 10 yıl → 20 gün
    managerId: null,
    managerName: 'Deniz Koç',
    initials: 'AÖ',
    email: 'ayse.ozturk@atlasteknoloji.com.tr',
  },
]
