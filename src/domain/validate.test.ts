import { describe, it, expect } from 'vitest'
import { validateProject, summarize } from './validate'
import type { Project } from './types'

function project(over: (p: Project) => void): Project {
  const now = '2026-01-01T00:00:00.000Z'
  const p: Project = {
    id: 'p', name: 't',
    conceptual: { entities: [], relations: [] },
    logical: {
      entities: [
        {
          id: 'e1', logicalName: '고객', physicalName: 'CUST',
          attributes: [
            { id: 'a1', logicalName: '고객번호', physicalName: 'CUST_NO', domainId: 'd1', isPK: true, isRequired: true, isFK: false },
          ],
        },
      ],
      relations: [],
    },
    dictionary: { words: [], terms: [], domains: [{ id: 'd1', name: '번호', dataTypeGroup: 'integer', oracleType: 'NUMBER(18)', postgresType: 'BIGINT' }] },
    createdAt: now, updatedAt: now,
  }
  over(p)
  return p
}

const codes = (p: Project) => validateProject(p).map((i) => i.code)

describe('validateProject', () => {
  it('완전한 모델은 이슈가 없다', () => {
    expect(validateProject(project(() => {}))).toHaveLength(0)
  })

  it('PK 없는 엔터티를 오류로 보고한다', () => {
    const p = project((p) => {
      p.logical.entities[0].attributes[0].isPK = false
    })
    expect(codes(p)).toContain('ENTITY_NO_PK')
  })

  it('엔터티 물리명 미지정을 경고한다', () => {
    const p = project((p) => {
      p.logical.entities[0].physicalName = ''
    })
    expect(codes(p)).toContain('ENTITY_NO_PHYSICAL')
  })

  it('엔터티 물리명 중복을 오류로 보고한다', () => {
    const p = project((p) => {
      p.logical.entities.push({ id: 'e2', logicalName: '고객2', physicalName: 'CUST', attributes: [{ id: 'x', logicalName: 'n', physicalName: 'N', domainId: 'd1', isPK: true, isRequired: true, isFK: false }] })
    })
    expect(codes(p)).toContain('ENTITY_DUP_PHYSICAL')
  })

  it('속성 도메인/물리명 미지정을 경고한다', () => {
    const p = project((p) => {
      p.logical.entities[0].attributes.push({ id: 'a2', logicalName: '이름', physicalName: '', isPK: false, isRequired: false, isFK: false })
    })
    const c = codes(p)
    expect(c).toContain('ATTR_NO_DOMAIN')
    expect(c).toContain('ATTR_NO_PHYSICAL')
  })

  it('같은 엔터티 내 속성 물리명 중복을 오류로 보고한다', () => {
    const p = project((p) => {
      p.logical.entities[0].attributes.push({ id: 'a2', logicalName: '중복', physicalName: 'CUST_NO', domainId: 'd1', isPK: false, isRequired: false, isFK: false })
    })
    expect(codes(p)).toContain('ATTR_DUP_PHYSICAL')
  })

  it('고아 관계를 오류로 보고한다', () => {
    const p = project((p) => {
      p.logical.relations.push({ id: 'r', fromEntityId: 'e1', toEntityId: 'ghost', type: 'non-identifying', cardinality: '1:N', fkPropagation: true })
    })
    expect(codes(p)).toContain('REL_ORPHAN')
  })

  it('FK 전파인데 부모에 PK가 없으면 경고한다', () => {
    const p = project((p) => {
      p.logical.entities[0].attributes[0].isPK = false
      p.logical.entities.push({ id: 'e2', logicalName: '주문', physicalName: 'ORD', attributes: [] })
      p.logical.relations.push({ id: 'r', fromEntityId: 'e1', toEntityId: 'e2', type: 'identifying', cardinality: '1:N', fkPropagation: true })
    })
    expect(codes(p)).toContain('REL_PARENT_NO_PK')
  })

  it('summarize가 오류/경고 수를 센다', () => {
    const p = project((p) => {
      p.logical.entities[0].physicalName = '' // warning
      p.logical.entities[0].attributes[0].isPK = false // error
    })
    const s = summarize(validateProject(p))
    expect(s.errors).toBeGreaterThanOrEqual(1)
    expect(s.warnings).toBeGreaterThanOrEqual(1)
  })
})
