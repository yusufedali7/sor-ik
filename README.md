# Atlas İK — Çalışan Portalı ve Sor İK Asistanı (Demo)

**Sor İK**, kurgusal **Atlas Teknoloji A.Ş.** çalışanlarının izin, fazla mesai, maaş günü, şirket kuralları ve
oryantasyon gibi konulardaki tekrar eden sorularını yanıtlayan bir İK asistanı prototipidir.

> Bu bir **demo**dur: gerçek bir API, veritabanı, kimlik doğrulama ya da büyük dil modeli (LLM) **yoktur**.
> Tüm veriler `src/mocks/` altındaki sahte dosyalardan gelir; "yapay zekâ" cevapları kural tabanlı ve
> anahtar kelime eşleşmeli bir RAG simülasyonuyla üretilir. Uygulama tamamen tarayıcıda çalışır.

**Canlı demo:** https://yusufedali7.github.io/sor-ik/ (masaüstü ve mobil)

Asistanın temel ilkesi: **bilmediği konuda uydurmaz.** Dokümanlarda karşılığı olmayan sorularda
"Bu konuda dokümanlarda bilgi bulamadım" der ve İK'ya talep oluşturmayı önerir.

---

## Kurulum

Gereksinim: Node.js 20+ (geliştirmede Node 24 kullanıldı).

```bash
npm install
npm run dev        # http://localhost:5173
```

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Tip kontrolü (`tsc -b`) + üretim derlemesi (`dist/`) |
| `npm run preview` | Üretim derlemesini yerelde sunar |
| `npm test` | Vitest ile tüm testler (motor, mock veri tutarlılığı, yardımcılar) |
| `npm run test:watch` | Testleri izleme modunda çalıştırır |

Ek ayar gerekmez; yazı tipi bile paket olarak geldiği için internetsiz çalışır.

### Yayınlama (GitHub Pages)

`main` dalına her push'ta `.github/workflows/deploy.yml` testleri çalıştırır, `BASE_PATH=/<repo-adı>/` ile derler ve
GitHub Pages'e yükler. Doğrudan açılan alt sayfalar (ör. `/sor-ik/izinlerim`) için `404.html`, `index.html`'in kopyasıdır.
Yerelde yayın sürümünü denemek için: `BASE_PATH=/sor-ik/ npm run build && npx vite preview --base /sor-ik/`.

---

## Ekranlar

| Ekran | Yol | Ne yapar |
|---|---|---|
| **Ana Sayfa** | `/` | Kişisel özet (kalan izin, sonraki maaş, bekleyen talep, bu ay mesai), hızlı işlemler, yaklaşanlar, duyurular ve Sor İK soru kutusu |
| **Sor İK** | `/asistan` | Karşılama + 6 öneri çipi, harf harf akan cevaplar, kişisel bakiye/mesai kartları, kaynak kartları, beğen/beğenme/kopyala/yorum, sohbet geçmişi, "Akıllı Bağlam" |
| **Dokümanlar** | `/dokumanlar` | Kategori filtresi + arama; okuma görünümü. Kaynak bağlantısı (`/dokumanlar/:id#bolum`) ilgili bölüme kaydırır ve vurgular |
| **İzinlerim** | `/izinlerim` | Bakiye kartları, izin geçmişi, yeni izin talebi formu (iş günü sayımı, bakiye aşım uyarısı, "Bekliyor" olarak eklenir) |
| **Yönetim** | `/yonetim` | En çok sorulan 10 soru, cevaplanamayan sorular, beğeni oranı, haftalık soru grafiği, İK talepleri, yeni SSS ekleme |

Sağ üstteki **kullanıcı seçici** ile 5 çalışan arasında geçiş yapılır; cevaplar ve ekranlar o kişinin
verisine göre değişir. Ay/güneş düğmesi açık/koyu tema arasında geçiş yapar.

**Mobil:** yan menü 5 sekmeli alt çubuğa dönüşür; içerik alanını **sola/sağa kaydırarak** sekmeler arasında geçilir
(Ana Sayfa → Sor İK → İzinlerim → Dokümanlar → Yönetim). Form alanları, tablolar ve açık pencereler kaydırmayı tetiklemez;
form alanları 16 px olduğu için iOS odaklanınca sayfayı yakınlaştırmaz.

