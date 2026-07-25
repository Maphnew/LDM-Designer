import { describe, it, expect } from 'vitest'
import { logicalToPhysical } from './logicalToPhysical'
import { oracle } from '@/domain/ddl/oracle'
import { postgres } from '@/domain/ddl/postgres'
import type { Project, StandardDomain } from '@/domain/types'

const amount: StandardDomain = {
  id: 'dom-amt',
  name: '금액',
  dataTypeGroup: 'number',
  oracleType: 'NUMBER(15,2)',
  postgresType: 'NUMERIC(15,2)',
}
const seq: StandardDomain = {
  id: 'dom-seq',
  name: '일련번호',
  dataTypeGroup: 'integer',
  oracleType: 'NUMBER(18)',
  postgresType: 'BIGINT',
}

function baseProject(): Project {
  const now = '2026-01-01T00:00:00.000Z'
  return {
    id: 'p1',
    name: 'test',
    conceptual: { entities: [], relations: [] },
    logical: {
      entities: [
        {
          id: 'e-cust',
          logicalName: '고객',
          physicalName: 'CUST',
          attributes: [
            { id: 'a1', logicalName: '고객번호', physicalName: 'CUST_NO', domainId: 'dom-seq', isPK: true, isRequired: true, isFK: false },
            { id: 'a2', logicalName: '한도금액', physicalName: 'LIMIT_AMT', domainId: 'dom-amt', isPK: false, isRequired: false, isFK: false },
          ],
        },
        {
          id: 'e-order',
          logicalName: '주문',
          physicalName: 'ORD',
          attributes: [
            { id: 'b1', logicalName: '주문번호', physicalName: 'ORD_NO', domainId: 'dom-seq', isPK: true, isRequired: true, isFK: false },
          ],
        },
      ],
      relations: [],
    },
    dictionary: { words: [], terms: [], domains: [amount, seq] },
    createdAt: now,
    updatedAt: now,
  }
}

describe('logicalToPhysical', () => {
  it('도메인을 dialect별 타입으로 매핑한다', () => {
    const ora = logicalToPhysical(baseProject(), oracle)
    const cust = ora.find((t) => t.tableName === 'CUST')!
    expect(cust.columns.find((c) => c.columnName === 'LIMIT_AMT')!.dataType).toBe('NUMBER(15,2)')

    const pg = logicalToPhysical(baseProject(), postgres)
    const custPg = pg.find((t) => t.tableName === 'CUST')!
    expect(custPg.columns.find((c) => c.columnName === 'LIMIT_AMT')!.dataType).toBe('NUMERIC(15,2)')
  })

  it('PK는 NOT NULL이고 PK 제약이 생성된다', () => {
    const t = logicalToPhysical(baseProject(), oracle).find((t) => t.tableName === 'CUST')!
    const pkCol = t.columns.find((c) => c.columnName === 'CUST_NO')!
    expect(pkCol.nullable).toBe(false)
    expect(t.constraints.some((c) => c.kind === 'PK' && c.columns.includes('CUST_NO'))).toBe(true)
  })

  it('도메인 미지정 속성은 기본 타입으로 대체된다', () => {
    const p = baseProject()
    p.logical.entities[0].attributes.push({
      id: 'a3', logicalName: '메모', physicalName: 'MEMO', isPK: false, isRequired: false, isFK: false,
    })
    const t = logicalToPhysical(p, oracle).find((t) => t.tableName === 'CUST')!
    expect(t.columns.find((c) => c.columnName === 'MEMO')!.dataType).toBe('VARCHAR2(50)')
  })

  describe('FK 전파', () => {
    it('식별관계: 부모 PK가 자식 PK+FK로 전파되고 NOT NULL', () => {
      const p = baseProject()
      p.logical.relations.push({
        id: 'r1', fromEntityId: 'e-cust', toEntityId: 'e-order',
        type: 'identifying', cardinality: '1:N', fkPropagation: true,
      })
      const t = logicalToPhysical(p, oracle).find((t) => t.tableName === 'ORD')!
      const fk = t.columns.find((c) => c.columnName === 'CUST_NO')!
      expect(fk).toBeDefined()
      expect(fk.isFK).toBe(true)
      expect(fk.isPK).toBe(true)
      expect(fk.nullable).toBe(false)
      expect(t.constraints.some((c) => c.kind === 'FK' && c.refTable === 'CUST')).toBe(true)
    })

    it('비식별관계: 전파된 FK는 nullable이고 자식 PK가 아니다', () => {
      const p = baseProject()
      p.logical.relations.push({
        id: 'r1', fromEntityId: 'e-cust', toEntityId: 'e-order',
        type: 'non-identifying', cardinality: '1:N', fkPropagation: true,
      })
      const t = logicalToPhysical(p, oracle).find((t) => t.tableName === 'ORD')!
      const fk = t.columns.find((c) => c.columnName === 'CUST_NO')!
      expect(fk.isFK).toBe(true)
      expect(fk.isPK).toBe(false)
      expect(fk.nullable).toBe(true)
    })

    it('fkPropagation=false면 전파하지 않는다', () => {
      const p = baseProject()
      p.logical.relations.push({
        id: 'r1', fromEntityId: 'e-cust', toEntityId: 'e-order',
        type: 'identifying', cardinality: '1:N', fkPropagation: false,
      })
      const t = logicalToPhysical(p, oracle).find((t) => t.tableName === 'ORD')!
      expect(t.columns.find((c) => c.columnName === 'CUST_NO')).toBeUndefined()
    })
  })
})
