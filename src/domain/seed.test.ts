import { describe, it, expect } from 'vitest'
import { createProject, seedWords } from './seed'
import { suggestPhysicalName } from './naming'

describe('seed', () => {
  it('신규 프로젝트에 표준단어가 시드된다 (물리명 제안이 곧바로 동작하도록)', () => {
    const p = createProject('테스트')
    expect(p.dictionary.words.length).toBeGreaterThan(0)
    expect(p.dictionary.domains.length).toBeGreaterThan(0)
  })

  it('시드된 단어로 대표적인 물리명이 즉시 제안된다', () => {
    const words = seedWords()
    expect(suggestPhysicalName('고객번호', words)).toBe('CUST_NO')
    expect(suggestPhysicalName('주문일자', words)).toBe('ORD_DT')
    expect(suggestPhysicalName('결제금액', words)).toBe('PAY_AMT')
  })
})
