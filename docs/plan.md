# Sor İK — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kurgusal Atlas Teknoloji A.Ş. için, tamamen tarayıcıda ve mock verilerle çalışan Türkçe İK soru-cevap asistanı "Sor İK"i kurmak.

**Architecture:** Saf fonksiyonlardan oluşan kural tabanlı + TF-IDF'li bir cevap motoru (`src/engine/`) bağlamı girdi alıp yeni bağlamı çıktı olarak döner; `MockAnswerProvider` onu gecikmeyle `AnswerProvider` arayüzünün arkasına koyar. React arayüzü (`src/pages`, `src/components`) uygulama durumunu `src/state/AppState.tsx` içindeki tek bir context'ten ve localStorage'dan alır.

**Tech Stack:** Vite, React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), lucide-react, react-router-dom v7, Vitest (+ jsdom yalnızca storage testi için).

**Spec:** `docs/superpowers/specs/2026-11-26-sor-ik-design.md`

## Global Constraints

- Gerçek API / veritabanı / kimlik doğrulama / LLM yok; her şey tarayıcıda.
- Arayüz dili Türkçe. Kurgusal şirket: **Atlas Teknoloji A.Ş.** Asistan adı: **Sor İK**.
- "Bugün" = `2026-11-26`, yalnızca `src/mocks/today.ts` içindeki `TODAY` sabitinden okunur.
- Kıdeme göre yıllık izin: <1 yıl: 0, 1–5 yıl: 14, 5–15 yıl: 20, 15+ yıl: 26 gün (alt sınır dahil).
- Mazeret izni 5 gün/yıl, hastalık izni (raporsuz ücretli) 10 gün/yıl. İzin yılı = takvim yılı.
- İzin günleri iş günü (Pzt–Cum) olarak sayılır; resmi tatiller kapsam dışı.
- Cevap gecikmesi 600–1200 ms; ardından harf harf akış; kart/kaynak/aksiyonlar metin bitince görünür.
- Bağlam en fazla son 3 tur tutar.
- Bilinmeyen soruda cevap metni tam olarak `Bu konuda dokümanlarda bilgi bulamadım.` ile başlar ve `createTicket` aksiyonu içerir; asla tahmini cevap üretilmez.
- localStorage anahtarları `sorik.` önekli: `currentUser`, `theme`, `chats`, `feedback`, `tickets`, `leaveRequests`, `customFaqs`, `questionLog`.
- Yönetim paneli herkese açık.
- `npm install && npm run dev` ek ayarsız çalışır; `npm run build` ve `npm test` hatasız geçer.
- Git yalnızca yerel; her task sonunda commit, uzak depoya push yok.

## Review Focus

1. **İlk açılış / bozuk localStorage** (boş, gizli pencere, elle bozulmuş JSON): uygulama varsayılanlarla açılmalı, hata vermemeli. → Task 7 `readStorage` testleri.
2. **Sohbet ortasında kullanıcı değiştirme:** önceki kullanıcının bağlamındaki kayıt id'si yeni kullanıcının cevabına sızmamalı. → Task 6 "bağlam başka çalışana ait kaydı göstermez" testi.
3. **Türkçe karakter ve büyük harf varyasyonları** ("KALAN IZNIM NE KADAR", "kalan iznim", "İZİN"): aynı niyete gitmeli; "izin" kelimesinin düşen ünlüsü ("iznim") tanınmalı. → Task 5 testleri.
4. **Anlamsız / boş girdi** (`"   ?!"`, tek harf): motor çökmeden `bilinmeyen` dönmeli; arayüzde boş mesaj gönderilemez. → Task 6 testi + Task 8 gönder butonu.
5. **Hatalı izin talebi** (bitiş başlangıçtan önce, geçmiş tarih, sadece hafta sonu, bekleyenlerle birlikte bakiyeyi aşan): anlaşılır hata/uyarı, yıllık izinde aşımda gönderim engellenir. → Task 2 `validateLeaveRequest` testleri.

---

## Dosya Yapısı

```
index.html, package.json, vite.config.ts, tsconfig*.json, README.md
src/
  main.tsx, App.tsx (router), index.css (Tailwind + tema token'ları)
  types/index.ts            # domain tipleri (Employee, LeaveRecord, Policy, FaqItem, ...)
  mocks/                    # today, employees, leaveHistory, leaveBalances, overtime, policies, faq, analyticsBase
  lib/                      # dates, leave, analytics, storage, ticket (saf yardımcılar + testler)
  engine/                   # types, normalize, search, intent, context, responders/*, generateAnswer, provider (+ testler)
  state/AppState.tsx        # current user, tema, leaveRequests, customFaqs, tickets, feedback, questionLog
  hooks/                    # useLocalStorage, useChat, useTypewriter
  components/               # layout/*, chat/*, ui/*
  pages/                    # ChatPage, DocumentsPage, DocumentView, MyLeavesPage, AdminPage, NotFound
```

---

