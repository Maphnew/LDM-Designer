// 논리 데이터 모델링 도구 셸: 헤더 + 좌측 네비 + 뷰 전환
import { useState, type ComponentType } from 'react'
import {
  FolderKanban,
  Boxes,
  Network,
  Table2,
  BookMarked,
  Database,
  ShieldCheck,
  Workflow,
  User,
} from 'lucide-react'
import { ProjectProvider, useProjectStore } from '@/store/ProjectStore'
import ProjectHomeView from '@/features/project/ProjectHomeView'
import ConceptualView from '@/features/conceptual/ConceptualView'
import LogicalModelView from '@/features/logical/LogicalModelView'
import RelationView from '@/features/logical/RelationView'
import DictionaryView from '@/features/dictionary/DictionaryView'
import PhysicalDdlView from '@/features/physical/PhysicalDdlView'
import ValidateView from '@/features/validate/ValidateView'
import ErdCanvasView from '@/features/erd/ErdCanvasView'

type ViewId =
  | 'project'
  | 'conceptual'
  | 'logical'
  | 'relation'
  | 'erd'
  | 'dictionary'
  | 'physical'
  | 'validate'

interface NavItem {
  id: ViewId
  label: string
  icon: ComponentType<{ className?: string }>
  phase: number // 1 = 지금 동작, >1 = 후속 단계
}

const NAV: NavItem[] = [
  { id: 'project', label: '프로젝트', icon: FolderKanban, phase: 1 },
  { id: 'conceptual', label: '개념모델', icon: Boxes, phase: 1 },
  { id: 'logical', label: '논리모델', icon: Table2, phase: 1 },
  { id: 'relation', label: '관계', icon: Network, phase: 1 },
  { id: 'erd', label: 'ERD 캔버스', icon: Workflow, phase: 1 },
  { id: 'dictionary', label: '표준사전', icon: BookMarked, phase: 1 },
  { id: 'physical', label: '물리·DDL', icon: Database, phase: 1 },
  { id: 'validate', label: '검증', icon: ShieldCheck, phase: 1 },
]

function ComingSoon({ phase }: { phase: number }) {
  return (
    <div className="mx-auto max-w-lg rounded-lg border border-dashed border-gray-300 bg-white p-10 text-center">
      <p className="text-sm text-gray-500">
        이 화면은 <span className="font-medium text-gray-700">Phase {phase}</span>에서
        제공됩니다.
      </p>
      <p className="mt-1 text-xs text-gray-400">
        현재 프로젝트 · 논리모델 · 관계 · 표준도메인 · 물리·DDL 이 동작합니다.
      </p>
    </div>
  )
}

function Shell() {
  const [view, setView] = useState<ViewId>('project')
  const { current } = useProjectStore()

  const render = () => {
    switch (view) {
      case 'project':
        return <ProjectHomeView onOpen={() => setView('logical')} />
      case 'conceptual':
        return <ConceptualView />
      case 'logical':
        return <LogicalModelView />
      case 'relation':
        return <RelationView />
      case 'erd':
        return <ErdCanvasView />
      case 'dictionary':
        return <DictionaryView />
      case 'physical':
        return <PhysicalDdlView />
      case 'validate':
        return <ValidateView />
      default:
        return <ComingSoon phase={NAV.find((n) => n.id === view)?.phase ?? 2} />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="flex items-center justify-between bg-slate-800 px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-sm bg-orange-500 text-xs font-bold">
            L
          </div>
          <span className="text-lg font-semibold">LDM Designer</span>
          <span className="text-sm text-gray-300">논리 데이터 모델링</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-300">
            {current ? `현재 모델: ${current.name}` : '선택된 모델 없음'}
          </span>
          <User className="h-4 w-4" />
        </div>
      </header>

      <div className="flex">
        {/* 좌측 네비 */}
        <aside className="min-h-screen w-56 shrink-0 border-r border-gray-200 bg-white p-2">
          <nav>
            {NAV.map((n) => {
              const Icon = n.icon
              const active = n.id === view
              return (
                <button
                  key={n.id}
                  onClick={() => setView(n.id)}
                  className={`mb-1 flex w-full items-center gap-2 rounded px-3 py-2 text-sm ${
                    active
                      ? 'bg-orange-50 font-medium text-orange-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{n.label}</span>
                  {n.phase > 1 && (
                    <span className="ml-auto rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-400">
                      P{n.phase}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* 본문 */}
        <main className="flex-1 p-4">{render()}</main>
      </div>
    </div>
  )
}

export default function LdmApp() {
  return (
    <ProjectProvider>
      <Shell />
    </ProjectProvider>
  )
}
