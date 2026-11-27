# Sor İK — Tasarım Dokümanı

Tarih: 2026-11-26 · Durum: Onay bekliyor

## 1. Amaç ve neden

"Sor İK", kurgusal **Atlas Teknoloji A.Ş.** çalışanlarının izin, mesai, şirket kuralları, oryantasyon
ve bordro gibi konulardaki tekrar eden sorularını yanıtlayan, yapay zekâ destekli bir İK asistanının
**tarayıcıda çalışan demo/prototipidir**. Bir **ders/okul projesi** olarak teslim edilecek; bu yüzden
çalışan bir demo kadar *anlaşılır mimari, açıklayıcı dokümantasyon ve test edilmiş bir çekirdek* de önemli.

Başarı ölçütü: `npm install && npm run dev` ile açılıyor, `npm run build` ve `npm test` temiz geçiyor,
kabul senaryosundaki 4 soru beklenen şekilde cevaplanıyor ve kullanıcı değişince cevaplar değişiyor.

## 2. Hedefler / Hedef olmayanlar / Anti-hedefler

**Hedefler**
- Sohbet, Dokümanlar, İzinlerim ve Yönetim ekranları (Türkçe arayüz).
- Kural tabanlı + TF-IDF tabanlı, saf fonksiyonlardan oluşan, Vitest ile test edilen bir cevap motoru.
- Motorun `AnswerProvider` arayüzünün arkasında durması (gerçek LLM/RAG'e geçiş kolaylığı).
- Son 3 mesajlık bağlam ile takip sorularının çözülmesi.
- Responsive, erişilebilir, açık/koyu temalı, kurumsal görünüm.

**Hedef olmayanlar**
- Gerçek API, veritabanı, kimlik doğrulama, LLM, e-posta gönderimi.
- Gerçek İş Kanunu'na hukuki doğruluk (metinler gerçekçi ama kurgusal).
- Çoklu dil, gerçek zamanlı çoklu kullanıcı.

**Anti-hedefler** (teknik olarak çalışsa bile başarısızlık sayılır)
- Asistanın bilmediği bir soruya **uydurma cevap** vermesi.
- Kaynaksız doküman cevabı.
- Bir kullanıcının verisinin başka kullanıcının cevabında görünmesi.

## 3. Kısıtlar

- Vite + React + TypeScript, Tailwind CSS, lucide-react, Vitest, react-router-dom.
- Durum: React state + localStorage. Ek ayar gerektirmeden çalışmalı.
- Tüm sahte veri `src/mocks/` altında ayrı dosyalarda.
- "Bugün" referansı: **2026-11-26** (kıdem ve tarih hesapları buna göre; `src/mocks/today.ts` içinde tek yerde).

## 4. Yaklaşımlar

| Yaklaşım | Artı | Eksi | Karar |
|---|---|---|---|
| **A. Saf fonksiyonlu motor + ince `AnswerProvider` sarmalayıcı** (bağlam girdi olarak verilir, yeni bağlam çıktı olarak döner) | Test etmesi en kolay, deterministik; LLM sağlayıcısı aynı arayüzü uygular | Bağlamı çağıranın (hook) taşıması gerekir | **Seçildi** |
| B. Durum tutan motor sınıfı (bağlamı kendi içinde tutar) | Çağırması basit | Testler sıra bağımlı olur; kullanıcı değişince bağlam sızma riski | Elendi |
| C. Hazır arama kütüphanesi (Fuse.js/Lunr) | Hızlı başlangıç | Türkçe ek temizleme yine bizde; "RAG simülasyonu"nu göstermek ders projesinde daha öğretici | Elendi |

Grafikler için harici kütüphane yerine **elle yazılmış küçük SVG/CSS bileşenleri** (ilerleme çubuğu, bar grafik)
kullanılacak: bağımlılık az, tema uyumu kolay. Tailwind **v4** (`@tailwindcss/vite`) kullanılacak: ayar dosyası gerektirmez.

## 5. Kararlaştırılanlar (kullanıcı)

- Hedef kitle: ders/okul projesi → README ve `docs/plan.md` açıklayıcı olacak.
- Yönetim paneli **herkese açık** (demo kolaylığı).
- Kurgusal şirket adı: **Atlas Teknoloji A.Ş.**
- Proje konumu: `Desktop/sor-ik`.
- Teknoloji yığını ve ekranlar: verilen spesifikasyondaki gibi.

## 6. Tasarım

### 6.1 Mock veriler (`src/mocks/`)

| Çalışan | Departman / Pozisyon | İşe giriş | Kıdem → yıllık hak | Senaryo |
|---|---|---|---|---|
| Elif Yılmaz | Yazılım Geliştirme / Kıdemli Yazılım Mühendisi | 2019-03-04 | 7 yıl → 20 gün (11 kullanıldı, **9 kalan**) | Ana demo kullanıcısı, 4 izin kaydı (biri bekliyor) |
| Can Demir | Satış / Satış Temsilcisi | 2026-09-01 | < 1 yıl → henüz hak yok (1. yılda 14 gün) | **Hiç izni yok** → "Henüz izin kullanmadınız", oryantasyon |
| Zeynep Arslan | İnsan Kaynakları / İK Uzmanı | 2023-01-16 | 3 yıl → 14 gün | 2 kayıt, biri reddedildi |
| Murat Kaya | Yazılım Geliştirme / Mühendislik Müdürü | 2010-06-01 | 16 yıl → 26 gün | 5 kayıt, yüksek mesai |
| Ayşe Öztürk | Finans / Muhasebe Uzmanı | 2016-11-01 | 10 yıl → 20 gün | 3 kayıt |

- `leaveBalances.ts`: yıllık hak **kıdemden hesaplanır** (`calcAnnualEntitlement(hireDate, today)`), kullanılan
  gün mock; ayrıca mazeret ve hastalık izni hak/kullanılan.
- `leaveHistory.ts`, `overtime.ts` (son 3 ay: Eylül–Ekim–Kasım 2026, saat), `policies.ts` (9 doküman:
  İzin, Fazla Mesai, Uzaktan Çalışma, Kıyafet, Masraf ve Harcırah, Oryantasyon, Yan Haklar, Disiplin ve Etik,
  Bordro), `faq.ts` (20+ soru, eş anlamlı anahtar kelimelerle).

### 6.2 Cevap motoru (`src/engine/`)

```
AnswerProvider (interface)  ← useChat bunu çağırır
   └─ MockAnswerProvider: gecikme (600–1200 ms) + generateAnswer()
generateAnswer(question, { employee, data, context, faqs }) → { answer, nextContext }
   ├─ normalize.ts   Türkçe küçük harf, ı→i ş→s ğ→g ç→c ö→o ü→u, noktalama, durak kelimeler, kaba ek temizleme
   ├─ intent.ts      anahtar kelime skorlaması + takip sorusu çözümü → Intent
   ├─ search.ts      politika bölümleri + FAQ üzerinde TF-IDF; eşik altı = sonuç yok
   ├─ context.ts     son 3 tur (soru, niyet, konu, ilgili kayıt id'si)
   └─ responders/    her niyet için cevap üreticisi
```

- **Niyetler:** `izin_bakiyesi`, `son_izin`, `izin_basvurusu`, `mesai`, `politika_sorusu`, `oryantasyon`,
  `maas_gunu`, `selamlama`, `bilinmeyen`.
- **Takip soruları:** soru kısa ve niyet sinyali zayıfsa ("Peki en son ne zaman kullandım?", "Onaylandı mı?",
  "Ya mazeret iznim?") bağlamdaki son konu devralınır. "Onaylandı mı?" → bağlamdaki son izin kaydının durumu.
- **Cevap yapısı** (`Answer`): `parts` (düz metin + tıklanabilir değer parçaları, örn. "9 gün" → bakiye detay
  paneli), isteğe bağlı `card` (izin bakiyesi ilerleme çubuğu / mesai bar grafiği / son izin kartı),
  `sources` (doküman id + bölüm id + başlık + alıntı), `actions` ("İK'ya talep oluştur", "İzin talebi oluştur",
  "Dokümanı aç").
- **Bilinmeyen:** niyet yok ve en iyi arama skoru eşik altındaysa: "Bu konuda dokümanlarda bilgi bulamadım"
  + "İK'ya talep oluştur". Asla tahmini cevap yok. Hem bu metin hem eşik testlerle korunur.
- **Yönetim panelinden eklenen FAQ**'lar `faqs` girdisine eklenir → motor anında kullanır.

### 6.3 Ekranlar

```
┌──────────┬──────────────────────────────────────────────┐
│ ◆ Sor İK │  Sor İK · Atlas Teknoloji   [Akıllı Bağlam] [☾] [EY ▾] │
│          ├──────────────────────────────────────────────┤
│ Sohbet   │   Merhaba Elif 👋 Size nasıl yardımcı olabilirim? │
│ Dokümanlar│  [Kalan iznim ne kadar?] [Maaşlar ne zaman…] … │
│ İzinlerim│                                              │
│ Yönetim  │  (EY) Kalan yıllık iznim ne kadar?            │
│          │  ┌ Sor İK ──────────────────────────────┐    │
│ Geçmiş ▸ │  │ Kalan yıllık izniniz: [9 gün]        │    │
│          │  │ ▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░ 11/20           │    │
│          │  │ 👍 👎 ⧉ 💬                            │    │
│          │  └──────────────────────────────────────┘    │
│          │  [ Sorunuzu yazın…                    ➤ ]     │
└──────────┴──────────────────────────────────────────────┘
mobil: yan menü → alt sekme çubuğu
```

1. **Sohbet:** boş durum + 6 öneri çipi; kullanıcı balonu solda avatarla, asistan cevabı kart; yazıyor
   animasyonu + harf harf akış; beğen/beğenme/kopyala/yorum (localStorage); sohbeti temizle; kullanıcı başına
   sohbet geçmişi listesi (çekmece panel).
2. **Dokümanlar:** kategori filtresi + arama; okuma görünümü `/dokumanlar/:docId#bolumId` → ilgili bölüme
   kaydırır ve geçici vurgular.
3. **İzinlerim:** bakiye kartları, geçmiş tablosu, "Yeni izin talebi" formu (tarih aralığı, iş günü sayımı,
   kalan günü aşarsa uyarı, gönderince "bekliyor" olarak eklenir; localStorage).
4. **Yönetim:** en çok sorulan 10 soru, cevaplanamayan sorular, beğeni oranı, haftalık soru grafiği
   (sahte taban veri + localStorage'daki gerçek oturum verisi), İK'ya yönlendirilen talepler, yeni FAQ formu.

### 6.4 Görsel kimlik

Koyu lacivert yan menü, açık gri içerik alanı, beyaz yumuşak gölgeli kartlar; vurgu rengi teal/turkuaz
(güven + sakinlik, "Ask Demi"den ayrışan kimlik). Koyu temada içerik alanı koyu lacivert tonlarına geçer.
Odak halkaları görünür, kontrast WCAG AA, tüm ikon butonlarında `aria-label`.
Boş / yükleniyor / hata durumları tasarlanmış (ör. bulunamayan doküman sayfası, boş izin geçmişi, boş analitik).

### 6.5 Kalıcılık (localStorage anahtarları, `sorik.` önekli)

`currentUser`, `theme`, `chats` (kullanıcı başına konuşmalar), `feedback`, `tickets`, `leaveRequests`,
`customFaqs`, `questionLog` (analitik için). Hepsi `useLocalStorage` ile, okuma hatasına dayanıklı.

### 6.6 Test

- Motor: her niyet için en az 2 test, takip sorusu zinciri testleri, normalize testleri, bilinmeyen soru
  testleri, kullanıcı değişince farklı cevap testi, eklenen FAQ'nın anında eşleşmesi.
- Yardımcılar: kıdem → yıllık hak hesabı, iş günü sayımı.
- UI testleri kapsam dışı; UI tarayıcıda elle doğrulanır (kabul senaryosu).

## 7. Uygulayıcıya bırakılanlar

- Mock metinlerin ve FAQ'ların tam içeriği, eşik değerinin ince ayarı.
- Bileşen bölümlemesinin ayrıntısı, animasyon süreleri.
- Git: depo başlatılıp adım adım commit'lenecek (yerel; uzak depoya gönderim yok).

**Tasarımcının kararları** (kullanıcı onayına açık):
- "Bekliyor" durumundaki talepler kalan bakiyeden düşülmez ama yeni talepte aşım uyarısı
  `kalan − bekleyen` üzerinden hesaplanır; bakiye kartında "onay bekleyen: X gün" ayrıca gösterilir.
- Akış efektinde önce metin harf harf yazılır, kart/kaynak/aksiyonlar metin bitince belirir.
- Kullanıcı değiştirilince aktif sohbet o kullanıcının kendi geçmişine geçer (bağlam sızmaz).
- İzin günleri iş günü (Pzt–Cum) olarak sayılır; resmi tatiller mock kapsam dışı.