### Task 1: Proje iskeleti + tarih yardımcıları

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `.gitignore`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/vite-env.d.ts`
- Create: `src/lib/dates.ts`, `src/mocks/today.ts`
- Test: `src/lib/dates.test.ts`

**Interfaces:**
- Produces:
  - `TODAY: string` (`'2026-11-26'`)
  - `parseISODate(iso: string): Date` (UTC gece yarısı)
  - `toISODate(d: Date): string`
  - `formatDateTR(iso: string): string` → `'03.11.2026'`
  - `formatDateLongTR(iso: string): string` → `'15 Aralık 2026 Salı'`
  - `fullYearsBetween(fromIso: string, toIso: string): number`
  - `countBusinessDays(startIso: string, endIso: string): number` (iki uç dahil, Pzt–Cum; bitiş < başlangıç → 0)
  - `addDays(iso: string, n: number): string`
  - `isWeekend(iso: string): boolean`

- [ ] **Step 1:** `git init`; `npm init -y`; bağımlılıkları kur:
  `npm i react react-dom react-router-dom lucide-react` ve
  `npm i -D vite @vitejs/plugin-react typescript @types/react @types/react-dom tailwindcss @tailwindcss/vite vitest jsdom`.
  Scripts: `"dev": "vite"`, `"build": "tsc -b && vite build"`, `"preview": "vite preview"`, `"test": "vitest run"`, `"test:watch": "vitest"`. `"type": "module"`.
  `vite.config.ts`: react + tailwindcss eklentileri, `test: { environment: 'node' }`.
  `index.css`: `@import "tailwindcss";` ve `@custom-variant dark (&:where(.dark, .dark *));`.
  `App.tsx` geçici olarak "Sor İK" başlığı render etsin. `.gitignore`: `node_modules`, `dist`.
- [ ] **Step 2: Failing test** `src/lib/dates.test.ts`:
  ```ts
  expect(formatDateTR('2026-11-03')).toBe('03.11.2026')
  expect(formatDateLongTR('2026-12-15')).toBe('15 Aralık 2026 Salı')
  expect(fullYearsBetween('2019-03-04', '2026-11-26')).toBe(7)
  expect(fullYearsBetween('2021-11-26', '2026-11-26')).toBe(5)
  expect(fullYearsBetween('2021-11-27', '2026-11-26')).toBe(4)
  expect(countBusinessDays('2026-11-27', '2026-12-02')).toBe(4)
  expect(countBusinessDays('2026-11-28', '2026-11-29')).toBe(0)   // hafta sonu
  expect(countBusinessDays('2026-11-05', '2026-11-03')).toBe(0)   // ters aralık
  expect(isWeekend('2026-11-29')).toBe(true)
  expect(addDays('2026-11-30', 2)).toBe('2026-12-02')
  ```
- [ ] **Step 3:** `npx vitest run src/lib/dates.test.ts` → FAIL (modül yok).
- [ ] **Step 4:** `dates.ts`'i yaz (tüm hesaplar UTC; `Intl`'e güvenmeden ay/gün adları için sabit Türkçe diziler).
- [ ] **Step 5:** `npx vitest run src/lib/dates.test.ts` → PASS; `npm run build` → başarılı.
- [ ] **Step 6:** Commit: `git add -A && git commit -m "chore: scaffold Vite+React+TS+Tailwind, add date utils"` (spec dosyası da bu commit'e girer).

---

### Task 2: Domain tipleri, mock veriler ve izin hesapları

**Files:**
- Create: `src/types/index.ts`, `src/mocks/employees.ts`, `src/mocks/leaveHistory.ts`, `src/mocks/leaveBalances.ts`, `src/mocks/overtime.ts`, `src/mocks/policies.ts`, `src/mocks/faq.ts`, `src/mocks/index.ts`, `src/lib/leave.ts`
- Test: `src/lib/leave.test.ts`, `src/mocks/mocks.test.ts`

**Interfaces:**
- Consumes: Task 1 `dates.ts`, `TODAY`.
- Produces (`src/types/index.ts`):
  ```ts
  type LeaveType = 'yillik' | 'mazeret' | 'hastalik' | 'ucretsiz'
  type LeaveStatus = 'onaylandi' | 'bekliyor' | 'reddedildi'
  interface Employee { id: string; firstName: string; lastName: string; fullName: string; department: string;
    position: string; hireDate: string; managerId: string | null; managerName: string | null; initials: string; email: string }
  interface LeaveRecord { id: string; employeeId: string; type: LeaveType; startDate: string; endDate: string;
    days: number; status: LeaveStatus; approverName?: string; note?: string; createdAt: string }
  interface LeaveBucket { entitled: number; used: number; remaining: number }
  interface LeaveBalance { employeeId: string; year: number; annual: LeaveBucket; excuse: LeaveBucket; sick: LeaveBucket;
    pendingAnnualDays: number; yearsOfService: number; nextEntitlementDate?: string }
  interface OvertimeMonth { employeeId: string; month: string /* '2026-09' */; label: string /* 'Eylül' */; hours: number; paid: boolean }
  type PolicyCategory = 'İzin' | 'Çalışma Düzeni' | 'Finans' | 'Oryantasyon' | 'Yan Haklar' | 'Kurallar'
  interface PolicySection { id: string; heading: string; body: string }
  interface Policy { id: string; title: string; category: PolicyCategory; updatedAt: string; summary: string; sections: PolicySection[] }
  interface FaqItem { id: string; question: string; answer: string; keywords: string[];
    policyRef?: { policyId: string; sectionId: string }; custom?: boolean; createdAt?: string }
  ```
- Produces (`src/lib/leave.ts`):
  - `calcAnnualEntitlement(hireDate: string, today: string): number`
  - `getLeaveBalance(employee: Employee, records: LeaveRecord[], today: string): LeaveBalance` — `used` = bu takvim yılındaki **onaylı** kayıtların gün toplamı (türe göre); `pendingAnnualDays` = bekleyen yıllık; hak 0 ise `nextEntitlementDate` = işe girişin 1. yıl dönümü.
  - `latestTakenLeave(records: LeaveRecord[], today: string): LeaveRecord | undefined` — başlangıcı ≤ bugün olan en yeni **onaylı** kayıt.
  - `validateLeaveRequest(input: { type: LeaveType; startDate: string; endDate: string }, balance: LeaveBalance, today: string): { days: number; errors: string[]; warnings: string[]; canSubmit: boolean }`
  - `LEAVE_TYPE_LABELS: Record<LeaveType, string>` (`'Yıllık izin'`, `'Mazeret izni'`, `'Hastalık izni'`, `'Ücretsiz izin'`), `LEAVE_STATUS_LABELS: Record<LeaveStatus, string>` (`'Onaylandı'`, `'Bekliyor'`, `'Reddedildi'`)
- Produces (`src/mocks/index.ts`): `employees`, `leaveHistory`, `overtime`, `policies`, `faqs` yeniden dışa aktarımı; `getEmployee(id)`.

**Mock veri kuralları** (değerler spec §6.1'den):
- Çalışan id'leri: `emp-elif`, `emp-can`, `emp-zeynep`, `emp-murat`, `emp-ayse`. Elif, Zeynep, Ayşe'nin yöneticisi Murat; Can'ın yöneticisi Ayşe değil, Satış müdürü olarak kurgusal "Selin Aydın" (`managerId: null`, `managerName: 'Selin Aydın'`); Murat'ın `managerName: 'Hakan Şahin'`.
- Elif kayıtları (birebir): `2026-02-16→02-20` yıllık 5 onaylı; `2026-07-13→07-15` yıllık 3 onaylı; `2026-09-10→09-10` mazeret 1 onaylı; `2026-11-03→11-05` yıllık 3 onaylı (onaylayan Murat Kaya); `2026-12-28→12-31` yıllık 4 bekliyor.
- Can: **hiç kayıt yok**. Zeynep: 2 kayıt (biri `reddedildi`). Murat: 5 kayıt. Ayşe: 3 kayıt. Herkes en fazla 5 kayıt.
- Overtime: her çalışan için `2026-09`, `2026-10`, `2026-11`; Elif 6 / 8 / 4 saat; Kasım `paid: false`, diğerleri `true`.
- Politikalar: 9 doküman, id'ler `izin-politikasi`, `fazla-mesai`, `uzaktan-calisma`, `kiyafet`, `masraf-harcirah`, `oryantasyon`, `yan-haklar`, `disiplin-etik`, `bordro`. Her biri 3–5 bölüm, gerçekçi Türkçe metin. Motorun doğrudan başvurduğu bölüm id'leri **mutlaka** var olmalı:
  `izin-politikasi`: `yillik-izin-haklari`, `basvuru-sureci`, `mazeret-izni`, `hastalik-izni`; `fazla-mesai`: `tanim`, `onay`, `ucretlendirme`; `uzaktan-calisma`: `hibrit-model`, `kosullar`, `ekipman`; `oryantasyon`: `ilk-hafta`; `bordro`: `odeme-gunu`.
  Bordro `odeme-gunu`: maaşlar her ayın 15'inde; hafta sonu/resmi tatile denk gelirse bir önceki iş günü. Fazla mesai `ucretlendirme`: saat ücretinin %50 fazlası, ertesi ay bordrosunda; isteğe bağlı serbest zaman (1 saat → 1,5 saat). Uzaktan çalışma `hibrit-model`: haftada 2 gün uzaktan, Salı–Perşembe ofis çekirdek günleri; deneme süresi (ilk 2 ay) bitmeden uzaktan yok. Oryantasyon `ilk-hafta`: Pazartesi–Cuma gün gün plan, satırlar `Pazartesi: ...` biçiminde.
  Doküman metinlerinde **"hisse", "senet", "borsa", "fiyat", "pizza", "hava durumu"** geçmez (bilinmeyen soru testleri buna dayanır).
- FAQ: en az 20 madde; her biri eş anlamlı `keywords` (ör. `['izin','tatil','yıllık izin']`) ve mümkünse `policyRef`.

- [ ] **Step 1: Failing tests** `src/lib/leave.test.ts`:
  ```ts
  // kıdem tablosu
  expect(calcAnnualEntitlement('2026-09-01', TODAY)).toBe(0)
  expect(calcAnnualEntitlement('2023-01-16', TODAY)).toBe(14)
  expect(calcAnnualEntitlement('2021-11-27', TODAY)).toBe(14)
  expect(calcAnnualEntitlement('2021-11-26', TODAY)).toBe(20)
  expect(calcAnnualEntitlement('2019-03-04', TODAY)).toBe(20)
  expect(calcAnnualEntitlement('2011-11-26', TODAY)).toBe(26)
  // Elif bakiyesi
  const b = getLeaveBalance(elif, leaveHistory, TODAY)
  expect(b.annual).toEqual({ entitled: 20, used: 11, remaining: 9 })
  expect(b.pendingAnnualDays).toBe(4)
  expect(b.excuse).toEqual({ entitled: 5, used: 1, remaining: 4 })
  // Can
  const c = getLeaveBalance(can, leaveHistory, TODAY)
  expect(c.annual.entitled).toBe(0); expect(c.nextEntitlementDate).toBe('2027-09-01')
  // son izin
  expect(latestTakenLeave(elifRecords, TODAY)?.startDate).toBe('2026-11-03')
  expect(latestTakenLeave([], TODAY)).toBeUndefined()
  // validateLeaveRequest (Review Focus 5)
  v('yillik','2026-12-03','2026-12-01') → errors içerir 'Bitiş tarihi başlangıçtan önce olamaz.', canSubmit false
  v('yillik','2026-11-20','2026-11-20') → errors içerir 'Geçmiş bir tarih için talep oluşturulamaz.'
  v('yillik','2026-11-28','2026-11-29') → errors içerir 'Seçilen aralıkta iş günü yok.'
  v('yillik','2026-12-01','2026-12-07') (Elif: 5 iş günü, kalan 9 − bekleyen 4 = 5) → canSubmit true, warnings boş
  v('yillik','2026-12-01','2026-12-08') (6 gün) → warnings içerir 'Bu talep kullanılabilir yıllık izninizi (5 gün) aşıyor.', canSubmit false
  v('mazeret','2026-12-01','2026-12-05') (4 gün, kalan 4) → canSubmit true
  ```
  `src/mocks/mocks.test.ts`: 5 çalışan; politika sayısı 8–10; FAQ ≥ 20; her kaydın `days === countBusinessDays(start,end)`; Can'ın kaydı 0; her çalışanın ≤ 5 kaydı; yukarıda listelenen bölüm id'lerinin her biri mevcut; hiçbir politika metni (normalize edilmiş) `hisse|senet|borsa|fiyat|pizza` içermiyor; tüm `policyRef`'ler var olan bölüme işaret ediyor.
- [ ] **Step 2:** `npx vitest run src/lib src/mocks` → FAIL.
- [ ] **Step 3:** Tipleri, mock dosyalarını ve `leave.ts`'i yaz.
- [ ] **Step 4:** `npx vitest run src/lib src/mocks` → PASS.
- [ ] **Step 5:** Commit: `feat: add domain types, mock HR data and leave calculations`

---

### Task 3: Türkçe normalizasyon

**Files:**
- Create: `src/engine/normalize.ts`
- Test: `src/engine/normalize.test.ts`

**Interfaces:**
- Produces:
  - `foldTurkish(s: string): string` — `toLocaleLowerCase('tr-TR')` sonra ı→i, ş→s, ğ→g, ç→c, ö→o, ü→u, â→a, î→i, û→u
  - `tokenize(s: string): string[]` — fold + noktalama/rakam dışı ayırma; boş token yok
  - `STOPWORDS: Set<string>` (ve, ile, bir, bu, şu, o, mi, mı, mu, mü, ne, de, da, ki, için, gibi, ben, benim, siz, nasıl, nedir, var, mı… folded hâlleriyle)
  - `stem(token: string): string` — sondan ek listesini en uzun eşleşmeden başlayarak tekrar tekrar soy, kök ≥ 3 harf kalana kadar
  - `analyze(s: string): string[]` — tokenize → stopword çıkar → stem (arama için)

- [ ] **Step 1: Failing test:**
  ```ts
  expect(foldTurkish('Şirketin ĞIİ çöü')).toBe('sirketin gii cou')
  expect(foldTurkish('İZİN')).toBe('izin')
  expect(tokenize('Kalan yıllık iznim ne kadar?')).toEqual(['kalan','yillik','iznim','ne','kadar'])
  expect(tokenize('   ?!')).toEqual([])
  expect(stem('izinlerim')).toBe('izin')
  expect(stem('maaslar')).toBe('maas')
  expect(stem('calisabilir')).toBe('calis')
  expect(stem('politikasi')).toBe('politika')
  expect(stem('kurallari')).toBe('kural')
  expect(stem('izin')).toBe('izin')        // aşırı soyma yok
  expect(analyze('Uzaktan çalışabilir miyim?')).toEqual(['uzaktan','calis'])
  ```
- [ ] **Step 2:** `npx vitest run src/engine/normalize.test.ts` → FAIL.
- [ ] **Step 3:** Uygula. Ek listesi en az: `abilir, ebilir, lerimiz, larimiz, leri, lari, ler, lar, imiz, iniz, umuz, unuz, sini, si, su, im, um, in, un, i, u, dan, den, da, de, nin, nun, yim, miyim`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5:** Commit: `feat(engine): add Turkish normalization and stemming`

---

### Task 4: TF-IDF doküman arama

**Files:**
- Create: `src/engine/search.ts`
- Test: `src/engine/search.test.ts`

**Interfaces:**
- Consumes: `analyze`, `Policy`, `FaqItem`.
- Produces:
  ```ts
  type SearchDoc = { key: string; kind: 'section' | 'faq'; policyId?: string; sectionId?: string; faqId?: string; terms: string[] }
  interface SearchIndex { docs: SearchDoc[]; idf: Map<string, number> }
  interface SearchHit { kind: 'section' | 'faq'; key: string; policyId?: string; sectionId?: string; faqId?: string; score: number }
  buildIndex(policies: Policy[], faqs: FaqItem[]): SearchIndex
  search(index: SearchIndex, query: string, limit?: number /* 3 */): SearchHit[]   // MIN_SCORE altı elenir
  export const MIN_SCORE: number
  ```
  Bölüm terimleri = `analyze(policy.title + heading)` ×2 ağırlık + `analyze(body)`; FAQ terimleri = `analyze(question)` ×2 + `analyze(keywords.join(' '))` ×2 + `analyze(answer)`. Skor: sorgu terimleri üzerinde `tf·idf` toplamı / `sqrt(len(doc))`; `idf = ln(1 + N/df)`. MIN_SCORE testlere göre ayarlanır.

- [ ] **Step 1: Failing test** (gerçek mock verilerle):
  ```ts
  top('Uzaktan çalışabilir miyim?') → policyId 'uzaktan-calisma'
  top('Kıyafet kuralları neler?') → policyId 'kiyafet'
  top('Harcırah ne kadar?') → policyId 'masraf-harcirah'
  top('Yemek kartına ne kadar yükleniyor?') → policyId 'yan-haklar' (ya da policyRef'i yan-haklar olan FAQ)
  top('Disiplin cezası nasıl verilir?') → policyId 'disiplin-etik'
  expect(search(idx, 'Şirketin hisse senedi fiyatı ne?')).toEqual([])
  expect(search(idx, 'En iyi pizza nerede yenir?')).toEqual([])
  expect(search(idx, '')).toEqual([])
  // eklenen FAQ anında aranabilir
  const idx2 = buildIndex(policies, [...faqs, { id:'c1', question:'Otopark kartı nasıl alınır?', answer:'Resepsiyondan...', keywords:['otopark','park yeri'], custom:true }])
  expect(search(idx2, 'otoparka nasıl başvururum')[0].faqId).toBe('c1')
  ```
  (`top(q)` = ilk hit'in `policyId`'si, FAQ ise `faq.policyRef.policyId`.)
- [ ] **Step 2:** → FAIL. **Step 3:** Uygula. **Step 4:** → PASS (gerekirse yalnızca `MIN_SCORE`/mock metinleri ayarla, test değişmez).
- [ ] **Step 5:** Commit: `feat(engine): add TF-IDF search over policies and FAQ`

---

### Task 5: Niyet tespiti ve bağlam (takip soruları)

**Files:**
- Create: `src/engine/types.ts`, `src/engine/context.ts`, `src/engine/intent.ts`
- Test: `src/engine/intent.test.ts`, `src/engine/context.test.ts`

**Interfaces:**
- Produces (`src/engine/types.ts`):
  ```ts
  type Intent = 'izin_bakiyesi' | 'son_izin' | 'izin_basvurusu' | 'mesai' | 'politika_sorusu' | 'oryantasyon' | 'maas_gunu' | 'selamlama' | 'bilinmeyen'
  interface ContextTurn { question: string; intent: Intent; leaveType?: LeaveType; recordId?: string; policyId?: string; sectionId?: string }
  interface ConversationContext { turns: ContextTurn[] }      // en yeni sonda, max 3
  interface IntentResult { intent: Intent; leaveType?: LeaveType; focus?: 'status'; followUp: boolean }
  ```
- Produces (`context.ts`): `EMPTY_CONTEXT`, `pushTurn(ctx, turn): ConversationContext` (4. tur eklenince en eski düşer), `lastTurn(ctx): ContextTurn | undefined`.
- Produces (`intent.ts`): `detectIntent(question: string, ctx: ConversationContext): IntentResult`
  Kural: `tokenize` edilmiş folded token'lar **önek** eşleşmesiyle niyet anahtar kelimelerine puanlanır (ör. `izn`/`izin` → izin konusu; `kalan`, `bakiye`, `hak`, `kac gun`, `ne kadar` → bakiye; `en son`, `son`, `ne zaman`, `kullan`, `aldim`, `gecmis` → son_izin; `talep`, `basvur`, `nasil al`, `olustur`, `iste` → başvuru; `mesai` → mesai; `maas`, `bordro`, `yat` → maas_gunu; `oryantasyon`, `ilk hafta`, `ilk gun`, `yeni basla` → oryantasyon; `merhaba`, `selam`, `gunaydin`, `iyi gunler`, `naber`, `tesekkur` → selamlama). İzin türü: `mazeret`, `hastalik`/`rapor`, `yillik` → `leaveType`. Güçlü sinyal yoksa ve bağlamda son tur varsa takip sorusu olarak çözülür: `onay`/`durum`/`reddedil` → son turun izin niyetine `focus:'status'` ile `son_izin`; yalnız izin türü ("Ya mazeret iznim?") → son turun niyeti + yeni `leaveType`; "peki/ya/o/bu" + zaman sinyali → `son_izin`. Hiçbiri değilse `politika_sorusu` (arama karar verir; Task 6).

- [ ] **Step 1: Failing tests** (`intent.test.ts`, her niyet ≥ 2):
  ```ts
  d('Kalan yıllık iznim ne kadar?').intent === 'izin_bakiyesi'
  d('KALAN IZNIM NE KADAR').intent === 'izin_bakiyesi'        // Review Focus 3
  d('Kaç gün izin hakkım var?').intent === 'izin_bakiyesi'
  d('En son ne zaman izin aldım?').intent === 'son_izin'
  d('Son iznimi ne zaman kullandım?').intent === 'son_izin'
  d('İzin nasıl talep ederim?').intent === 'izin_basvurusu'
  d('Yıllık izin başvurusu yapmak istiyorum').intent === 'izin_basvurusu'
  d('Fazla mesai nasıl ödeniyor?').intent === 'mesai'
  d('Bu ay kaç saat mesai yaptım?').intent === 'mesai'
  d('Maaşlar ne zaman yatıyor?').intent === 'maas_gunu'
  d('Bordro günü hangisi?').intent === 'maas_gunu'
  d('İlk haftamda ne yapacağım?').intent === 'oryantasyon'
  d('Oryantasyon programı nedir?').intent === 'oryantasyon'
  d('Merhaba').intent === 'selamlama'; d('Günaydın!').intent === 'selamlama'
  d('Uzaktan çalışabilir miyim?').intent === 'politika_sorusu'
  d('Kıyafet kuralları neler?').intent === 'politika_sorusu'
  d('Ya mazeret iznim?', ctx(izin_bakiyesi)) → { intent:'izin_bakiyesi', leaveType:'mazeret', followUp:true }
  d('Peki en son ne zaman kullandım?', ctx(izin_bakiyesi)) → { intent:'son_izin', followUp:true }
  d('Onaylandı mı?', ctx(son_izin, recordId:'l4')) → { intent:'son_izin', focus:'status', followUp:true }
  d('Onaylandı mı?', EMPTY_CONTEXT) → { intent:'son_izin', focus:'status', followUp:false }
  ```
  `context.test.ts`: 4 tur push edilince `turns.length === 3` ve ilk soru düşmüş; `lastTurn(EMPTY_CONTEXT) === undefined`.
- [ ] **Step 2:** → FAIL. **Step 3:** Uygula. **Step 4:** → PASS.
- [ ] **Step 5:** Commit: `feat(engine): add intent detection with follow-up context`

---

### Task 6: Cevap üreticileri, `generateAnswer` ve `AnswerProvider`

**Files:**
- Create: `src/engine/responders/leave.ts`, `src/engine/responders/overtime.ts`, `src/engine/responders/documents.ts`, `src/engine/responders/smalltalk.ts`, `src/engine/generateAnswer.ts`, `src/engine/provider.ts`, `src/engine/index.ts`, `src/lib/payday.ts`
- Test: `src/engine/generateAnswer.test.ts`, `src/engine/provider.test.ts`, `src/lib/payday.test.ts`

**Interfaces:**
- Consumes: Task 2 (`getLeaveBalance`, `latestTakenLeave`, labels), Task 4 (`buildIndex`, `search`), Task 5 (`detectIntent`, `pushTurn`).
- Produces (ekle: `src/engine/types.ts`):
  ```ts
  type ValueAction = { type: 'openLeaveDetail'; leaveType: LeaveType } | { type: 'openOvertimeDetail' }
  type AnswerPart = { kind: 'text'; text: string } | { kind: 'value'; text: string; action: ValueAction }
  type AnswerCard =
    | { type: 'leaveBalance'; balance: LeaveBalance; focus: LeaveType }
    | { type: 'lastLeave'; record: LeaveRecord; pendingCount: number }
    | { type: 'overtime'; months: OvertimeMonth[]; totalHours: number }
    | { type: 'checklist'; title: string; items: string[] }
  interface SourceRef { policyId: string; sectionId: string; policyTitle: string; sectionHeading: string; excerpt: string }
  type AnswerAction = { type: 'createTicket' } | { type: 'newLeaveRequest' } | { type: 'openDocument'; policyId: string; sectionId: string }
  interface Answer { intent: Intent; parts: AnswerPart[]; card?: AnswerCard; sources: SourceRef[]; actions: AnswerAction[]; answered: boolean }
  interface EngineData { leaveHistory: LeaveRecord[]; overtime: OvertimeMonth[]; policies: Policy[]; faqs: FaqItem[]; today: string }
  interface AnswerRequest { question: string; employee: Employee; context: ConversationContext; data: EngineData }
  interface AnswerResult { answer: Answer; context: ConversationContext }
  interface AnswerProvider { readonly name: string; answer(req: AnswerRequest): Promise<AnswerResult> }
  ```
- Produces:
  - `generateAnswer(req: AnswerRequest): AnswerResult` — saf; çalışan verisini **yalnızca** `req.employee.id`'ye göre filtreler.
  - `answerToPlainText(a: Answer): string` (kopyala ve akış efekti için `parts` birleşimi)
  - `class MockAnswerProvider implements AnswerProvider` — `constructor(opts?: { minDelayMs?: number; maxDelayMs?: number; random?: () => number })` varsayılan 600/1200; `answer()` gecikme sonrası `generateAnswer` döner.
  - `nextPayday(today: string): string` (`src/lib/payday.ts`) — ayın 15'i, hafta sonuysa önceki Cuma; bugün o tarihi geçtiyse sonraki ay.

**Cevap metinleri** (birebir başlangıçlar; devamı uygulayıcıya):
- Bakiye: `[text 'Kalan yıllık izniniz: '] [value '9 gün' → openLeaveDetail yillik] [text '. Bu yıl 20 günlük hakkınızın 11 gününü kullandınız.']` + bekleyen varsa ` Ayrıca onay bekleyen 4 günlük talebiniz var.`; kart `leaveBalance`. Hak 0 ise: `Henüz yıllık izin hakkınız oluşmadı.` + `01.09.2027` tarihinde 14 gün kazanacağı bilgisi. `leaveType` mazeret/hastalık ise o kova.
- Son izin: `En son 03.11.2026 – 05.11.2026 tarihleri arasında 3 gün yıllık izin kullandınız.`; kart `lastLeave`; bağlama `recordId`. Kayıt yoksa: `Henüz izin kullanmadınız.` + aksiyon `newLeaveRequest`.
- `focus:'status'`: bağlamdaki `recordId` **bu çalışana aitse** o kayıt, değilse çalışanın en yeni kaydı; `Evet, 03.11.2026 – 05.11.2026 tarihli yıllık izin talebiniz onaylandı (onaylayan: Murat Kaya).` / `... talebiniz henüz onay bekliyor.` / `... talebiniz reddedildi.`; kayıt yoksa `Henüz izin kaydınız bulunmuyor.` + `newLeaveRequest`.
- Başvuru: `izin-politikasi/basvuru-sureci` özetinden adımlar + kaynak + aksiyonlar `newLeaveRequest`, `openDocument`.
- Mesai: `Son 3 ayda toplam 18 saat fazla mesai yaptınız` + kart `overtime` + `fazla-mesai/ucretlendirme` özeti ve kaynağı.
- Maaş: `bordro/odeme-gunu` özeti + `Bir sonraki maaş ödemesi: 15 Aralık 2026 Salı.` + kaynak.
- Oryantasyon: `Merhaba Can, ilk haftanız için plan şöyle:` + kart `checklist` (`ilk-hafta` satırları) + kaynak.
- Politika: `search` sonucu; FAQ ise `faq.answer`, bölüm ise ilk 2 cümle; `{policyTitle} dokümanına göre: …` + kaynak + `openDocument`. Hit yoksa → bilinmeyen.
- Selamlama: `Merhaba Elif! Ben Sor İK, Atlas Teknoloji'nin İK asistanıyım.` + neler sorulabileceği.
- Bilinmeyen: `Bu konuda dokümanlarda bilgi bulamadım. Yanlış bilgi vermemek için tahmin yürütmüyorum; isterseniz sorunuzu İK ekibine iletebilirim.` + `createTicket`, `answered:false`, `sources: []`.

- [ ] **Step 1: Failing tests** `src/lib/payday.test.ts`:
  ```ts
  expect(nextPayday('2026-11-26')).toBe('2026-12-15')
  expect(nextPayday('2026-11-10')).toBe('2026-11-13')   // 15 Kasım Pazar → Cuma
  expect(nextPayday('2026-11-14')).toBe('2026-12-15')
  expect(nextPayday('2026-12-15')).toBe('2026-12-15')
  ```
  `src/engine/generateAnswer.test.ts` (`ask(q, emp, ctx?)` yardımcı; `text = answerToPlainText`):
  ```ts
  // Kabul akışı 1–4 (Elif)
  r1 = ask('Kalan yıllık iznim ne kadar?', elif) → text contains 'Kalan yıllık izniniz: 9 gün'; card.type 'leaveBalance'; value part action openLeaveDetail
  r2 = ask('En son ne zaman izin aldım?', elif, r1.context) → text contains '03.11.2026 – 05.11.2026'; card.type 'lastLeave'
  r3 = ask('Onaylandı mı?', elif, r2.context) → text startsWith 'Evet' and contains 'Murat Kaya'
  r4 = ask('Uzaktan çalışabilir miyim?', elif) → sources[0].policyId 'uzaktan-calisma'; actions has openDocument
  r5 = ask('Şirketin hisse senedi fiyatı ne?', elif) → answered false; text startsWith 'Bu konuda dokümanlarda bilgi bulamadım.'; actions has createTicket; sources []
  // takip zinciri (spec örneği)
  'Yıllık iznim ne kadar?' → 'Peki en son ne zaman kullandım?' → 'Onaylandı mı?' : sırasıyla izin_bakiyesi, son_izin, son_izin(status)
  ask('Ya mazeret iznim?', elif, r1.context) → text contains 'mazeret' ve '4 gün'
  // kullanıcıya göre değişim
  ask('Kalan yıllık iznim ne kadar?', can) → text contains 'Henüz yıllık izin hakkınız oluşmadı'
  ask('Kalan yıllık iznim ne kadar?', murat) → text contains '26 günlük'
  ask('En son ne zaman izin aldım?', can) → text contains 'Henüz izin kullanmadınız.'; actions has newLeaveRequest
  // Review Focus 2: bağlam başka çalışana ait kaydı göstermez
  ask('Onaylandı mı?', can, r2.context /* Elif'in recordId'si */) → text not contains '03.11.2026'; contains 'Henüz izin kaydınız bulunmuyor.'
  // diğer niyetler (her biri ≥ 2)
  ask('İzin nasıl talep ederim?') → intent izin_basvurusu; actions has newLeaveRequest; sources[0] izin-politikasi/basvuru-sureci
  ask('İzin başvurusu nereden yapılır?') → intent izin_basvurusu
  ask('Fazla mesai nasıl ödeniyor?', elif) → card.totalHours 18; sources[0].sectionId 'ucretlendirme'
  ask('Mesai saatlerim ne kadar?', can) → card.type 'overtime'; card.totalHours = Can'ın toplamı
  ask('Maaşlar ne zaman yatıyor?') → text contains '15 Aralık 2026 Salı'; sources[0] bordro/odeme-gunu
  ask('Maaş günü ne zaman?') → intent maas_gunu
  ask('İlk haftamda ne yapacağım?', can) → card.type 'checklist'; items.length >= 5; text contains 'Can'
  ask('Oryantasyon nasıl geçiyor?') → intent oryantasyon
  ask('Merhaba', elif) → text contains 'Elif'; ask('Selam') → intent selamlama
  ask('Kıyafet kuralları neler?') → sources[0].policyId 'kiyafet'
  // Review Focus 4
  ask('   ?!') → intent bilinmeyen, answered false
  ask('En iyi pizza nerede yenir?') → intent bilinmeyen
  // eklenen FAQ anında
  ask('Otopark kartı nasıl alınır?', elif, ctx, { faqs: [...faqs, customFaq] }) → text contains customFaq.answer
  // bağlam 3 tur ile sınırlı
  4 soru art arda → result.context.turns.length === 3
  ```
  `src/engine/provider.test.ts`: `random: () => 0` ile ≥ 600 ms, `() => 1` ile ≤ 1200 ms bekler (`vi.useFakeTimers` + `advanceTimersByTimeAsync`); dönen sonuç `generateAnswer` ile aynıdır.
- [ ] **Step 2:** → FAIL. **Step 3:** Uygula (niyet → responder; `politika_sorusu` arama boşsa `bilinmeyen`'e düşer). **Step 4:** `npm test` → hepsi PASS.
- [ ] **Step 5:** Commit: `feat(engine): add responders, generateAnswer and MockAnswerProvider`

---

### Task 7: Kalıcılık, uygulama durumu ve kabuk (layout, tema, kullanıcı seçici)

**Files:**
- Create: `src/lib/storage.ts`, `src/lib/ticket.ts`, `src/hooks/useLocalStorage.ts`, `src/state/AppState.tsx`, `src/components/layout/AppLayout.tsx`, `src/components/layout/Sidebar.tsx`, `src/components/layout/MobileTabBar.tsx`, `src/components/layout/TopBar.tsx`, `src/components/layout/UserSwitcher.tsx`, `src/components/layout/ThemeToggle.tsx`, `src/components/ui/Avatar.tsx`, `src/components/ui/Card.tsx`, `src/components/ui/Button.tsx`, `src/components/ui/Drawer.tsx`, `src/components/ui/Modal.tsx`, `src/components/ui/EmptyState.tsx`, `src/pages/NotFound.tsx`
- Modify: `src/App.tsx` (router), `src/index.css` (tema token'ları)
- Test: `src/lib/storage.test.ts` (`// @vitest-environment jsdom`), `src/lib/ticket.test.ts`

**Interfaces:**
- Produces:
  - `readStorage<T>(key: string, fallback: T): T` / `writeStorage<T>(key: string, value: T): void` — `sorik.` önekini kendisi ekler; erişim/JSON hatasında fallback, asla throw etmez.
  - `useLocalStorage<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void]`
  - `createTicketNumber(existingCount: number, today: string): string` → biçim `IK-{yıl}-{1043 + existingCount}` (ör. `IK-2026-1043`)
  - `src/state/AppState.tsx`: `AppStateProvider`, `useAppState()` →
    ```ts
    { employees: Employee[]; currentEmployee: Employee; setCurrentEmployeeId(id: string): void;
      theme: 'light' | 'dark'; toggleTheme(): void;
      leaveRecords: LeaveRecord[];                 // mock + localStorage talepleri (tüm çalışanlar)
      addLeaveRequest(r: Omit<LeaveRecord,'id'|'status'|'createdAt'>): LeaveRecord;
      faqs: FaqItem[]; addFaq(f: Omit<FaqItem,'id'|'custom'|'createdAt'>): void;   // mock + custom
      tickets: Ticket[]; addTicket(t: { question: string; details: string; category: string }): Ticket;
      feedback: Record<string, Feedback>; setFeedback(messageId: string, f: Feedback): void;
      questionLog: QuestionLogEntry[]; logQuestion(e: Omit<QuestionLogEntry,'id'|'at'>): void;
      engineData: EngineData }                     // useMemo ile türetilir
    ```
    Yeni tipler (`src/types/index.ts`'e ekle): `Ticket { id; number; employeeId; question; details; category; createdAt; status: 'Açık' | 'İnceleniyor' }`, `Feedback { rating: 'up' | 'down' | null; comment?: string; question: string; at: string }`, `QuestionLogEntry { id; employeeId; question; intent: Intent; answered: boolean; at: string }`.
  - Rotalar: `/` ChatPage, `/dokumanlar` DocumentsPage, `/dokumanlar/:policyId` DocumentView, `/izinlerim` MyLeavesPage, `/yonetim` AdminPage, `*` NotFound. Bu task'ta sayfalar yer tutucu olabilir.
- Tasarım: yan menü `bg-[#0f1f3d]`-benzeri koyu lacivert, içerik açık gri (`slate-100`), kartlar beyaz `rounded-2xl shadow-sm`; vurgu teal. Token'lar `index.css`'te CSS değişkeni olarak (`--color-brand`, `--color-surface`, …) ve `.dark` altında yeniden tanımlı. `md` altı: yan menü gizli, `MobileTabBar` sabit altta. Tüm ikon butonlarında `aria-label`, `focus-visible:ring-2`. Tema `<html class="dark">` ile; ilk değer `prefers-color-scheme`.

- [ ] **Step 1: Failing tests:** storage: yokken fallback; `localStorage.setItem('sorik.x','{bozuk')` → fallback; yaz-oku döngüsü; `localStorage.getItem` throw ederse fallback. ticket: `createTicketNumber(0,'2026-11-26') === 'IK-2026-1043'`, `createTicketNumber(5,…) === 'IK-2026-1048'`.
- [ ] **Step 2:** → FAIL. **Step 3:** Uygula (storage, ticket, hook, AppState, layout bileşenleri, router). **Step 4:** `npm test` PASS, `npm run build` başarılı.
- [ ] **Step 5:** `npm run dev`, tarayıcıda: 4 menü öğesi arasında gezinme, kullanıcı değiştirme (sayfa yenilenince korunur), tema geçişi, 375 px genişlikte alt sekme çubuğu, Tab ile tüm kontrollere odak halkası.
- [ ] **Step 6:** Commit: `feat(ui): add app shell, theme, user switcher and persisted state`

---

### Task 8: Sohbet ekranı

**Files:**
- Create: `src/hooks/useChat.ts`, `src/hooks/useTypewriter.ts`, `src/components/chat/ChatMessageList.tsx`, `src/components/chat/UserBubble.tsx`, `src/components/chat/AssistantCard.tsx`, `src/components/chat/AnswerParts.tsx`, `src/components/chat/AnswerCardView.tsx` (LeaveBalanceCard, LastLeaveCard, OvertimeChart, Checklist), `src/components/chat/SourceCard.tsx`, `src/components/chat/FeedbackBar.tsx`, `src/components/chat/SuggestionChips.tsx`, `src/components/chat/TypingIndicator.tsx`, `src/components/chat/ChatInput.tsx`, `src/components/chat/ChatHistoryDrawer.tsx`, `src/components/chat/TicketModal.tsx`, `src/components/chat/DetailPanel.tsx`, `src/components/ui/ProgressBar.tsx`, `src/components/ui/BarChart.tsx`
- Modify: `src/pages/ChatPage.tsx`
- Test: `src/hooks/useTypewriter.test.ts` → yalnızca saf yardımcı `typewriterStep(elapsedMs: number, totalChars: number): number` test edilir

**Interfaces:**
- Consumes: `useAppState`, `MockAnswerProvider`, `answerToPlainText`, engine tipleri.
- Produces:
  - `interface ChatMessage { id: string; role: 'user' | 'assistant'; text: string; answer?: Answer; status: 'pending' | 'streaming' | 'done' | 'error'; createdAt: string }`
  - `interface Conversation { id: string; employeeId: string; title: string; createdAt: string; messages: ChatMessage[]; context: ConversationContext }`
  - `useChat(provider: AnswerProvider): { conversation: Conversation; conversations: Conversation[]; send(q: string): void; retry(messageId: string): void; newConversation(): void; selectConversation(id: string): void; markStreamed(messageId: string): void; isBusy: boolean }` — `sorik.chats` içinde, **yalnızca** `currentEmployee.id`'ye ait konuşmalar görünür; kullanıcı değişince o kullanıcının son konuşması açılır. Gönderilen her soru `logQuestion` ile kaydedilir. Provider hata verirse mesaj `status:'error'` + "Tekrar dene".
  - `typewriterStep`: 14 ms/karakter, toplam süre en fazla 2500 ms'ye sıkıştırılır; `prefers-reduced-motion` açıkken bileşen akışı atlar.
- Davranış:
  - Boş durum: `Merhaba {ad}, size nasıl yardımcı olabilirim?` + 6 çip (birebir): "Kalan iznim ne kadar?", "Maaşlar ne zaman yatıyor?", "Uzaktan çalışma kuralları neler?", "İlk haftamda ne yapacağım?", "Fazla mesai nasıl ödeniyor?", "İzin nasıl talep ederim?".
  - Kullanıcı mesajı solda avatar + balon; asistan cevabı "Sor İK" avatarlı kart. Bekleme sırasında `TypingIndicator` (`aria-live="polite"`).
  - `value` parçaları buton olarak çizilir → `DetailPanel` (Drawer) açar: izin kovaları, geçmiş, "İzinlerim'e git"; mesai detayında aylık tablo.
  - `leaveBalance` → kullanılan/kalan `ProgressBar` (bekleyen ayrı tonda); `overtime` → 3 aylık `BarChart` (SVG, `aria-label` ile metinsel özet).
  - `SourceCard`: doküman adı + bölüm + alıntı + "Dokümanı aç" → `/dokumanlar/{policyId}#{sectionId}`.
  - Aksiyonlar: `createTicket` → `TicketModal` (soru önceden dolu, detay + kategori; gönderince `Talebiniz alındı. Talep numaranız: IK-2026-1043`); `newLeaveRequest` → `/izinlerim?yeni=1`.
  - `FeedbackBar`: beğen / beğenme (toggle), kopyala (`navigator.clipboard`, "Kopyalandı" geri bildirimi), yorum (küçük textarea) → `setFeedback`.
  - Üst bar: "Akıllı Bağlam" rozeti (tooltip: "Son 3 mesajı hatırlar"), "Sohbeti temizle" (yeni konuşma), "Geçmiş" (`ChatHistoryDrawer`).
  - Giriş: Enter gönderir, Shift+Enter satır; boş/boşluk ise gönder devre dışı; cevap beklenirken devre dışı.
- [ ] **Step 1: Failing test** `typewriterStep(0, 100) === 0`, `typewriterStep(140, 100) === 10`, `typewriterStep(10_000, 100) === 100`, `typewriterStep(1250, 1000) === 500` (2500 ms'ye sıkıştırma).
- [ ] **Step 2:** → FAIL. **Step 3:** Uygula. **Step 4:** `npm test` PASS, `npm run build` başarılı.
- [ ] **Step 5:** Tarayıcıda kabul akışı 1–4'ü Elif ile, 2'yi Can ile dene; değer tıklama paneli, kaynak kartı, talep modalı, beğeni/yorumun yenilemeden sonra korunması, geçmiş listesi.
- [ ] **Step 6:** Commit: `feat(chat): add chat page with streaming answers, cards, sources and feedback`

---

### Task 9: Dokümanlar ekranı

**Files:**
- Create: `src/pages/DocumentsPage.tsx`, `src/pages/DocumentView.tsx`, `src/lib/filterPolicies.ts`
- Test: `src/lib/filterPolicies.test.ts`

**Interfaces:**
- Produces: `filterPolicies(policies: Policy[], opts: { category: PolicyCategory | 'Tümü'; query: string }): Policy[]` — sorgu `foldTurkish` ile başlık, özet ve bölüm metinlerinde aranır.
- Davranış: kategori çipleri + arama kutusu + kart listesi (başlık, kategori, son güncelleme, özet); sonuç yoksa boş durum. `DocumentView`: içindekiler listesi + bölümler (`id={section.id}`, `scroll-mt`), URL hash'i varsa o bölüme yumuşak kaydırma ve ~2.5 sn vurgu (`ring` + arka plan); bilinmeyen `policyId` → "Doküman bulunamadı" durumu + listeye dönüş.
- [ ] **Step 1: Failing test:** `filterPolicies(policies,{category:'Tümü',query:''}).length === 9`; `{category:'Finans'}` yalnızca Finans; `{query:'KIYAFET'}` → `kiyafet`; `{query:'çalışma'}` ve `{query:'calisma'}` aynı sonucu verir; `{query:'zzz'}` → `[]`.
- [ ] **Step 2:** FAIL → **Step 3:** uygula → **Step 4:** PASS + build.
- [ ] **Step 5:** Tarayıcıda sohbetteki "Dokümanı aç" bağlantısı ilgili bölüme kaydırıp vurguluyor.
- [ ] **Step 6:** Commit: `feat(docs): add searchable policy library and section deep links`

---

### Task 10: İzinlerim ekranı

**Files:**
- Create: `src/pages/MyLeavesPage.tsx`, `src/components/leaves/BalanceCards.tsx`, `src/components/leaves/LeaveHistoryTable.tsx`, `src/components/leaves/NewLeaveForm.tsx`, `src/components/ui/StatusBadge.tsx`

**Interfaces:**
- Consumes: `getLeaveBalance`, `validateLeaveRequest`, `useAppState().leaveRecords/addLeaveRequest`.
- Davranış: üç bakiye kartı (yıllık/mazeret/hastalık; ilerleme çubuğu; bekleyen gün notu; hak 0 ise kazanılacak tarih). Geçmiş tablosu tarihe göre yeni → eski, durum rozetleri; mobilde kart listesi; boşsa "Henüz izin kullanmadınız" + "Yeni izin talebi". Form (`?yeni=1` ise açık gelir): tür, başlangıç/bitiş (`<input type="date">`, min = bugün), açıklama; canlı iş günü sayısı; `validateLeaveRequest` hata (kırmızı) / uyarı (amber) metinleri; `canSubmit` değilse gönder devre dışı; gönderince kayıt `bekliyor` olarak tabloya eklenir ve başarı mesajı gösterilir. Sohbette sonradan "En son ne zaman izin aldım?" bekleyen sayısında bu talebi de sayar (engineData aynı kaynaktan).
- [ ] **Step 1:** Uygula (mantık Task 2'de test edildi).
- [ ] **Step 2:** `npm run build` başarılı; tarayıcıda: Elif ile 6 günlük talep → uyarı ve devre dışı; 2 günlük → eklenir, yenilemeden sonra durur; Can ile boş durum.
- [ ] **Step 3:** Commit: `feat(leaves): add leave balances, history and request form`

---

### Task 11: Yönetim (İK paneli)

**Files:**
- Create: `src/mocks/analyticsBase.ts`, `src/lib/analytics.ts`, `src/pages/AdminPage.tsx`, `src/components/admin/StatTile.tsx`, `src/components/admin/WeeklyChart.tsx`, `src/components/admin/TopQuestions.tsx`, `src/components/admin/UnansweredList.tsx`, `src/components/admin/TicketList.tsx`, `src/components/admin/FaqForm.tsx`
- Test: `src/lib/analytics.test.ts`

**Interfaces:**
- Produces (`analyticsBase.ts`): `baseQuestionCounts: { question: string; count: number }[]` (≥ 12), `baseUnanswered: { question: string; count: number }[]`, `baseWeekly: { weekStart: string; count: number }[]` (bugünden geriye 8 hafta, Pazartesi başlangıçlı), `baseFeedback: { up: number; down: number }`.
- Produces (`analytics.ts`):
  - `topQuestions(log: QuestionLogEntry[], base, limit = 10): { question: string; count: number }[]` — `foldTurkish` + baştaki/sondaki noktalama temizlenmiş soru ile birleştirir
  - `unansweredQuestions(log, base): { question: string; count: number }[]`
  - `likeRatio(feedback: Record<string, Feedback>, base): { up: number; down: number; ratio: number }` (ratio 0–1; toplam 0 ise 0)
  - `weeklyCounts(log, base, today: string): { weekStart: string; label: string; count: number }[]` — 8 hafta, log girdileri ilgili haftaya eklenir
- Davranış: stat kutuları (toplam soru, cevaplanma oranı, beğeni oranı, açık talep); haftalık bar grafik (son haftada "bu oturum" katkısı ayrı tonla); en çok sorulan 10; cevaplanamayanlar (her birinin yanında "FAQ olarak ekle" → formu doldurur); İK'ya yönlendirilen talepler tablosu (boşsa boş durum); FAQ formu (soru, cevap, virgülle anahtar kelimeler, opsiyonel ilgili doküman/bölüm seçimi) → `addFaq`, başarı mesajı "Soru eklendi; asistan artık bu soruyu yanıtlayabilir."
- [ ] **Step 1: Failing test:** boş log + base → `topQuestions` base'in ilk 10'u, sıralı; aynı soru farklı yazımla (`'Kalan iznim ne kadar?'`, `'kalan iznim ne kadar'`) log'da 2 kez → base'e +2 eklenir; `likeRatio({}, {up:0,down:0}).ratio === 0`; `likeRatio` base 30/10 + 1 up → `up 31, down 10`; `weeklyCounts([], base, TODAY).length === 8`, son öğenin `weekStart === '2026-11-23'`; bugün tarihli log girdisi son haftayı +1 artırır.
- [ ] **Step 2:** FAIL → **Step 3:** uygula → **Step 4:** PASS + build.
- [ ] **Step 5:** Tarayıcıda: sohbette sorulan soru ve beğeni panelde görünür; cevaplanamayan soru listede; FAQ eklenince sohbette o soru cevaplanır; oluşturulan talep listede.
- [ ] **Step 6:** Commit: `feat(admin): add HR analytics panel and FAQ management`

---

### Task 12: README, dokümantasyon ve son doğrulama

**Files:**
- Create: `README.md`
- Modify: gerekirse küçük düzeltmeler

**İçerik (README, Türkçe):** proje amacı; ekran listesi; kurulum (`npm install`, `npm run dev`, `npm test`, `npm run build`); klasör yapısı; demo senaryosu (kabul akışı 1–4 ve kullanıcı değiştirme); mock verilerin nasıl düzenleneceği (her `src/mocks/*` dosyası için ne yapılır, `TODAY` değiştirme, yeni doküman/bölüm ekleme kuralları); motor mimarisi (normalize → intent → context → search → responders; mermaid diyagramı); **gerçek LLM/RAG'e geçiş**: `AnswerProvider` arayüzü, örnek `LlmAnswerProvider` iskeleti (fetch ile kendi backend'ine, API anahtarı tarayıcıda tutulmaz), `search.ts`'in vektör aramayla değiştirilmesi, `Answer` şemasının (parts/sources/actions) korunması gerektiği; localStorage anahtarları ve sıfırlama; erişilebilirlik notları; bilinen sınırlamalar.

- [ ] **Step 1:** README'yi yaz.
- [ ] **Step 2:** `npm test` → tüm testler PASS (çıktıdaki test sayısını not et); `npm run build` → hatasız.
- [ ] **Step 3:** `npm run dev` ile kabul kriterlerini tarayıcıda tek tek dene (Elif ve Can), mobil genişlik ve koyu tema dahil; hata varsa düzelt ve testleri yeniden çalıştır.
- [ ] **Step 4:** Commit: `docs: add README with setup, mock data and provider guide`
