# Sor İK — Portal Yeniden Tasarımı + Mobil Düzeltmeler

Tarih: 2026-12-01 · Durum: Onay bekliyor · Önceki tasarım: `2026-11-26-sor-ik-design.md`

## 1. Amaç ve neden

Kullanıcı canlı sürümü telefonda denedi: çalışıyor ama **ekran kayıyor**. Ayrıca uygulama "tamamen yapay zekâ"
gibi görünüyor; istenen, **sağlam, elit bir İK uygulaması** görünümü ve sayfalar arasında **elle kaydırarak geçiş**.
Hedef: gerçek bir İK self-servis portalı (Workday/Personio ciddiyetinde); asistan bu portalın bir yardımcısı.

## 2. Kararlar (kullanıcı)

- Açılış ekranı: **İK portalı + asistan** — yeni Ana Sayfa (kişisel özet, hızlı işlemler, duyurular, hızlı soru kutusu).
- Görsel dil: **Lacivert + şampanya** — derin lacivert menü, kırık beyaz zemin, ölçülü şampanya/altın vurgu,
  başlıklarda zarif bir serif.

## 3. Yaklaşımlar (asistanın yeri)

| | Yaklaşım | Artı | Eksi | Karar |
|---|---|---|---|---|
| A | Ayrı "Sor İK" sekmesi + Ana Sayfa'da hızlı soru kutusu (`/asistan?q=…`) | Kaydırmalı sekme geçişiyle uyumlu, mevcut sohbet aynen kalır, en az risk | Asistan diğer sayfalarda tek dokunuş uzakta | **Seçildi** (tasarımcı kararı) |
| B | Her sayfada sağdan açılan asistan paneli | Şık, her yerden erişim | Mobilde alttan açılan pencere kaydırma hareketiyle çakışır; iki yerde sohbet durumu | Elendi |
| C | Asistan yalnızca Ana Sayfa'ya gömülü | Tek ekran | Uzun cevaplara ve geçmişe yer yok | Elendi |

## 4. Tasarım

### 4.1 Mobil kayma düzeltmeleri
- **iOS yakınlaştırması:** tüm `input/select/textarea` mobilde **16 px** (`text-base`, `sm:` üstünde 14–15 px).
- **Otomatik kaydırma:** `scrollIntoView` kaldırılır (bütün sayfayı da kaydırıyordu). Yalnızca mesaj listesi kabının
  `scrollTop`'u ayarlanır ve **yalnızca kullanıcı zaten en alttaysa** (≤ 80 px); kullanıcı yukarı kaydırdıysa dokunulmaz.
- **Sabit kabuk:** `html, body` `overflow: hidden; overscroll-behavior: none`; kaydırma yalnızca içerik kaplarında,
  onlarda `overscroll-behavior-y: contain`. Yükseklik `100dvh`; viewport meta `viewport-fit=cover` + güvenli alan boşlukları.
- **Yatay taşma:** kabukta `overflow-x: clip`; uzun kelimeler `break-words`.

### 4.2 Sayfalar arası kaydırma
- Dokunmatik cihazda içerik alanında **yatay kaydırma** sekme sırasında bir sonraki/önceki sayfaya geçer
  (sırayla: Ana Sayfa → Sor İK → İzinlerim → Dokümanlar → Yönetim; uçlarda durur, döngü yok).
- Eşik: |dx| ≥ 70 px, |dx| ≥ 2·|dy|, süre ≤ 700 ms. Başlangıç noktası input/textarea/select, açık `<dialog>`,
  `data-no-swipe` ya da yatay kaydırılabilir bir kap (tablo) içindeyse yok sayılır.