**Görsel dil:** derin lacivert menü, kırık beyaz zemin, ölçülü şampanya vurgu; başlıklar Fraunces (serif), metin Inter.

---

## Demo senaryosu (kabul kriterleri)

**Elif Yılmaz** (varsayılan kullanıcı) ile **Sor İK** sekmesinde (ya da Ana Sayfa'daki soru kutusundan) sırayla:

1. **"Kalan yıllık iznim ne kadar?"** → *Kalan yıllık izniniz: 9 gün* + ilerleme çubuğu. "9 gün"e tıklayınca ayrıntı paneli açılır.
2. **"En son ne zaman izin aldım?"** → 03.11.2026 – 05.11.2026, 3 gün yıllık izin.
   Ardından **"Onaylandı mı?"** → bağlamdan anlar: *Evet, … onaylandı (onaylayan: Murat Kaya).*
3. **"Uzaktan çalışabilir miyim?"** → Uzaktan Çalışma Politikası'ndan özet + kaynak kartı + "Dokümanı aç".
4. **"Şirketin hisse senedi fiyatı ne?"** → *Bu konuda dokümanlarda bilgi bulamadım…* + **İK'ya talep oluştur** (talep numarası ör. `IK-2026-1043`).

Sonra kullanıcıyı **Can Demir** (3 aylık yeni çalışan) yapın:

- "En son ne zaman izin aldım?" → *Henüz izin kullanmadınız.* + "İzin talebi oluştur"
- "Kalan yıllık iznim ne kadar?" → henüz hak oluşmadığı ve 01.09.2027'de 14 gün kazanacağı
- "İlk haftamda ne yapacağım?" → gün gün oryantasyon planı

Diğer çalışanlar: **Zeynep Arslan** (reddedilmiş bir talebi var), **Murat Kaya** (16 yıl → 26 gün), **Ayşe Öztürk** (Finans).

> Demo "bugün"ü **26 Kasım 2026** olarak sabitlenmiştir (`src/mocks/today.ts`). Yönetim panelindeki
> **Demo verisini sıfırla** düğmesi tarayıcıda biriken tüm oturum verisini temizler.

---

## Klasör yapısı

```
src/
  mocks/        # tüm sahte veriler (çalışanlar, izinler, mesai, politikalar, SSS, analitik tabanı, TODAY)
  engine/       # cevap motoru: normalize → intent → context → search → responders (+ testler)
  lib/          # saf yardımcılar: tarih, izin hesapları, maaş günü, analitik, storage (+ testler)
  state/        # AppState: giriş yapan kullanıcı, tema, localStorage'daki kullanıcı verileri, sohbetler
  hooks/        # useChat, useTypewriter, useLocalStorage
  components/   # layout/, chat/, leaves/, admin/, ui/
  pages/        # ChatPage, DocumentsPage, DocumentView, MyLeavesPage, AdminPage, NotFound
  types/        # domain ve sohbet tipleri
docs/
  superpowers/specs/…-design.md   # tasarım dokümanı
  plan.md                         # adım adım uygulama planı
```

---

## Mock verileri düzenlemek

Tüm sahte veri `src/mocks/` altındadır; dosyayı değiştirip kaydetmeniz yeterli (Vite sayfayı yeniler).
Değişiklikten sonra `npm test` çalıştırın: `src/mocks/mocks.test.ts` veri tutarlılığını kontrol eder.

| Dosya | İçerik | Dikkat edilecekler |
|---|---|---|
| `today.ts` | Demo'nun "bugün"ü | Kıdem, bakiye, maaş günü ve analitik haftaları buna göre hesaplanır |
| `employees.ts` | 5 çalışan | `id` diğer dosyalarda referans verilir; `hireDate` kıdemi (ve yıllık izin hakkını) belirler |
| `leaveBalances.ts` | Hak kuralları | Kıdem eşikleri (1–5: 14, 5–15: 20, 15+: 26), mazeret (5) ve hastalık (10) hakları |
| `leaveHistory.ts` | İzin kayıtları | `days` **iş günü** sayısı olmalı (test kontrol eder). Kullanılan gün, bu yılın **onaylı** kayıtlarından türetilir |
| `overtime.ts` | Son 3 ay mesai saatleri | Her çalışan için Eylül–Ekim–Kasım |
| `policies.ts` | 9 İK dokümanı | Her bölümün `id`'si kaynak bağlantısında kullanılır. Motorun doğrudan başvurduğu bölümler (ör. `bordro#odeme-gunu`, `fazla-mesai#ucretlendirme`) silinmemeli — test listeler |
| `faq.ts` | 24 SSS | `keywords` eş anlamlıları arama motoruna öğretir; `policyRef` kaynak kartını belirler |
| `analyticsBase.ts` | Yönetim paneli taban verisi | Oturum verisi bunun üzerine eklenir |

**Yeni doküman eklemek:** `policies.ts`'e bir nesne ekleyin (`id`, `title`, `category`, `updatedAt`, `summary`,
`sections[]`). Arama dizini otomatik kurulur; asistan yeni bölümleri hemen kullanır.

