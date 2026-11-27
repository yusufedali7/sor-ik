import { describe, expect, it } from 'vitest'
import { faqs, getEmployee, leaveHistory, overtime, policies, TODAY } from '../mocks'
import type { Employee, FaqItem } from '../types'
import { EMPTY_CONTEXT } from './context'
import { answerToPlainText, generateAnswer } from './generateAnswer'
import type { ConversationContext, EngineData } from './types'

const elif = getEmployee('emp-elif')!
const can = getEmployee('emp-can')!
const murat = getEmployee('emp-murat')!
const data: EngineData = { leaveHistory, overtime, policies, faqs, today: TODAY }

function ask(question: string, employee: Employee = elif, context: ConversationContext = EMPTY_CONTEXT, extra: Partial<EngineData> = {}) {
  const result = generateAnswer({ question, employee, context, data: { ...data, ...extra } })
  return { ...result, text: answerToPlainText(result.answer) }
}

describe('kabul akışı', () => {
  const r1 = ask('Kalan yıllık iznim ne kadar?')
  const r2 = ask('En son ne zaman izin aldım?', elif, r1.context)
  const r3 = ask('Onaylandı mı?', elif, r2.context)

  it('1) kişiye özel bakiye + ilerleme kartı', () => {
    expect(r1.text).toContain('Kalan yıllık izniniz: 9 gün')
    expect(r1.answer.card?.type).toBe('leaveBalance')
    expect(r1.answer.parts.some((p) => p.kind === 'value' && p.action.type === 'openLeaveDetail')).toBe(true)
  })

  it('2) son kullanılan izin', () => {
    expect(r2.text).toContain('03.11.2026 – 05.11.2026')
    expect(r2.answer.card?.type).toBe('lastLeave')
  })

  it('takip: "Onaylandı mı?" bağlamdaki izni yanıtlar', () => {
    expect(r3.text.startsWith('Evet')).toBe(true)
    expect(r3.text).toContain('Murat Kaya')
  })

  it('3) politikadan özet + kaynak kartı', () => {
    const r = ask('Uzaktan çalışabilir miyim?')
    expect(r.answer.sources[0]?.policyId).toBe('uzaktan-calisma')
    expect(r.answer.actions).toContainEqual(expect.objectContaining({ type: 'openDocument' }))
    expect(r.answer.answered).toBe(true)
  })

  it('4) bilinmeyen soru: uydurmaz, İK talebi önerir', () => {
    const r = ask('Şirketin hisse senedi fiyatı ne?')
    expect(r.answer.answered).toBe(false)
    expect(r.answer.intent).toBe('bilinmeyen')
    expect(r.text.startsWith('Bu konuda dokümanlarda bilgi bulamadım.')).toBe(true)
    expect(r.answer.actions).toContainEqual({ type: 'createTicket' })
    expect(r.answer.sources).toEqual([])
  })
})

describe('takip soruları', () => {
  it('spec zinciri: bakiye → son izin → durum', () => {
    const a = ask('Yıllık iznim ne kadar?')
    const b = ask('Peki en son ne zaman kullandım?', elif, a.context)
    const c = ask('Onaylandı mı?', elif, b.context)
    expect([a.answer.intent, b.answer.intent, c.answer.intent]).toEqual(['izin_bakiyesi', 'son_izin', 'son_izin'])
    expect(b.text).toContain('03.11.2026')
    expect(c.text).toContain('onaylandı')
  })

  it('"Ya mazeret iznim?" önceki bakiye sorusunu mazeret için yanıtlar', () => {
    const a = ask('Kalan yıllık iznim ne kadar?')
    const r = ask('Ya mazeret iznim?', elif, a.context)
    expect(r.text).toContain('mazeret')
    expect(r.text).toContain('4 gün')
  })

  it('bağlam en fazla 3 tur tutar', () => {
    let ctx = EMPTY_CONTEXT
    for (const q of ['Merhaba', 'Kalan iznim ne kadar?', 'Maaşlar ne zaman yatıyor?', 'Fazla mesai nasıl ödeniyor?']) {
      ctx = ask(q, elif, ctx).context
    }
    expect(ctx.turns).toHaveLength(3)
  })
})