- Geçişte kısa kayma animasyonu (180 ms; `prefers-reduced-motion`'da yok). Kaydırırken içerik parmağı hafifçe izler
  (en fazla 40 px, sürtünmeli).
- Saf karar fonksiyonu `swipeTarget({dx, dy, dt}, index, count): number | null` test edilir.
- Doküman okuma sayfası (`/dokumanlar/:id`) Dokümanlar sekmesinin parçası sayılır.

### 4.3 Bilgi mimarisi
| Sekme | Yol | İkon |
|---|---|---|
| Ana Sayfa | `/` | LayoutDashboard |
| Sor İK | `/asistan` | MessageSquareText |
| İzinlerim | `/izinlerim` | CalendarDays |
| Dokümanlar | `/dokumanlar` | BookOpen |
| Yönetim | `/yonetim` | BarChart3 |

Mobil alt sekme çubuğu 5 öğe; masaüstünde yan menü. Taslaktaki "Bordro" ve "Ekip" **eklenmez** (kapsam dışı).
`/asistan?q=<soru>` açılınca soru otomatik gönderilir ve parametre adresten silinir.

### 4.4 Ana Sayfa
- Üstte: "Günaydın/İyi günler, Elif" (serif), tarih (`26 Kasım 2026 Perşembe`), pozisyon · departman.
- **Özet kartları** (2×2 mobil, 4'lü masaüstü): Yıllık izin (kalan/hak + ince çubuk) · Sonraki maaş (tarih + "19 gün
  sonra") · Bekleyen talepler (adet) · Bu ay fazla mesai (saat). Her kart ilgili sayfaya gider.
- **Hızlı işlemler:** İzin talebi oluştur · Bordro ve maaş · Masraf ve harcırah · Uzaktan çalışma.
- **Yaklaşanlar:** kişinin bekleyen/gelecek izinleri ve maaş günü, tarihe göre sıralı.
- **Duyurular:** yeni mock `src/mocks/announcements.ts` (4 kayıt: başlık, tarih, kategori, kısa metin).
- **Sor İK kartı:** tek satır soru kutusu + 3 öneri; gönderince `/asistan?q=…`.
- Can (yeni çalışan) için bakiye kartı "Hak 01.09.2027'de" der; oryantasyon kartı öne çıkar.

### 4.5 Görsel dil
- **Renk (açık):** zemin `#F7F5F0`, kart `#FFFFFF`, çizgi `#E6E0D4`, metin `#1B2430`, ikincil `#5B6472`,
  menü `#0E1A2B`, şampanya vurgu `#B08D57` (metinde AA için `#7F6235`), birincil buton **lacivert** dolgu.
- **Renk (koyu):** zemin `#0B1220`, kart `#121B2B`, çizgi `#223047`, metin `#E9E6DF`, şampanya `#C9A46A`.
- **Tipografi:** başlıklar **Fraunces** (serif, Türkçe karakterli), gövde **Inter**; ikisi de `@fontsource` ile yerel.
- **Biçim:** kartlar 1 px çizgi, köşe 12 px, gölge neredeyse yok; aktif menü öğesinde şampanya sol çizgi.
  Gradyan, parıltı ikonu ve "yapay zekâ" süslemeleri kaldırılır. Marka: **Atlas İK** (serif "A" monogramı, şampanya
  çerçeve); asistanın adı **Sor İK**, avatarı lacivert zeminde "İK" monogramı.
- Grafik renkleri yeni paletle dataviz doğrulayıcısından yeniden geçirilir; kontrast AA.

## 5. Hedef olmayanlar / anti-hedefler
- Motor, mock iş verileri ve test edilmiş mantık değişmez (yalnızca yeni duyurular verisi eklenir).
- Bordro/Ekip sayfası yok. Yeni bağımlılık yalnızca iki yazı tipi paketi.
- **Anti-hedef:** mobilde herhangi bir sayfada yatay kayma ya da odaklanınca yakınlaşma; kaydırma hareketinin form
  alanlarında, tablolarda veya pencerelerde yanlışlıkla sayfa değiştirmesi.

## 6. Doğrulama
- `swipeTarget` ve Ana Sayfa yardımcıları (`daysUntil`, `upcomingItems`) için testler; mevcut 134 test yeşil kalır.
- 375 px'te 5 sayfada yatay taşma yok; tüm form alanlarının hesaplanan yazı boyutu ≥ 16 px; kabul akışı (1–4) yeniden.
- Canlı siteye yeniden yayın ve canlıda kontrol.

## 7. Tasarımcının kararları
- Yaklaşım A; sekme sırası yukarıdaki gibi; kaydırma eşikleri; Fraunces + Inter; birincil buton lacivert (şampanya
  yalnızca vurgu — butonda AA kontrast sağlamaz); duyuru içerikleri kurgusal.
