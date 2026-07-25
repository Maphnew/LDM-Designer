// 프로젝트 전역 스토어: 현재 프로젝트를 mutator로 편집하고 localStorage에 자동 저장
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { ID, Project } from '@/domain/types'
import { createProject as makeProject } from '@/domain/seed'
import { loadStore, parseProjectJson, saveStore } from './persistence'

interface StoreValue {
  projects: Project[]
  currentId: ID | null
  current: Project | null
  selectProject: (id: ID | null) => void
  createProject: (name: string) => void
  deleteProject: (id: ID) => void
  renameProject: (id: ID, name: string) => void
  importProject: (json: string) => void
  /** 현재 프로젝트를 불변 업데이트: draft를 직접 수정하면 됨 */
  update: (mutator: (draft: Project) => void) => void
}

const Ctx = createContext<StoreValue | null>(null)

export function ProjectProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadStore(), [])
  const [projects, setProjects] = useState<Project[]>(initial.projects)
  const [currentId, setCurrentId] = useState<ID | null>(initial.currentId)

  // 변경 시 debounce 저장
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => saveStore(projects, currentId), 300)
    return () => window.clearTimeout(timer.current)
  }, [projects, currentId])

  const current = useMemo(
    () => projects.find((p) => p.id === currentId) ?? null,
    [projects, currentId],
  )

  const selectProject = useCallback((id: ID | null) => setCurrentId(id), [])

  const createProject = useCallback((name: string) => {
    const p = makeProject(name)
    setProjects((prev) => [...prev, p])
    setCurrentId(p.id)
  }, [])

  const deleteProject = useCallback((id: ID) => {
    setProjects((prev) => prev.filter((p) => p.id !== id))
    setCurrentId((cur) => (cur === id ? null : cur))
  }, [])

  const renameProject = useCallback((id: ID, name: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, name: name.trim() || p.name, updatedAt: new Date().toISOString() } : p,
      ),
    )
  }, [])

  const importProject = useCallback((json: string) => {
    const p = parseProjectJson(json)
    setProjects((prev) => {
      const exists = prev.some((x) => x.id === p.id)
      return exists ? prev.map((x) => (x.id === p.id ? p : x)) : [...prev, p]
    })
    setCurrentId(p.id)
  }, [])

  const update = useCallback(
    (mutator: (draft: Project) => void) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== currentId) return p
          const draft = structuredClone(p)
          mutator(draft)
          draft.updatedAt = new Date().toISOString()
          return draft
        }),
      )
    },
    [currentId],
  )

  const value: StoreValue = {
    projects,
    currentId,
    current,
    selectProject,
    createProject,
    deleteProject,
    renameProject,
    importProject,
    update,
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useProjectStore(): StoreValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('useProjectStore must be used within ProjectProvider')
  return v
}
