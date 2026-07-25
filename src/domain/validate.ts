// 모델 검증 규칙: 물리 테이블 생성 전 논리모델의 표준 준수/무결성 점검
import type { Project } from './types'

export type Severity = 'error' | 'warning'

export interface Issue {
  severity: Severity
  code: string
  message: string
  location?: string // 예: "고객 > 고객번호"
}

export function validateProject(project: Project): Issue[] {
  const issues: Issue[] = []
  const { entities, relations } = project.logical
  const entityById = new Map(entities.map((e) => [e.id, e]))

  // 엔터티 물리명 중복 검사 준비
  const tableNameCount = new Map<string, number>()
  for (const e of entities) {
    const t = (e.physicalName ?? '').trim().toUpperCase()
    if (t) tableNameCount.set(t, (tableNameCount.get(t) ?? 0) + 1)
  }

  for (const e of entities) {
    const label = e.logicalName || '(이름없음)'

    if (!e.logicalName.trim()) {
      issues.push({ severity: 'error', code: 'ENTITY_NO_NAME', message: '엔터티 논리명이 비어 있습니다.', location: label })
    }
    if (!(e.physicalName ?? '').trim()) {
      issues.push({ severity: 'warning', code: 'ENTITY_NO_PHYSICAL', message: '엔터티 물리명이 지정되지 않았습니다.', location: label })
    } else {
      const t = e.physicalName!.trim().toUpperCase()
      if ((tableNameCount.get(t) ?? 0) > 1) {
        issues.push({ severity: 'error', code: 'ENTITY_DUP_PHYSICAL', message: `물리명 '${t}' 이(가) 다른 엔터티와 중복됩니다.`, location: label })
      }
    }

    const pkCount = e.attributes.filter((a) => a.isPK).length
    if (e.attributes.length > 0 && pkCount === 0) {
      issues.push({ severity: 'error', code: 'ENTITY_NO_PK', message: 'PK(식별자)가 지정된 속성이 없습니다.', location: label })
    }

    // 속성 물리명 중복(엔터티 내)
    const colCount = new Map<string, number>()
    for (const a of e.attributes) {
      const c = (a.physicalName ?? '').trim().toUpperCase()
      if (c) colCount.set(c, (colCount.get(c) ?? 0) + 1)
    }

    for (const a of e.attributes) {
      const aLabel = `${label} > ${a.logicalName || '(이름없음)'}`
      if (!a.logicalName.trim()) {
        issues.push({ severity: 'error', code: 'ATTR_NO_NAME', message: '속성 논리명이 비어 있습니다.', location: label })
      }
      if (!(a.physicalName ?? '').trim()) {
        issues.push({ severity: 'warning', code: 'ATTR_NO_PHYSICAL', message: '속성 물리명이 지정되지 않았습니다.', location: aLabel })
      } else {
        const c = a.physicalName!.trim().toUpperCase()
        if ((colCount.get(c) ?? 0) > 1) {
          issues.push({ severity: 'error', code: 'ATTR_DUP_PHYSICAL', message: `물리명 '${c}' 이(가) 같은 엔터티 내에서 중복됩니다.`, location: aLabel })
        }
      }
      if (!a.domainId) {
        issues.push({ severity: 'warning', code: 'ATTR_NO_DOMAIN', message: '도메인이 지정되지 않아 기본 타입으로 생성됩니다.', location: aLabel })
      }
    }
  }

  // 관계 검사
  for (const r of relations) {
    const parent = entityById.get(r.fromEntityId)
    const child = entityById.get(r.toEntityId)
    if (!parent || !child) {
      issues.push({ severity: 'error', code: 'REL_ORPHAN', message: '관계가 존재하지 않는 엔터티를 참조합니다.', location: '관계' })
      continue
    }
    if (r.fkPropagation && parent.attributes.filter((a) => a.isPK).length === 0) {
      issues.push({
        severity: 'warning',
        code: 'REL_PARENT_NO_PK',
        message: `FK 전파가 켜져 있지만 부모 '${parent.logicalName}'에 PK가 없어 전파되지 않습니다.`,
        location: `${parent.logicalName} → ${child.logicalName}`,
      })
    }
  }

  return issues
}

export function summarize(issues: Issue[]): { errors: number; warnings: number } {
  return {
    errors: issues.filter((i) => i.severity === 'error').length,
    warnings: issues.filter((i) => i.severity === 'warning').length,
  }
}
