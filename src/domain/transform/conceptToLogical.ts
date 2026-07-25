// 개념모델 → 논리모델 골격 생성.
// 아직 논리로 내려보내지 않은 개념 엔터티/관계만 추가한다(멱등적: 재실행해도 중복 생성 안 함).
import { uid } from '@/domain/id'
import type { LogicalEntity, LogicalRelation, Project } from '@/domain/types'

export interface ConceptToLogicalResult {
  entities: LogicalEntity[]
  relations: LogicalRelation[]
}

export function generateLogicalFromConcept(project: Project): ConceptToLogicalResult {
  // 개념 엔터티 → 논리 엔터티 매핑 (기존 링크 우선)
  const conceptToLogicalId = new Map<string, string>()
  for (const le of project.logical.entities) {
    if (le.conceptEntityId) conceptToLogicalId.set(le.conceptEntityId, le.id)
  }

  const newEntities: LogicalEntity[] = []
  for (const ce of project.conceptual.entities) {
    if (conceptToLogicalId.has(ce.id)) continue // 이미 내려보냄
    const le: LogicalEntity = {
      id: uid(),
      conceptEntityId: ce.id,
      logicalName: ce.name,
      physicalName: '',
      attributes: [],
      description: ce.description,
    }
    newEntities.push(le)
    conceptToLogicalId.set(ce.id, le.id)
  }

  // 개념 관계 → 논리 관계 (양 끝이 논리 엔터티로 해석되고, 동일 쌍이 아직 없을 때만)
  const existingPairs = new Set(
    project.logical.relations.map((r) => `${r.fromEntityId}>${r.toEntityId}`),
  )
  const newRelations: LogicalRelation[] = []
  for (const cr of project.conceptual.relations) {
    const from = conceptToLogicalId.get(cr.fromId)
    const to = conceptToLogicalId.get(cr.toId)
    if (!from || !to) continue
    const key = `${from}>${to}`
    if (existingPairs.has(key)) continue
    existingPairs.add(key)
    newRelations.push({
      id: uid(),
      fromEntityId: from,
      toEntityId: to,
      type: 'non-identifying',
      cardinality: cr.cardinality,
      fkPropagation: true,
    })
  }

  return { entities: newEntities, relations: newRelations }
}