describe('kullanıcıya göre cevap', () => {
  it('hakkı oluşmamış çalışan', () => {
    expect(ask('Kalan yıllık iznim ne kadar?', can).text).toContain('Henüz yıllık izin hakkınız oluşmadı')
  })
  it('kıdemli çalışan 26 gün hak görür', () => {
    expect(ask('Kalan yıllık iznim ne kadar?', murat).text).toContain('26 günlük')
  })
  it('hiç izni olmayan çalışan', () => {
    const r = ask('En son ne zaman izin aldım?', can)
    expect(r.text).toContain('Henüz izin kullanmadınız.')
    expect(r.answer.actions).toContainEqual({ type: 'newLeaveRequest' })
  })
  it('bağlamsız durum sorusu en son oluşturulan talebi yanıtlar (reddedilen dahil)', () => {
    const r = ask('Son iznim onaylandı mı?', getEmployee('emp-zeynep')!)
    expect(r.text).toContain('reddedildi')
    expect(r.text).toContain('17.08.2026')
  })
  it('bağlamdaki başka çalışana ait kayıt gösterilmez', () => {
    const elifCtx = ask('En son ne zaman izin aldım?', elif).context
    const r = ask('Onaylandı mı?', can, elifCtx)
    expect(r.text).not.toContain('03.11.2026')
    expect(r.text).toContain('Henüz izin kaydınız bulunmuyor.')
  })
})

describe('diğer niyetler', () => {
  it('izin başvurusu: adımlar + kaynak + talep aksiyonu', () => {
    const r = ask('İzin nasıl talep ederim?')
    expect(r.answer.intent).toBe('izin_basvurusu')
    expect(r.answer.actions).toContainEqual({ type: 'newLeaveRequest' })
    expect(r.answer.sources[0]).toMatchObject({ policyId: 'izin-politikasi', sectionId: 'basvuru-sureci' })
  })
  it('izin başvurusu: farklı ifade', () => {
    expect(ask('İzin başvurusu nereden yapılır?').answer.intent).toBe('izin_basvurusu')
  })
  it('mesai: kişisel özet + ücretlendirme kaynağı', () => {
    const r = ask('Fazla mesai nasıl ödeniyor?')
    expect(r.answer.card).toMatchObject({ type: 'overtime', totalHours: 18 })
    expect(r.answer.sources[0]?.sectionId).toBe('ucretlendirme')
    expect(r.text).toContain('18 saat')
  })
  it('mesai: başka kullanıcı kendi saatlerini görür', () => {
    const r = ask('Mesai saatlerim ne kadar?', can)
    expect(r.answer.card).toMatchObject({ type: 'overtime', totalHours: 5 })
  })
  it('maaş günü: bir sonraki ödeme tarihi', () => {
    const r = ask('Maaşlar ne zaman yatıyor?')
    expect(r.text).toContain('15 Aralık 2026 Salı')
    expect(r.answer.sources[0]).toMatchObject({ policyId: 'bordro', sectionId: 'odeme-gunu' })
  })
  it('maaş günü: farklı ifade', () => {
    expect(ask('Maaş günü ne zaman?').answer.intent).toBe('maas_gunu')
  })
  it('oryantasyon: kişiye hitapla ilk hafta listesi', () => {
    const r = ask('İlk haftamda ne yapacağım?', can)
    expect(r.answer.card?.type).toBe('checklist')
    if (r.answer.card?.type === 'checklist') expect(r.answer.card.items.length).toBeGreaterThanOrEqual(5)
    expect(r.text).toContain('Can')
  })
  it('oryantasyon: farklı ifade', () => {
    expect(ask('Oryantasyon nasıl geçiyor?').answer.intent).toBe('oryantasyon')
  })
  it('selamlama kişiye hitap eder', () => {
    expect(ask('Merhaba').text).toContain('Elif')
    expect(ask('Selam').answer.intent).toBe('selamlama')
  })
  it('politika sorusu: kıyafet', () => {
    expect(ask('Kıyafet kuralları neler?').answer.sources[0]?.policyId).toBe('kiyafet')
  })
  it('politika sorusu: SSS cevabı kullanılır', () => {
    const r = ask('Evlilik izni kaç gün?')
    expect(r.text).toContain('3 gün')
    expect(r.answer.sources[0]?.policyId).toBe('izin-politikasi')
  })
})

describe('kenar durumlar', () => {
  it('anlamsız girdi bilinmeyen döner', () => {
    const r = ask('   ?!')
    expect(r.answer.intent).toBe('bilinmeyen')
    expect(r.answer.answered).toBe(false)
  })
  it('ilgisiz soru bilinmeyen döner', () => {
    expect(ask('En iyi pizza nerede yenir?').answer.intent).toBe('bilinmeyen')
  })
  it('sonradan eklenen SSS anında yanıtlanır', () => {
    const custom: FaqItem = {
      id: 'custom-1',
      question: 'Otopark kartı nasıl alınır?',
      answer: 'Otopark kartı için resepsiyona başvuru formu doldurmanız yeterli.',
      keywords: ['otopark', 'park yeri', 'araç'],
      custom: true,
    }
    const r = ask('Otopark kartı nasıl alınır?', elif, EMPTY_CONTEXT, { faqs: [...faqs, custom] })
    expect(r.text).toContain(custom.answer)
    expect(r.answer.answered).toBe(true)
  })
})
