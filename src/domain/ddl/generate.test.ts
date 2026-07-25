import { describe, it, expect } from 'vitest'
import { generateDDL, generateTableDDL } from './generate'
import { oracle } from './oracle'
import { postgres } from './postgres'
import type { PhysicalTable } from '@/domain/types'

const table: PhysicalTable = {
  id: 't1',
  tableName: 'CUST',
  comment: '고객',
  columns: [
    { id: 'c1', columnName: 'CUST_NO', dataType: 'NUMBER(18)', nullable: false, isPK: true, isFK: false, comment: '고객번호' },
    { id: 'c2', columnName: 'LIMIT_AMT', dataType: 'NUMBER(15,2)', nullable: true, isPK: false, isFK: false },
  ],
  constraints: [{ kind: 'PK', name: 'PK_CUST', columns: ['CUST_NO'] }],
}

describe('generateDDL', () => {
  it('CREATE TABLE + 컬럼 + NOT NULL + PK 제약을 생성한다', () => {
    const ddl = generateTableDDL(table, oracle)
    expect(ddl).toContain('CREATE TABLE CUST (')
    expect(ddl).toContain('CUST_NO NUMBER(18) NOT NULL')
    expect(ddl).toContain('LIMIT_AMT NUMBER(15,2)')
    expect(ddl).not.toContain('LIMIT_AMT NUMBER(15,2) NOT NULL')
    expect(ddl).toContain('CONSTRAINT PK_CUST PRIMARY KEY (CUST_NO)')
  })

  it('테이블/컬럼 코멘트를 COMMENT ON 으로 생성한다', () => {
    const ddl = generateTableDDL(table, oracle)
    expect(ddl).toContain("COMMENT ON TABLE CUST IS '고객';")
    expect(ddl).toContain("COMMENT ON COLUMN CUST.CUST_NO IS '고객번호';")
  })

  it('FK 제약을 REFERENCES 로 생성한다', () => {
    const withFk: PhysicalTable = {
      ...table,
      tableName: 'ORD',
      constraints: [
        { kind: 'PK', name: 'PK_ORD', columns: ['ORD_NO'] },
        { kind: 'FK', name: 'FK_ORD_CUST', columns: ['CUST_NO'], refTable: 'CUST', refColumns: ['CUST_NO'] },
      ],
    }
    const ddl = generateTableDDL(withFk, oracle)
    expect(ddl).toContain('CONSTRAINT FK_ORD_CUST FOREIGN KEY (CUST_NO) REFERENCES CUST (CUST_NO)')
  })

  it('한글 등 비표준 식별자는 인용부호로 감싼다', () => {
    const korean: PhysicalTable = {
      id: 't', tableName: '고객', columns: [
        { id: 'c', columnName: '고객번호', dataType: 'NUMBER(18)', nullable: false, isPK: false, isFK: false },
      ], constraints: [],
    }
    const ddl = generateTableDDL(korean, oracle)
    expect(ddl).toContain('CREATE TABLE "고객" (')
    expect(ddl).toContain('"고객번호" NUMBER(18) NOT NULL')
  })

  it('PostgreSQL은 escape된 작은따옴표를 유지한다', () => {
    const t: PhysicalTable = {
      id: 't', tableName: 'T', comment: "it's a test", columns: [
        { id: 'c', columnName: 'C', dataType: 'VARCHAR(10)', nullable: true, isPK: false, isFK: false },
      ], constraints: [],
    }
    const ddl = generateTableDDL(t, postgres)
    expect(ddl).toContain("COMMENT ON TABLE T IS 'it''s a test';")
  })

  it('엔터티가 없으면 안내 주석을 반환한다', () => {
    expect(generateDDL([], oracle)).toContain('엔터티가 없습니다')
  })
})
