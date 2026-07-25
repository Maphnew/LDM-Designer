// localStorage 영속화 + JSON export/import
import type { ID, Project, ProjectStoreShape } from '@/domain/types'

const STORAGE_KEY = 'ldm.store.v1'

const EMPTY: ProjectStoreShape = { version: 1, projects: [], currentId: null }

export function loadStore(): ProjectStoreShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as ProjectStoreShape
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.projects)) return EMPTY
    return parsed
  } catch {
    return EMPTY
  }
}

export function saveStore(projects: Project[], currentId: ID | null): void {
  const shape: ProjectStoreShape = { version: 1, projects, currentId }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shape))
  } catch (e) {
    // 용량 초과 등은 콘솔에만 남기고 앱은 계속 동작
    console.error('LDM store 저장 실패', e)
  }
}

/** 단일 프로젝트를 파일로 내보내기용 JSON 문자열 */
export function exportProjectJson(project: Project): string {
  return JSON.stringify(project, null, 2)
}

/** JSON 문자열에서 프로젝트 복원. 최소 형태 검증 후 반환. */
export function parseProjectJson(json: string): Project {
  const p = JSON.parse(json) as Project
  if (!p || typeof p.id !== 'string' || !p.logical || !p.dictionary) {
    throw new Error('올바른 프로젝트 JSON이 아닙니다.')
  }
  return p
}

/** 브라우저에서 텍스트를 파일로 다운로드 */
export function downloadText(filename: string, text: string, mime = 'application/json'): void {
  const blob = new Blob([text], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
