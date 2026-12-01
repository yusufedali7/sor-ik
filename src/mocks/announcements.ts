// Ana Sayfa duyuruları (kurgusal).
export interface Announcement {
  id: string
  date: string
  category: 'İK' | 'Bordro' | 'Etkinlik' | 'Ofis'
  title: string
  body: string
  /** İlgili doküman bölümü (isteğe bağlı) */
  link?: string
}

export const announcements: Announcement[] = [
  {
    id: 'ann-yilbasi',
    date: '2026-11-24',
    category: 'İK',
    title: 'Yılbaşı izin talepleri için son gün 5 Aralık',
    body: '29 Aralık – 2 Ocak arası izin planlayan çalışanların taleplerini 5 Aralık\'a kadar oluşturması rica edilir.',
    link: '/dokumanlar/izin-politikasi#basvuru-sureci',
  },
  {
    id: 'ann-bordro',
    date: '2026-11-20',
    category: 'Bordro',
    title: 'Aralık maaşları 15 Aralık Salı günü yatırılacak',
    body: 'Kasım ayı fazla mesai ödemeleri de Aralık bordrosuna yansıtılacaktır.',
    link: '/dokumanlar/bordro#odeme-gunu',
  },
  {
    id: 'ann-saglik',
    date: '2026-11-12',
    category: 'İK',
    title: 'Özel sağlık sigortası yenileme dönemi başladı',
    body: 'Aile bireylerini poliçeye eklemek veya çıkarmak isteyenler 15 Aralık\'a kadar İK\'ya başvurabilir.',
    link: '/dokumanlar/yan-haklar#saglik-sigortasi',
  },
  {
    id: 'ann-etkinlik',
    date: '2026-11-05',
    category: 'Etkinlik',
    title: 'Yıl sonu buluşması 18 Aralık\'ta',
    body: 'Tüm ekiplerin katılımıyla yıl sonu buluşması 18 Aralık Cuma 18:00\'de ofis terasında yapılacak.',
  },
]
