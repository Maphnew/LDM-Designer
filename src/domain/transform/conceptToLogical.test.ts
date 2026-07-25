import { describe, it, expect } from 'vitest'
import { generateLogicalFromConcept } from './conceptToLogical'
import type { Project } from '@/domain/types'

function project(over: (p: Project) => void = () => {}): Project {
  const now = '2026-01-01T00:00:00.000Z'
  const p: Project = {
    id: 'p', name: 't',
    conceptual: {
      entities: [
        { id: 'c-cust', name: '고객' },
        { id: 'c-ord', name: '주문' },
      ],
      relations: [
        { id: 'cr1', fromId: 'c-cust', toId: 'c-ord', verbPhrase: '주문한다', cardinality: '1:N' },
      ],
    },
    logical: { entities: [], relations: [] },
    dictionary: { words: [], terms: [], domains: [] },
    createdAt: now, updatedAt: now,
  }
  over(p)
  return p
}

describe('generateLogicalFromConcept', () => {
  it('개념 엔터티를 논리 엔터티로, 관계를 논리 관계로 생성한다', () => {
    const { entities, relations } = generateLogicalFromConcept(project())
    expect(entities).toHaveLength(2)
    expect(entities.map((e) => e.logicalName).sort()).toEqual(['고객', '주문'])
    expect(entities.every((e) => e.conceptEntityId)).toBe(true)
    expect(relations).toHaveLength(1)
    expect(relations[0].cardinality).toBe('1:N')
    expect(relations[0].fkPropagation).toBe(true)
  })

  it('생성된 논리 관계가 올바른 논리 엔터티 id로 연결된다', () => {
    const { entities, relations } = generateLogicalFromConcept(project())
    const cust = entities.find((e) => e.conceptEntityId === 'c-cust')!
    const ord = entities.find((e) => e.conceptEntityId === 'c-ord')!
    expect(relations[0].fromEntityId).toBe(cust.id)
    expect(relations[0].toEntityId).toBe(ord.id)
  })

  it('멱등적: 이미 내려보낸 개념 엔터티는 다시 만들지 않는다', () => {
    const p = project((p) => {
      p.logical.entities.push({
        id: 'le-cust', conceptEntityId: 'c-cust', logicalName: '고객', physicalName: 'CUST', attributes: [],
      })
    })
    const { entities } = generateLogicalFromConcept(p)
    expect(entities.map((e) => e.conceptEntityId)).toEqual(['c-ord']) // 주문만 신규
  })

  it('한 끝이 아직 논리에 없으면 관계를 생성하지 않는다 (다음 실행에서 채워짐)', () => {
    // 고객만 이미 존재, 주문은 이번에 생성되므로 관계는 정상 생성됨 → 반대 케이스 확인:
    const p = project((p) => {
      // 개념 관계가 존재하지 않는 개념을 가리키는 상황
      p.conceptual.relations = [
        { id: 'bad', fromId: 'c-cust', toId: 'ghost', cardinality: '1:N' },
      ]
    })
    const { relations } = generateLogicalFromConcept(p)
    expect(relations).toHaveLength(0)
  })

  it('동일 쌍의 논리 관계가 이미 있으면 중복 생성하지 않는다', () => {
    const p = project((p) => {
      p.logical.entities.push(
        { id: 'le-cust', conceptEntityId: 'c-cust', logicalName: '고객', physicalName: '', attributes: [] },
        { id: 'le-ord', conceptEntityId: 'c-ord', logicalName: '주문', physicalName: '', attributes: [] },
      )
      p.logical.relations.push({
        id: 'lr', fromEntityId: 'le-cust', toEntityId: 'le-ord', type: 'non-identifying', cardinality: '1:N', fkPropagation: true,
      })
    })
    const { entities, relations } = generateLogicalFromConcept(p)
    expect(entities).toHaveLength(0)
    expect(relations).toHaveLength(0)
  })
})
