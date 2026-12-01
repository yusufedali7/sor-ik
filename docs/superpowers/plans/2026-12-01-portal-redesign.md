# Portal Yeniden Tasarımı + Mobil Düzeltmeler — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sor İK'yı mobilde kaymayan, sayfalar arası kaydırmalı, Ana Sayfalı ve lacivert + şampanya görsel dilli bir İK portalına dönüştürüp yeniden yayınlamak.

**Architecture:** Mevcut React uygulamasının kabuğu (layout, nav, router) değişir; motor ve mock iş verisi aynen kalır. Kaydırma kararı saf `swipeTarget` fonksiyonunda, Ana Sayfa hesapları saf `src/lib/home.ts` içinde test edilir; görsel dil `index.css` token'ları + iki yazı tipi paketiyle değiştirilir.

**Tech Stack:** Vite, React 19, TS, Tailwind v4, react-router-dom v7, Vitest, @fontsource-variable/fraunces, @fontsource-variable/inter.

**Spec:** `docs/superpowers/specs/2026-12-01-portal-redesign-design.md`

## Global Constraints

- Sekme sırası: Ana Sayfa `/` → Sor İK `/asistan` → İzinlerim `/izinlerim` → Dokümanlar `/dokumanlar` → Yönetim `/yonetim`; uçlarda durur.
- Kaydırma eşiği: |dx| ≥ 70 px, |dx| ≥ 2·|dy|, süre ≤ 700 ms.
- Mobilde tüm form alanları ≥ 16 px; hiçbir sayfada yatay taşma yok (375 px).
- Renk açık: zemin `#F7F5F0`, kart `#FFFFFF`, çizgi `#E6E0D4`, metin `#1B2430`, ikincil `#5B6472`, menü `#0E1A2B`, şampanya `#B08D57` (metin `#7F6235`); koyu: zemin `#0B1220`, kart `#121B2B`, çizgi `#223047`, metin `#E9E6DF`, şampanya `#C9A46A`.
- Başlık Fraunces, gövde Inter; birincil buton lacivert dolgu; gradyan/parıltı yok; marka "Atlas İK", asistan "Sor İK".
- Motor ve mevcut mock iş verisi değişmez; mevcut testler yeşil kalır.

## Review Focus

1. **Form alanında yatay sürükleme** (tarih seçici, metin seçme): sayfa değişmemeli. → Task 1 `shouldIgnoreSwipeStart` testi.
2. **Tablo/geniş içerik yatay kaydırma** (Yönetim talepler tablosu): tablo kaymalı, sayfa değişmemeli. → Task 1, `overflow-x-auto` ataları yok sayılır.
3. **`/asistan?q=` ile gelen soru iki kez gönderilmesin** (StrictMode çift efekt, geri tuşu). → Task 1, parametre gönderildikten sonra `replace` ile silinir ve ref ile korunur.
4. **Yeni çalışan (Can) Ana Sayfa'sı**: hakkı 0 iken kart çökmeden "Hak 01.09.2027'de" demeli. → Task 3 `homeSummary` testi.
5. **Uzun soru/kelime mobilde taşmasın**. → Task 2 `break-words` + Task 4 375 px taşma kontrolü.

---

### Task 1: Mobil sertleştirme, kaydırmalı gezinme, yeni bilgi mimarisi

**Files:**
- Create: `src/lib/swipe.ts`, `src/lib/swipe.test.ts`, `src/hooks/useSwipeNavigation.ts`
- Modify: `src/components/layout/nav.ts`, `AppLayout.tsx`, `TopBar.tsx`, `src/App.tsx`, `src/pages/ChatPage.tsx`, `src/components/chat/ChatInput.tsx`, `src/index.css`, `index.html`, tüm `.input` kullanımı (CSS ile)

**Interfaces:**
- Produces: `swipeTarget(g: { dx: number; dy: number; dt: number }, index: number, count: number): number | null`; `shouldIgnoreSwipeStart(el: Element | null): boolean`; `navIndexFor(pathname: string): number` (`/dokumanlar/x` → Dokümanlar); `NAV_ITEMS` 5 öğe.

