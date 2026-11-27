import type { Policy } from '../types'

// Atlas Teknoloji A.Ş. İK dokümanları (kurgusal). Asistan cevaplarını buradaki bölümlerden üretir.
// Bölüm id'leri kaynak bağlantılarında (/dokumanlar/:policyId#:sectionId) kullanılır; değiştirirken
// src/engine/responders/* ve src/mocks/faq.ts içindeki referansları da güncelleyin.
export const policies: Policy[] = [
  {
    id: 'izin-politikasi',
    title: 'İzin Politikası',
    category: 'İzin',
    updatedAt: '2026-09-15',
    summary: 'Yıllık, mazeret ve hastalık izinlerinin hakları, başvuru ve onay süreçleri.',
    sections: [
      {
        id: 'yillik-izin-haklari',
        heading: 'Yıllık İzin Hakları',
        body:
          'Yıllık ücretli izin hakkı, işe giriş tarihinden itibaren bir yılı dolduran çalışanlar için kıdeme göre belirlenir. ' +
          'Kıdemi 1 yıldan 5 yıla kadar olanlar 14 gün, 5 yıldan 15 yıla kadar olanlar 20 gün, 15 yıl ve üzeri olanlar 26 gün yıllık izin kullanır. ' +
          'İzin yılı takvim yılıdır; kullanılmayan günlerden en fazla 5 gün bir sonraki yıla devredilebilir. ' +
          'İzin günleri iş günü olarak hesaplanır, hafta sonları izin süresinden düşülmez.',
      },
      {
        id: 'basvuru-sureci',
        heading: 'İzin Başvuru Süreci',
        body:
          'İzin talepleri Sor İK uygulamasındaki İzinlerim ekranından, izin başlangıcından en az 5 iş günü önce oluşturulur. ' +
          'Talep önce bağlı olduğunuz yöneticinin onayına düşer, yönetici onayından sonra İK tarafından kayda alınır. ' +
          'Onay durumu İzinlerim ekranında "Bekliyor", "Onaylandı" veya "Reddedildi" olarak görünür. ' +
          '3 iş gününü aşan izinlerde ekip içi devir notu hazırlanması beklenir.',
      },
      {
        id: 'mazeret-izni',
        heading: 'Mazeret İzni',
        body:
          'Taşınma, resmi işlemler veya ani ailevi durumlar için her takvim yılında 5 gün ücretli mazeret izni kullanılabilir. ' +
          'Evlilik izni 3 gün, babalık izni 5 gün, birinci derece yakının vefatında 3 gün ek mazeret izni verilir. ' +
          'Mazeret izinleri yıllık izin bakiyesinden düşülmez.',
      },
      {
        id: 'hastalik-izni',
        heading: 'Hastalık İzni',
        body:
          'Raporsuz hastalık durumlarında yılda toplam 10 gün ücretli hastalık izni kullanılabilir; bir seferde en fazla 2 gün raporsuz izin alınabilir. ' +
          '2 günü aşan hastalık hallerinde hekim raporu İK birimine en geç 3 iş günü içinde iletilmelidir. ' +
          'Raporlu günler hastalık izni bakiyesinden düşülmez, SGK geçici iş göremezlik ödeneğine tabidir.',
      },
      {
        id: 'ucretsiz-izin',
        heading: 'Ücretsiz İzin',
        body:
          'Yıllık izin hakkı tükenmiş çalışanlar, yönetici ve İK onayıyla yılda en fazla 30 gün ücretsiz izin talep edebilir. ' +
          'Ücretsiz izin süresince yan haklar ve özel sağlık sigortası devam eder.',
      },
    ],
  },
  {
    id: 'fazla-mesai',
    title: 'Fazla Mesai Yönetmeliği',
    category: 'Çalışma Düzeni',
    updatedAt: '2026-06-01',
    summary: 'Fazla mesainin tanımı, onay akışı, ücretlendirme ve serbest zaman kullanımı.',
    sections: [
      {
        id: 'tanim',
        heading: 'Fazla Mesainin Tanımı',
        body:
          'Haftalık 45 saatlik normal çalışma süresini aşan çalışmalar fazla mesai sayılır. ' +
          'Yıllık toplam fazla mesai süresi 270 saati geçemez. ' +
          'Hafta sonu ve resmi tatillerde yapılan planlı çalışmalar da bu yönetmeliğe tabidir.',
      },
      {
        id: 'onay',
        heading: 'Onay Süreci',
        body:
          'Fazla mesai, çalışmadan önce yönetici tarafından onaylanmalıdır. ' +
          'Acil durumlarda yapılan fazla mesai en geç ertesi iş günü yöneticiye bildirilir ve sisteme girilir. ' +
          'Onaysız yapılan fazla mesai ücretlendirilmez.',
      },
      {
        id: 'ucretlendirme',
        heading: 'Ücretlendirme ve Serbest Zaman',
        body:
          'Fazla mesainin her saati için normal saat ücretinin yüzde elli fazlası ödenir ve tutar ertesi ayın bordrosuna yansır. ' +
          'Çalışan dilerse ücret yerine serbest zaman kullanabilir: her 1 saat fazla mesai için 1,5 saat serbest zaman tanınır. ' +
          'Serbest zaman 6 ay içinde, yönetici onayıyla kullanılmalıdır.',
      },
      {
        id: 'yoneticiler',
        heading: 'Yöneticiler İçin Notlar',
        body:
          'Müdür ve üzeri pozisyonlarda fazla mesai ücreti brüt maaşa dahildir; bu çalışanlar serbest zaman hakkını kullanabilir. ' +
          'Yöneticiler ekiplerinin aylık fazla mesai raporunu her ayın ilk iş günü İK ile paylaşır.',
      },
    ],
  },
  {
    id: 'uzaktan-calisma',
    title: 'Uzaktan Çalışma Politikası',
    category: 'Çalışma Düzeni',
    updatedAt: '2026-03-10',
    summary: 'Hibrit çalışma modeli, uzaktan çalışma koşulları, ekipman ve bilgi güvenliği.',
    sections: [
      {
        id: 'hibrit-model',
        heading: 'Hibrit Çalışma Modeli',
        body:
          'Atlas Teknoloji\'de hibrit model uygulanır: çalışanlar haftada 2 gün uzaktan, 3 gün ofisten çalışır. ' +
          'Salı, Çarşamba ve Perşembe ofis çekirdek günleridir; uzaktan çalışma günleri Pazartesi ve Cuma arasından seçilir. ' +
          'Uzaktan çalışma günleri ekip takviminde önceden işaretlenmelidir.',
      },
      {
        id: 'kosullar',
        heading: 'Uzaktan Çalışma Koşulları',
        body:
          'Deneme süresindeki çalışanlar (ilk 2 ay) uzaktan çalışma hakkından yararlanamaz. ' +
          'Uzaktan çalışılan günlerde 09:30–16:30 arası çekirdek saatlerde çevrim içi ve ulaşılabilir olunması beklenir. ' +
          'Yurt dışından uzaktan çalışma yılda en fazla 10 iş günü ile sınırlıdır ve İK onayı gerektirir.',
      },
      {
        id: 'ekipman',
        heading: 'Ekipman ve Destek',
        body:
          'Uzaktan çalışma için dizüstü bilgisayar, kulaklık ve ek monitör şirket tarafından sağlanır. ' +
          'Uzaktan çalışma günleri için aylık 750 TL internet ve elektrik desteği maaşla birlikte ödenir. ' +
          'Arıza ve destek talepleri BT Yardım Masası\'na iletilir.',
      },
      {
        id: 'guvenlik',
        heading: 'Bilgi Güvenliği',
        body:
          'Şirket sistemlerine yalnızca VPN üzerinden ve şirket cihazlarıyla bağlanılır. ' +
          'Kamuya açık Wi-Fi ağlarında çalışırken VPN zorunludur; ekran kilidi 5 dakikada otomatik devreye girmelidir.',
      },
    ],
  },
  {
    id: 'kiyafet',
    title: 'Kıyafet Kuralları',
    category: 'Kurallar',
    updatedAt: '2025-12-01',
    summary: 'Ofiste, müşteri ziyaretlerinde ve özel günlerde kıyafet beklentileri.',
    sections: [
      {
        id: 'genel',
        heading: 'Genel İlkeler',
        body:
          'Ofiste "rahat iş kıyafeti" (smart casual) tercih edilir; temiz, düzenli ve profesyonel bir görünüm beklenir. ' +
          'Kot pantolon ve spor ayakkabı serbesttir; şort, terlik ve plaj kıyafetleri ofis ortamına uygun değildir.',
      },
      {
        id: 'musteri',
        heading: 'Müşteri Toplantıları',
        body:
          'Müşteri ziyaretlerinde ve dış toplantılarda iş kıyafeti (ceket, gömlek veya eşdeğeri) giyilir. ' +
          'Satış ekibi için müşteri tarafının kıyafet kuralları önceliklidir.',
      },
      {
        id: 'cuma',
        heading: 'Serbest Cuma',
        body:
          'Cuma günleri müşteri toplantısı yoksa daha rahat kıyafetler tercih edilebilir. ' +
          'Şirket logolu tişörtler her gün giyilebilir.',
      },
    ],
  },
  {
    id: 'masraf-harcirah',
    title: 'Masraf ve Harcırah Yönetmeliği',
    category: 'Finans',
    updatedAt: '2026-07-01',
    summary: 'İş seyahatleri, günlük harcırah tutarları ve masraf beyanı süreci.',
    sections: [
      {
        id: 'harcirah',
        heading: 'Günlük Harcırah',
        body:
          'Şehir dışı iş seyahatlerinde günlük harcırah yurt içi için 1.500 TL, yurt dışı için 75 Euro olarak ödenir. ' +
          'Konaklama şirket tarafından ayrıca karşılandığında harcırah yemek ve yerel ulaşım giderlerini kapsar. ' +
          'Yarım günlük seyahatlerde harcırahın yarısı ödenir.',
      },
      {
        id: 'seyahat',
        heading: 'Seyahat Planlama',
        body:
          'Uçak bileti ve otel rezervasyonları seyahat acentemiz üzerinden, en az 7 gün önceden yapılır. ' +
          'Yurt içi uçuşlarda ekonomi sınıfı kullanılır; 6 saati aşan yurt dışı uçuşlarda yönetici onayıyla üst sınıf seçilebilir.',
      },
      {
        id: 'beyan',
        heading: 'Masraf Beyanı',
        body:
          'Masraflar, harcamadan sonraki 30 gün içinde fatura veya fiş görseliyle birlikte masraf formuyla beyan edilir. ' +
          'Onaylanan masraflar her ayın 25\'inde toplu olarak hesabınıza yatırılır. ' +
          'Belgesi olmayan harcamalar ödenmez.',
      },
      {
        id: 'temsil',
        heading: 'Temsil ve Ağırlama',
        body:
          'Müşteri ağırlama giderleri kişi başı 1.000 TL\'ye kadar yönetici onayıyla karşılanır. ' +
          'Bu sınırı aşan harcamalar için Finans biriminden önceden onay alınmalıdır.',
      },
    ],
  },
  {
    id: 'oryantasyon',
    title: 'Oryantasyon Rehberi',
    category: 'Oryantasyon',
    updatedAt: '2026-08-20',
    summary: 'Yeni başlayanlar için ilk hafta planı, ilk 90 gün hedefleri ve faydalı iletişim bilgileri.',
    sections: [
      {
        id: 'hos-geldin',
        heading: 'Hoş Geldiniz',
        body:
          'Atlas Teknoloji ailesine hoş geldiniz! Oryantasyon programı, şirketi, ekibinizi ve araçlarımızı ilk haftanızda tanımanız için hazırlandı. ' +
          'Size bir "oryantasyon arkadaşı" atanır; ilk ay boyunca her türlü sorunuzda ona danışabilirsiniz.',
      },
      {
        id: 'ilk-hafta',
        heading: 'İlk Hafta Planı',
        body:
          'Pazartesi: İK ile karşılama, giriş kartı, bilgisayar ve hesapların teslimi, ofis turu.\n' +
          'Salı: Şirket tanıtımı, değerlerimiz ve bilgi güvenliği eğitimi.\n' +
          'Çarşamba: Ekibinizle tanışma, yöneticinizle birebir hedef görüşmesi.\n' +
          'Perşembe: Departman sunumları, kullandığımız araçların eğitimi.\n' +
          'Cuma: İlk görev ataması, oryantasyon arkadaşınızla haftalık değerlendirme.',
      },
      {
        id: 'ilk-90-gun',
        heading: 'İlk 90 Gün',
        body:
          'İlk 30 günde zorunlu eğitimler (iş sağlığı ve güvenliği, KVKK, etik) tamamlanır. ' +
          '60. günde yöneticinizle ara değerlendirme, 90. günde deneme süresi sonu görüşmesi yapılır.',
      },
      {
        id: 'iletisim',
        heading: 'Faydalı İletişim Bilgileri',
        body:
          'İK: ik@atlasteknoloji.com.tr, dahili 1200. BT Yardım Masası: dahili 1300. ' +
          'Resepsiyon ve idari işler: dahili 1000.',
      },
    ],
  },
  {
    id: 'yan-haklar',
    title: 'Yan Haklar',
    category: 'Yan Haklar',
    updatedAt: '2026-01-05',
    summary: 'Yemek kartı, özel sağlık sigortası, ulaşım ve diğer yan haklar.',
    sections: [
      {
        id: 'yemek-karti',
        heading: 'Yemek Kartı',
        body:
          'Tüm çalışanlara iş günü başına 400 TL yemek kartı yüklemesi yapılır. ' +
          'Yüklemeler her ayın ilk iş günü, o ayın iş günü sayısı üzerinden yapılır. ' +
          'Uzaktan çalışılan günler de yemek kartı yüklemesine dahildir.',
      },
      {
        id: 'saglik-sigortasi',
        heading: 'Özel Sağlık Sigortası',
        body:
          'Çalışanlar işe başladıkları ayın sonundan itibaren tamamlayıcı özel sağlık sigortası kapsamına alınır. ' +
          'Eş ve çocuklar, çalışanın talebiyle ve primin yarısı şirket tarafından karşılanarak poliçeye eklenebilir. ' +
          'Anlaşmalı hastanelerde ayakta tedavi katılım payı 150 TL\'dir.',
      },
      {
        id: 'ulasim',
        heading: 'Ulaşım',
        body:
          'Ofise ulaşım için servis hizmeti sunulur; servis kullanmayanlara aylık 2.000 TL ulaşım desteği ödenir. ' +
          'Ofis otoparkı sınırlıdır ve öncelik engelli çalışanlarla araç paylaşımı yapanlara verilir.',
      },
      {
        id: 'diger',
        heading: 'Diğer Haklar',
        body:
          'Doğum gününüzde yarım gün izin, yıllık 3.000 TL eğitim ve kitap bütçesi ile spor salonu üyeliğinde yüzde 40 indirim sağlanır.',
      },
    ],
  },
  {
    id: 'disiplin-etik',
    title: 'Disiplin ve Etik Kuralları',
    category: 'Kurallar',
    updatedAt: '2026-02-14',
    summary: 'Etik ilkeler, çıkar çatışması, hediye kabulü ve disiplin süreci.',
    sections: [
      {
        id: 'etik-ilkeler',
        heading: 'Etik İlkeler',
        body:
          'Tüm çalışanlar dürüstlük, gizlilik ve karşılıklı saygı ilkelerine uygun davranmakla yükümlüdür. ' +
          'Ayrımcılık, mobbing ve taciz hiçbir koşulda kabul edilmez.',
      },
      {
        id: 'cikar-catismasi',
        heading: 'Çıkar Çatışması ve Hediye',
        body:
          'Tedarikçi veya müşterilerden değeri 1.000 TL\'yi aşan hediye kabul edilmez; bu tutarın altındaki hediyeler de yöneticiye bildirilir. ' +
          'Şirketle iş ilişkisi olan bir firmada kendinizin veya yakınlarınızın ortaklığı varsa Etik Kurulu\'na beyan edilmelidir.',
      },
      {
        id: 'disiplin-sureci',
        heading: 'Disiplin Süreci',
        body:
          'Kurallara aykırı davranışlarda süreç, sırasıyla sözlü uyarı, yazılı uyarı ve disiplin kurulu değerlendirmesi şeklinde ilerler. ' +
          'Disiplin cezası verilmeden önce çalışanın yazılı savunması alınır. ' +
          'Ağır ihlallerde doğrudan disiplin kurulu toplanabilir.',
      },
      {
        id: 'bildirim',
        heading: 'Etik Bildirim Hattı',
        body:
          'Etik ihlalleri etik@atlasteknoloji.com.tr adresine veya anonim bildirim formuna iletilebilir. ' +
          'Bildirimde bulunan çalışanlara karşı misilleme yapılması başlı başına disiplin sebebidir.',
      },
    ],
  },
  {
    id: 'bordro',
    title: 'Bordro ve Maaş Ödemeleri',
    category: 'Finans',
    updatedAt: '2026-04-01',
    summary: 'Maaş ödeme günleri, bordro erişimi, avans ve kesintiler.',
    sections: [
      {
        id: 'odeme-gunu',
        heading: 'Maaş Ödeme Günü',
        body:
          'Maaşlar her ayın 15\'inde, çalışanın şirkete bildirdiği banka hesabına yatırılır. ' +
          '15\'i hafta sonuna veya resmi tatile denk gelirse ödeme bir önceki iş günü yapılır. ' +
          'Fazla mesai ve prim ödemeleri ilgili ayı izleyen maaşla birlikte ödenir.',
      },
      {
        id: 'bordro-erisim',
        heading: 'Bordroya Erişim',
        body:
          'Aylık bordrolar ödeme gününden bir gün önce e-bordro portalında yayımlanır. ' +
          'Geçmiş 24 aya ait bordrolar portaldan PDF olarak indirilebilir.',
      },
      {
        id: 'avans',
        heading: 'Maaş Avansı',
        body:
          'Acil durumlarda net maaşın yüzde 30\'una kadar avans talep edilebilir; avans bir sonraki maaştan kesilir. ' +
          'Avans talepleri her ayın 1–5\'i arasında İK\'ya iletilir.',
      },
      {
        id: 'kesintiler',
        heading: 'Kesintiler',
        body:
          'Bordroda gelir vergisi, damga vergisi, SGK ve işsizlik sigortası primleri yasal kesinti olarak yer alır. ' +
          'Bireysel emeklilik katkısı ve aile sağlık sigortası payı da bordrodan kesilir.',
      },
    ],
  },
]
