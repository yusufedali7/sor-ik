import { describe, expect, it } from 'vitest'
import { analyze, foldTurkish, stem, tokenize } from './normalize'

describe('foldTurkish', () => {
  it('Türkçe karakterleri ASCII karşılıklarına indirger', () => {
    expect(foldTurkish('Şirketin ĞIİ çöü')).toBe('sirketin gii cou')
  })
  it('büyük İ harfini doğru küçültür', () => {
    expect(foldTurkish('İZİN')).toBe('izin')
  })
})

describe('tokenize', () => {
  it('noktalamayı atar ve kelimelere böler', () => {
    expect(tokenize('Kalan yıllık iznim ne kadar?')).toEqual(['kalan', 'yillik', 'iznim', 'ne', 'kadar'])
  })
  it('yalnızca noktalama içeren girdide boş liste döner', () => {
    expect(tokenize('   ?!')).toEqual([])
  })
})

describe('stem', () => {
  it('çoğul ve iyelik eklerini soyar', () => {
    expect(stem('izinlerim')).toBe('izin')
    expect(stem('maaslar')).toBe('maas')
    expect(stem('kurallari')).toBe('kural')
    expect(stem('politikasi')).toBe('politika')
  })
  it('yeterlilik ekini soyar', () => {
    expect(stem('calisabilir')).toBe('calis')
  })
  it('kökü aşırı soymaz', () => {
    expect(stem('izin')).toBe('izin')
  })
})

describe('analyze', () => {
  it('durak kelimeleri çıkarır ve kökleri döner', () => {
    expect(analyze('Uzaktan çalışabilir miyim?')).toEqual(['uzaktan', 'calis'])
  })
})
