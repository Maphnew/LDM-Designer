// 논리 데이터 모델링 도메인 타입 정의
// 개념(Conceptual) → 논리(Logical) → 물리(Physical) 3계층 + 표준사전(Dictionary)

export type ID = string

export type Cardinality = '1:1' | '1:N' | 'N:M'
export type RelationType = 'identifying' | 'non-identifying'

// 도메인이 매핑되는 논리적 데이터 타입 그룹
export type DataTypeGroup =
  | 'string'
  | 'integer'
  | 'number'
  | 'date'
  | 'datetime'
  | 'boolean'
  | 'text'

// ===== 표준사전 (Dictionary) — 한국형 엔터프라이즈 표준화 =====

/** 표준단어: 고객 → CUST 처럼 한글 단어와 영문 약어의 매핑 단위 */
export interface StandardWord {
  id: ID
  logicalName: string // 한글 표준단어 (예: 고객)
  physicalName: string // 영문 약어 (예: CUST)
  synonyms: string[]
  description?: string
}

/** 표준도메인: 논리 속성이 참조하는 데이터 성격 + dialect별 물리 타입 보유 */
export interface StandardDomain {
  id: ID
  name: string // 도메인명 (예: 금액, 여부, 명칭)
  dataTypeGroup: DataTypeGroup
  oracleType: string // 예: NUMBER(15,2)
  postgresType: string // 예: NUMERIC(15,2)
  description?: string
}

/** 표준용어: 표준단어의 조합 = 논리 속성/컬럼명 (예: 고객번호 = 고객 + 번호) */
export interface StandardTerm {
  id: ID
  logicalName: string // 표준용어명 (예: 고객번호)
  physicalName: string // 조합된 영문 (예: CUST_NO)
  wordIds: ID[]
  domainId?: ID
  description?: string
}

export interface Dictionary {
  words: StandardWord[]
  terms: StandardTerm[]
  domains: StandardDomain[]
}

// ===== 개념 (Conceptual) =====

export interface ConceptEntity {
  id: ID
  name: string // 한글 개념명
  description?: string
}

export interface ConceptRelation {
  id: ID
  fromId: ID
  toId: ID
  verbPhrase?: string // 예: 주문한다
  cardinality: Cardinality
}

// ===== 논리 (Logical) — 개념을 상세화 =====

export interface LogicalAttribute {
  id: ID
  logicalName: string // 한글 논리 속성명 (예: 고객번호)
  physicalName?: string // 표준단어 조합으로 자동 제안되는 영문명
  domainId?: ID // 물리 타입 대신 도메인 참조 (핵심)
  isPK: boolean
  isRequired: boolean // NOT NULL
  isFK: boolean
  defaultValue?: string
  description?: string
}

export interface LogicalEntity {
  id: ID
  conceptEntityId?: ID
  logicalName: string // 한글 엔터티명
  physicalName?: string // 영문 테이블명 (자동 제안)
  attributes: LogicalAttribute[]
  description?: string
  position?: { x: number; y: number } // ERD 캔버스 배치 좌표
}

export interface LogicalRelation {
  id: ID
  fromEntityId: ID // 부모
  toEntityId: ID // 자식
  type: RelationType
  cardinality: Cardinality
  fkPropagation: boolean // 부모 PK를 자식으로 전파(FK 생성)
}

// ===== 물리 (Physical) — 논리에서 dialect별로 파생 (저장하지 않고 변환으로 계산) =====

export interface PhysicalColumn {
  id: ID
  columnName: string
  dataType: string // dialect별로 확정된 타입 문자열
  nullable: boolean
  isPK: boolean
  isFK: boolean
  defaultValue?: string
  comment?: string
}

export interface PhysicalConstraint {
  kind: 'PK' | 'FK'
  name: string
  columns: string[]
  refTable?: string
  refColumns?: string[]
}

export interface PhysicalTable {
  id: ID
  logicalEntityId?: ID
  tableName: string
  columns: PhysicalColumn[]
  constraints: PhysicalConstraint[]
  comment?: string
}

// ===== 프로젝트 (하나의 모델 단위) =====

export interface Project {
  id: ID
  name: string
  description?: string
  conceptual: {
    entities: ConceptEntity[]
    relations: ConceptRelation[]
  }
  logical: {
    entities: LogicalEntity[]
    relations: LogicalRelation[]
  }
  dictionary: Dictionary
  createdAt: string
  updatedAt: string
}

/** 저장 파일/localStorage 스키마 버전 관리용 래퍼 */
export interface ProjectStoreShape {
  version: 1
  projects: Project[]
  currentId: ID | null
}