- [ ] Test: `swipeTarget({dx:-80,dy:10,dt:300},0,5) === 1`; `({dx:80,...},1,5) === 0`; `({dx:80},0,5) === null` (uç); `({dx:-60},…) === null` (eşik); `({dx:-80,dy:50}) === null` (dikey ağırlıklı); `({dx:-80,dt:900}) === null` (yavaş); `navIndexFor('/dokumanlar/bordro') === 3`, `navIndexFor('/asistan') === 1`, `navIndexFor('/yok') === -1`. `shouldIgnoreSwipeStart` (jsdom): input, textarea, select, `[data-no-swipe]` içi, açık `dialog` içi, `overflow-x-auto` sınıflı ata → true; düz div → false.
- [ ] FAIL'i gör → uygula → PASS.
- [ ] `useSwipeNavigation(ref)`: touchstart/move/end; içerik `translateX` ile en fazla 40 px izler; hedef varsa `navigate(NAV_ITEMS[i].to)` ve `data-swipe="left|right"` ile 180 ms giriş animasyonu.
- [ ] Router: `/asistan` → ChatPage, `/` → HomePage (Task 3'e kadar yer tutucu). Chat aksiyon bağlantıları değişmez (izinlerim/dokumanlar). `?q=` otomatik gönderim (Review Focus 3).
- [ ] Mobil: `.input` ve chat textarea `text-base sm:text-sm`; chat otomatik kaydırma yalnızca liste kabında ve en alttayken (≤ 80 px); `html,body{overflow:hidden;overscroll-behavior:none}`; kaplar `overscroll-y-contain`; `viewport-fit=cover`; kabuk `overflow-x-clip`.
- [ ] `npm test` PASS, `npm run build` OK. Commit: `feat(mobile): fix scroll jumps, add swipe navigation and portal IA`

### Task 2: Görsel dil (lacivert + şampanya)

**Files:** Modify `src/index.css`, `Avatar.tsx` (→ `Monogram`/`AssistantAvatar` düz), `Sidebar.tsx`, `MobileTabBar.tsx`, `TopBar.tsx`, `Button.tsx`, chat bileşenleri (gradyan/sparkles kaldır), `public/favicon.svg`, `index.html` başlık "Atlas İK · Sor İK".

- [ ] Fontları kur; token'ları Global Constraints değerlerine çevir; `--font-serif` ekle, `h1,h2` serif.
- [ ] Grafik renklerini dataviz doğrulayıcısıyla yeni yüzeylerde doğrula (açık `#FFFFFF`, koyu `#121B2B`); kontrastları (metin ≥ 4.5) hesapla.
- [ ] Sparkles ve `bg-gradient` kullanımını kaldır (`grep` boş dönmeli).
- [ ] `npm test` + build. Commit: `feat(design): navy + champagne visual language`

### Task 3: Ana Sayfa

**Files:** Create `src/mocks/announcements.ts`, `src/lib/home.ts`, `src/lib/home.test.ts`, `src/pages/HomePage.tsx`, `src/components/home/*`.

**Interfaces:**
- Produces: `daysUntil(fromIso, toIso): number`; `greeting(hour: number): 'Günaydın' | 'İyi günler' | 'İyi akşamlar'` (5–11, 12–17, diğer); `homeSummary(employee, records, overtime, today)` → `{ balance, nextPayday, daysToPayday, pendingCount, overtimeThisMonth }`; `upcomingItems(employee, records, today)` → `Array<{ date: string; kind: 'izin' | 'maas'; title: string; status?: LeaveStatus }>` (bugün ve sonrası, tarihe göre, en fazla 5).
- [ ] Test: `daysUntil('2026-11-26','2026-12-15') === 19`; `greeting(9)==='Günaydın'`, `greeting(14)==='İyi günler'`, `greeting(21)==='İyi akşamlar'`; Elif `homeSummary` → kalan 9, `nextPayday '2026-12-15'`, `daysToPayday 19`, `pendingCount 1`, `overtimeThisMonth 4`; Can → `balance.annual.entitled 0`, `pendingCount 0`; Elif `upcomingItems` → ilk öğe maaş 2026-12-15, sonra izin 2026-12-28 (bekliyor); Can → yalnızca maaş.
- [ ] FAIL → uygula → PASS. Sayfa: selam + tarih, 4 özet kartı (link), hızlı işlemler, yaklaşanlar, duyurular, Sor İK kutusu (`/asistan?q=`), Can için oryantasyon vurgusu.
- [ ] Tarayıcı: Elif/Can Ana Sayfa; soru kutusu → asistanda cevap bir kez.
- [ ] Commit: `feat(home): add HR portal dashboard`

### Task 4: Doğrulama, README, yayın

- [ ] 375 px: 5 sayfada yatay taşma yok, form alanları ≥ 16 px; kaydırma ile sekme geçişi (dokunma olayları simülasyonu); kabul akışı 1–4; ekran görüntüleri.
- [ ] README: ekranlar tablosu, Ana Sayfa, kaydırma, yeni rota `/asistan`.
- [ ] `npm test`, build; `main`'e birleştir, push; Pages iş akışını izle; canlıda kontrol.
