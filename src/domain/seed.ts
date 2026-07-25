// 한국형 엔터프라이즈 표준 도메인 시드 + 신규 프로젝트 생성 헬퍼
import { uid } from './id'
import type { Dictionary, Project, StandardDomain } from './types'

/** 실무에서 널리 쓰이는 표준 도메인 기본 세트 (Oracle / PostgreSQL 매핑 포함) */
export function seedDomains(): StandardDomain[] {
  const d = (
    name: string,
    dataTypeGroup: StandardDomain['dataTypeGroup'],
    oracleType: string,
    postgresType: string,
    description?: string,
  ): StandardDomain => ({ id: uid(), name, dataTypeGroup, oracleType, postgresType, description })

  return [
    d('일련번호', 'integer', 'NUMBER(18)', 'BIGINT', '순번/식별용 정수'),
    d('여부', 'string', 'CHAR(1)', 'CHAR(1)', 'Y/N 플래그'),
    d('코드', 'string', 'VARCHAR2(10)', 'VARCHAR(10)', '분류/구분 코드'),
    d('명', 'string', 'VARCHAR2(100)', 'VARCHAR(100)', '명칭'),
    d('내용', 'text', 'VARCHAR2(4000)', 'TEXT', '긴 설명/내용'),
    d('금액', 'number', 'NUMBER(15,2)', 'NUMERIC(15,2)', '통화 금액'),
    d('수량', 'number', 'NUMBER(15)', 'NUMERIC(15)', '개수/수량'),
    d('율', 'number', 'NUMBER(7,4)', 'NUMERIC(7,4)', '비율/이율'),
    d('일자', 'date', 'DATE', 'DATE', '날짜(YYYYMMDD)'),
    d('일시', 'datetime', 'TIMESTAMP', 'TIMESTAMP', '날짜+시각'),
  ]
}

export function emptyDictionary(): Dictionary {
  return { words: [], terms: [], domains: seedDomains() }
}

export function createProject(name: string): Project {
  const now = new Date().toISOString()
  return {
    id: uid(),
    name: name.trim() || '새 모델',
    conceptual: { entities: [], relations: [] },
    logical: { entities: [], relations: [] },
    dictionary: emptyDictionary(),
    createdAt: now,
    updatedAt: now,
  }
}
