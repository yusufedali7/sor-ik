// Türkçe metin normalizasyonu: küçük harf + karakter katlama, kelimelere bölme,
// durak kelime temizliği ve kaba ek soyma. Gerçek bir morfolojik analiz değildir;
// amaç "izinlerim" ile "izin"i, "maaşlar" ile "maaş"ı aynı köke indirmek.

const FOLD_MAP: Record<string, string> = {
  ı: 'i', ş: 's', ğ: 'g', ç: 'c', ö: 'o', ü: 'u', â: 'a', î: 'i', û: 'u',
}

export function foldTurkish(s: string): string {
  return s
    .toLocaleLowerCase('tr-TR')
    .replace(/[ışğçöüâîû]/g, (ch) => FOLD_MAP[ch])
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

export function tokenize(s: string): string[] {
  return foldTurkish(s)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

export const STOPWORDS = new Set(
  [
    've', 'ile', 'bir', 'bu', 'su', 'o', 'mi', 'mu', 'ne', 'de', 'da', 'ki', 'icin', 'gibi',
    'ben', 'benim', 'bana', 'beni', 'siz', 'sizin', 'size', 'nasil', 'nedir', 'neler', 'var', 'yok',
    'miyim', 'misin', 'midir', 'musun', 'muyum', 'kadar', 'zaman', 'hangi', 'ama', 'veya', 'en',
    'cok', 'daha', 'ise', 'acaba', 'peki', 'ya', 'sey', 'olan', 'olarak', 'gore', 'hakkinda',
    'mudur', 'nerede', 'nereden', 'kac', 'her', 'icinde',
  ],
)

// En uzundan kısaya: ilk eşleşen ek soyulur, kök en az 3 harf kalana kadar tekrarlanır.
const SUFFIXES = [
  'abilir', 'ebilir', 'lerimiz', 'larimiz', 'leri', 'lari', 'imiz', 'iniz', 'umuz', 'unuz',
  'sini', 'miyim', 'ler', 'lar', 'dan', 'den', 'nin', 'nun', 'yim', 'si', 'su', 'im', 'um',
  'in', 'un', 'da', 'de', 'i', 'u',
].sort((a, b) => b.length - a.length)

const MIN_ROOT = 3

export function stem(token: string): string {
  let word = token
  let changed = true
  while (changed) {
    changed = false
    for (const suffix of SUFFIXES) {
      if (word.endsWith(suffix) && word.length - suffix.length >= MIN_ROOT) {
        word = word.slice(0, -suffix.length)
        changed = true
        break
      }
    }
  }
  return word
}

/** Arama için: tokenize → durak kelimeleri at → kök. */
export function analyze(s: string): string[] {
  return tokenize(s)
    .filter((t) => !STOPWORDS.has(t))
    .map(stem)
}