**Arayüzden SSS eklemek:** Yönetim → *Yeni SSS ekle*. Eklenen soru `localStorage`'a kaydedilir ve motorun
arama dizinine **anında** dahil olur.

---

## Cevap motoru nasıl çalışır?

```mermaid
flowchart LR
  Q[Soru] --> N[normalize.ts<br/>küçük harf, ı→i ş→s…,<br/>durak kelime, kaba ek soyma]
  N --> I[intent.ts<br/>önek eşleşmeli kurallar]
  C[(context.ts<br/>son 3 tur)] --> I
  I -->|kişisel| P[responders/leave, overtime<br/>çalışanın mock verisi]
  I -->|doküman| S[search.ts<br/>TF-IDF + kapsama eşiği]
  S -->|eşleşme var| D[responders/documents<br/>özet + kaynak kartı]
  S -->|eşleşme yok| U[bilinmeyen<br/>İK'ya talep]
  P --> A[Answer]
  D --> A
  U --> A
  A --> C
```

- **Niyetler:** `izin_bakiyesi`, `son_izin`, `izin_basvurusu`, `mesai`, `politika_sorusu`, `oryantasyon`, `maas_gunu`, `selamlama`, `bilinmeyen`.
- **Akıllı Bağlam:** son 3 tur saklanır. Kısa takip soruları ("Ya mazeret iznim?", "Peki en son ne zaman kullandım?",
  "Onaylandı mı?") önceki turun konusunu ve bahsedilen izin kaydını devralır. Bağlamdaki kayıt yalnızca
  **aynı çalışana** aitse kullanılır; kullanıcı değişince veri sızmaz.
- **Uydurmama:** doküman araması bir skor eşiği **ve** sorgu kelimelerinin en az yarısının eşleşmesi şartı arar;
  "şirket" gibi her yerde geçen kelimeler sayılmaz. Eşleşme yoksa cevap `answered: false` olur.
- **Saf fonksiyonlar:** `generateAnswer(request) → { answer, context }` aynı girdiye her zaman aynı çıktıyı verir;
  bu yüzden kolayca test edilir (`src/engine/*.test.ts`).
- **Gecikme ve akış:** `MockAnswerProvider` 600–1200 ms bekler; arayüz cevabı harf harf yazar
  (`prefers-reduced-motion` açıksa anında gösterir).

---

## Gerçek bir LLM / RAG'e geçiş

Arayüz motoru doğrudan çağırmaz; yalnızca `AnswerProvider` arayüzünü bilir (`src/engine/types.ts`):

```ts
export interface AnswerProvider {
  readonly name: string
  answer(req: AnswerRequest): Promise<AnswerResult>   // { answer: Answer, context: ConversationContext }
}
```

Gerçek bir sağlayıcıya geçmek için:

