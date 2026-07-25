import { describe, it, expect } from 'vitest'
import { suggestPhysicalName } from './naming'
import type { StandardWord } from './types'

const words: StandardWord[] = [
  { id: '1', logicalName: '고객', physicalName: 'CUST', synonyms: [] },
  { id: '2', logicalName: '번호', physicalName: 'NO', synonyms: [] },
  { id: '3', logicalName: '주문', physicalName: 'ORD', synonyms: [] },
  { id: '4', logicalName: '주문번호', physicalName: 'ORD_NO', synonyms: [] }, // 최장일치 우선 대상
]

describe('suggestPhysicalName', () => {
  it('단어를 조합해 _ 로 연결한다', () => {
    expect(suggestPhysicalName('고객번호', words)).toBe('CUST_NO')
  })

  it('최장일치를 우선한다 (주문번호 → ORD_NO, 아닌 ORD_NO 조합)', () => {
    expect(suggestPhysicalName('주문번호', words)).toBe('ORD_NO')
  })

  it('사전에 없는 글자는 건너뛴다', () => {
    // "고객의번호" → 고객 + (의 skip) + 번호
    expect(suggestPhysicalName('고객의번호', words)).toBe('CUST_NO')
  })

  it('매칭 단어가 없으면 빈 문자열', () => {
    expect(suggestPhysicalName('알수없음', words)).toBe('')
  })

  it('빈 입력은 빈 문자열', () => {
    expect(suggestPhysicalName('', words)).toBe('')
  })
})
