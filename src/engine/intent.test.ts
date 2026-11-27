import { describe, expect, it } from 'vitest'
import { EMPTY_CONTEXT, pushTurn } from './context'
import { detectIntent } from './intent'
import type { ContextTurn, Intent } from './types'

const d = (q: string, ctx = EMPTY_CONTEXT) => detectIntent(q, ctx)
const ctx = (intent: Intent, extra: Partial<ContextTurn> = {}) =>
  pushTurn(EMPTY_CONTEXT, { question: 'önceki', intent, ...extra })

describe('detectIntent', () => {
  it.each<[string, Intent]>([
    ['Kalan yıllık iznim ne kadar?', 'izin_bakiyesi'],
    ['KALAN IZNIM NE KADAR', 'izin_bakiyesi'],
    ['Kaç gün izin hakkım var?', 'izin_bakiyesi'],
    ['Kalan iznim ne kadar?', 'izin_bakiyesi'],
    ['En son ne zaman izin aldım?', 'son_izin'],
    ['Son iznimi ne zaman kullandım?', 'son_izin'],
    ['İzin nasıl talep ederim?', 'izin_basvurusu'],
    ['Yıllık izin başvurusu yapmak istiyorum', 'izin_basvurusu'],
    ['Fazla mesai nasıl ödeniyor?', 'mesai'],
    ['Bu ay kaç saat mesai yaptım?', 'mesai'],
    ['Maaşlar ne zaman yatıyor?', 'maas_gunu'],
    ['Bordro günü hangisi?', 'maas_gunu'],
    ['İlk haftamda ne yapacağım?', 'oryantasyon'],
    ['Oryantasyon programı nedir?', 'oryantasyon'],
    ['Merhaba', 'selamlama'],
    ['Günaydın!', 'selamlama'],
    ['Uzaktan çalışabilir miyim?', 'politika_sorusu'],
    ['Kıyafet kuralları neler?', 'politika_sorusu'],
    ['Evlilik izni kaç gün?', 'politika_sorusu'],
  ])('"%s" → %s', (q, intent) => {
    expect(d(q).intent).toBe(intent)
  })

  it('izin türünü yakalar', () => {
    expect(d('Kalan mazeret iznim ne kadar?')).toMatchObject({ intent: 'izin_bakiyesi', leaveType: 'mazeret' })
    expect(d('Kaç gün hastalık iznim kaldı?')).toMatchObject({ intent: 'izin_bakiyesi', leaveType: 'hastalik' })
  })

  it('yalnızca izin türü soran takip sorusunu önceki niyete bağlar', () => {
    expect(d('Ya mazeret iznim?', ctx('izin_bakiyesi'))).toEqual({
      intent: 'izin_bakiyesi',
      leaveType: 'mazeret',
      followUp: true,
    })
  })

  it('"peki ... ne zaman kullandım" takip sorusunu son_izin olarak çözer', () => {
    expect(d('Peki en son ne zaman kullandım?', ctx('izin_bakiyesi'))).toMatchObject({
      intent: 'son_izin',
      followUp: true,
    })
  })

  it('"Onaylandı mı?" sorusunu bağlamdaki izin için durum sorusu yapar', () => {
    expect(d('Onaylandı mı?', ctx('son_izin', { recordId: 'lv-elif-4' }))).toEqual({
      intent: 'son_izin',
      focus: 'status',
      followUp: true,
    })
  })

  it('bağlam yokken "Onaylandı mı?" yine durum sorusudur ama takip değildir', () => {
    expect(d('Onaylandı mı?')).toEqual({ intent: 'son_izin', focus: 'status', followUp: false })
  })

  it('"Son iznim onaylandı mı?" zaman kelimesi içerse de durum sorusudur', () => {
    expect(d('Son iznim onaylandı mı?')).toMatchObject({ intent: 'son_izin', focus: 'status' })
    expect(d('En son izin talebim reddedildi mi?')).toMatchObject({ intent: 'son_izin', focus: 'status' })
  })

  it('anlamsız girdiyi politika aramasına bırakır', () => {
    expect(d('   ?!').intent).toBe('politika_sorusu')
  })
})
