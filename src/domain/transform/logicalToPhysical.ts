// 논리모델 + 표준도메인 + 관계 → 물리 테이블[] 변환.
// 관계의 fkPropagation이 켜져 있으면 부모 PK를 자식으로 전파하고 FK 제약을 만든다.
import { uid } from '@/domain/id'
import type { Dialect } from '@/domain/ddl/dialect'
import type {
  PhysicalColumn,
  PhysicalTable,
  Project,
  StandardDomain,
} from '@/domain/types'

/** 물리명 확정: physicalName 우선(대문자), 없으면 논리명을 fallback(추후 검증이 경고) */
function physName(physical: string | undefined, logical: string): string {
  const p = (physical ?? '').trim()
  if (p) return p.toUpperCase()
  return (logical ?? '').trim() || 'UNNAMED'
}

export function logicalToPhysical(project: Project, dialect: Dialect): PhysicalTable[] {
  const { entities, relations } = project.logical
  const domainById = new Map<string, StandardDomain>(
    project.dictionary.domains.map((d) => [d.id, d]),
  )

  // pass 1: 속성 → 컬럼 기반 테이블
  const tables: PhysicalTable[] = entities.map((e) => {
    const columns: PhysicalColumn[] = e.attributes.map((a) => ({
      id: a.id,
      columnName: physName(a.physicalName, a.logicalName),
      dataType: dialect.mapType(a.domainId ? domainById.get(a.domainId) : undefined),
      nullable: !a.isRequired && !a.isPK,
      isPK: a.isPK,
      isFK: a.isFK,
      defaultValue: a.defaultValue,
      comment: a.description,
    }))
    return {
      id: e.id,
      logicalEntityId: e.id,
      tableName: physName(e.physicalName, e.logicalName),
      columns,
      constraints: [],
      comment: e.description,
    }
  })

  const byEntity = new Map<string, PhysicalTable>(
    tables.map((t) => [t.logicalEntityId as string, t]),
  )

  // pass 2: FK 전파
  for (const rel of relations) {
    if (!rel.fkPropagation) continue
    const parent = byEntity.get(rel.fromEntityId)
    const child = byEntity.get(rel.toEntityId)
    if (!parent || !child || parent === child) continue

    const parentPk = parent.columns.filter((c) => c.isPK)
    if (parentPk.length === 0) continue

    const identifying = rel.type === 'identifying'
    const fkCols: string[] = []
    const refCols: string[] = []

    for (const pk of parentPk) {
      refCols.push(pk.columnName)
      const existing = child.columns.find((c) => c.columnName === pk.columnName)
      if (existing) {
        existing.isFK = true
        if (identifying) {
          existing.isPK = true
          existing.nullable = false
        }
        fkCols.push(existing.columnName)
      } else {
        const col: PhysicalColumn = {
          id: uid(),
          columnName: pk.columnName,
          dataType: pk.dataType,
          nullable: !identifying, // 식별관계면 NOT NULL, 비식별이면 nullable
          isPK: identifying,
          isFK: true,
          comment: `${parent.tableName} 참조`,
        }
        child.columns.push(col)
        fkCols.push(col.columnName)
      }
    }

    child.constraints.push({
      kind: 'FK',
      name: `FK_${child.tableName}_${parent.tableName}`,
      columns: fkCols,
      refTable: parent.tableName,
      refColumns: refCols,
    })
  }

  // pass 3: PK 제약 (컬럼 순서 유지, 맨 앞에 배치)
  for (const t of tables) {
    const pkCols = t.columns.filter((c) => c.isPK).map((c) => c.columnName)
    if (pkCols.length > 0) {
      t.constraints.unshift({
        kind: 'PK',
        name: `PK_${t.tableName}`,
        columns: pkCols,
      })
    }
  }

  return tables
}