1. `AnswerProvider`'ı uygulayan bir sınıf yazın, ör. `src/engine/llmProvider.ts`:

   ```ts
   export class LlmAnswerProvider implements AnswerProvider {
     readonly name = 'llm'
     async answer(req: AnswerRequest): Promise<AnswerResult> {
       // API anahtarı tarayıcıda TUTULMAZ: istek sizin backend'inize gider,
       // backend vektör aramayla ilgili bölümleri bulup LLM'e "yalnızca bu kaynaklara dayan" talimatıyla gönderir.
       const res = await fetch('/api/ask', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ question: req.question, employeeId: req.employee.id, history: req.context.turns }),
       })
       if (!res.ok) throw new Error('Asistan şu an yanıt veremiyor')
       return res.json() // backend aynı Answer şemasını döndürür
     }
   }
   ```

2. `src/pages/ChatPage.tsx` içindeki tek satırı değiştirin (sayfa `/asistan` rotasındadır):

   ```ts
   const provider = new LlmAnswerProvider()   // önce: new MockAnswerProvider()
   ```

3. **`Answer` şemasını koruyun** (`parts`, `card`, `sources`, `actions`, `answered`). Arayüz bu şemayı çizer:
   kaynak kartları, tıklanabilir değerler, "İK'ya talep oluştur" butonu ve analitik (`answered`) buna dayanır.
   LLM'den yapılandırılmış çıktı (JSON / tool use) isteyerek bu şema doğrudan üretilebilir.
4. `search.ts`'teki TF-IDF'in yerini backend'deki bir vektör veritabanı alır; politika dokümanları bölüm bölüm
   (`policyId#sectionId`) parçalanıp gömülürse kaynak bağlantıları aynen çalışmaya devam eder.
5. Kişisel veriler (izin, mesai) LLM'e metin olarak verilmek yerine backend'de araç çağrısı (function calling)
   ile, oturum açmış kullanıcının yetkisiyle okunmalıdır.

Hata durumları zaten tasarlanmıştır: sağlayıcı `reject` ederse mesaj "Cevap alınırken bir sorun oluştu" kartına
ve **Tekrar dene** butonuna dönüşür.

---

## Tarayıcıda saklanan veriler

Tümü `localStorage`'da, `sorik.` önekiyle tutulur ve yalnızca bu tarayıcıya aittir:

| Anahtar | İçerik |
|---|---|
| `sorik.currentUser` | Seçili çalışan |
| `sorik.theme` | `light` / `dark` |
| `sorik.chats` | Çalışan başına sohbetler ve bağlam |
| `sorik.feedback` | Beğen/beğenme ve yorumlar |
| `sorik.tickets` | İK talepleri |
| `sorik.leaveRequests` | Formdan oluşturulan izin talepleri |
| `sorik.customFaqs` | Yönetim panelinden eklenen SSS'ler |
| `sorik.questionLog` | Analitik için soru günlüğü (son 500) |

Bozuk ya da erişilemeyen depolama (gizli pencere vb.) uygulamayı durdurmaz; varsayılan değerlerle devam eder.
Sıfırlamak için Yönetim → **Demo verisini sıfırla**.

---

## Erişilebilirlik

- Tüm etkileşimler klavyeyle yapılabilir; görünür odak halkaları; "İçeriğe geç" bağlantısı.
- İkon butonlarında `aria-label`; modallar yerel `<dialog>` ile odak yakalar ve Esc ile kapanır.
- Metin kontrastları WCAG AA (≥ 4.5:1) hedefiyle seçildi; grafik renkleri renk körlüğü doğrulayıcısından geçti.
- Durumlar yalnızca renkle değil ikon + metinle gösterilir; grafiklerin ekran okuyucu için tablo karşılığı vardır.
- Cevaplar `aria-live` bölgesinde duyurulur; `prefers-reduced-motion` desteklenir.

---

## Bilinen sınırlamalar

- Niyet tespiti kural tabanlıdır; çok farklı ifade edilmiş sorular dokümanda aranır, bulunamazsa İK'ya yönlendirilir.
- Türkçe ek temizleme kabadır (gerçek morfolojik analiz değildir).
- Resmi tatiller iş günü hesabına dahil değildir; izin yılı takvim yılı kabul edilmiştir.
- Tüm metinler ve kurallar kurgusaldır; hukuki bağlayıcılığı yoktur.
