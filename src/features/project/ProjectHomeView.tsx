// 프로젝트 홈: 생성 / 열기 / 삭제 / JSON export·import
import { useRef, useState } from 'react'
import { FolderOpen, Plus, Trash2, Download, Upload, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useProjectStore } from '@/store/ProjectStore'
import { downloadText, exportProjectJson } from '@/store/persistence'

export default function ProjectHomeView({ onOpen }: { onOpen?: () => void }) {
  const { projects, currentId, createProject, deleteProject, selectProject, importProject } =
    useProjectStore()
  const [name, setName] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleCreate = () => {
    createProject(name || '새 모델')
    setName('')
    onOpen?.()
  }

  const handleImport = async (file: File) => {
    try {
      const text = await file.text()
      importProject(text)
      onOpen?.()
    } catch (e) {
      alert('가져오기 실패: ' + (e instanceof Error ? e.message : String(e)))
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 bg-white rounded-lg shadow-sm p-4">
        <h2 className="mb-3 text-sm font-medium text-gray-700">새 모델 만들기</h2>
        <div className="flex gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            placeholder="모델 이름 (예: 주문관리 논리모델)"
          />
          <Button onClick={handleCreate} className="bg-blue-600 text-white hover:bg-blue-700">
            <Plus className="mr-1 h-4 w-4" />
            생성
          </Button>
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            <Upload className="mr-1 h-4 w-4" />
            가져오기
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleImport(f)
              e.target.value = ''
            }}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm">
        <div className="border-b border-gray-200 p-3 text-sm font-medium text-gray-700">
          내 모델 ({projects.length})
        </div>
        {projects.length === 0 ? (
          <p className="p-10 text-center text-sm text-gray-400">
            아직 모델이 없습니다. 위에서 새로 만들어 보세요.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {projects.map((p) => (
              <li key={p.id} className="flex items-center justify-between px-4 py-3">
                <button
                  className="flex items-center gap-3 text-left"
                  onClick={() => {
                    selectProject(p.id)
                    onOpen?.()
                  }}
                >
                  {p.id === currentId ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <FolderOpen className="h-4 w-4 text-gray-400" />
                  )}
                  <span>
                    <span className="text-sm font-medium text-gray-800">{p.name}</span>
                    <span className="ml-2 text-xs text-gray-400">
                      엔터티 {p.logical.entities.length} · 도메인{' '}
                      {p.dictionary.domains.length} · 수정{' '}
                      {new Date(p.updatedAt).toLocaleString()}
                    </span>
                  </span>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    className="p-1 text-gray-400 hover:text-blue-600"
                    title="JSON 내보내기"
                    onClick={() =>
                      downloadText(`${p.name || 'model'}.json`, exportProjectJson(p))
                    }
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    className="p-1 text-gray-400 hover:text-red-500"
                    title="삭제"
                    onClick={() => {
                      if (confirm(`'${p.name}' 모델을 삭제할까요?`)) deleteProject(p.id)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
