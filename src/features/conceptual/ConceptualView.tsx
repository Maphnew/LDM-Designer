// 개념모델: 개념 엔터티/관계 편집 + 논리모델 골격 생성
import { useState } from 'react'
import { Plus, Trash2, ArrowRight, ArrowDownToLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useProjectStore } from '@/store/ProjectStore'
import { uid } from '@/domain/id'
import { generateLogicalFromConcept } from '@/domain/transform/conceptToLogical'
import type { Cardinality, ConceptEntity, ConceptRelation } from '@/domain/types'

const CARDINALITIES: Cardinality[] = ['1:1', '1:N', 'N:M']
const selectCls =
  'h-8 w-full rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring'

export default function ConceptualView() {
  const { current, update } = useProjectStore()
  const [notice, setNotice] = useState<string | null>(null)

  if (!current) {
    return (
      <div className="p-8 text-center text-gray-500">
        먼저 <span className="font-medium">프로젝트</span>를 선택하거나 생성하세요.
      </div>
    )
  }

  const entities = current.conceptual.entities
  const relations = current.conceptual.relations

  const addEntity = () => {
    const e: ConceptEntity = { id: uid(), name: `개념${entities.length + 1}` }
    update((d) => {
      d.conceptual.entities.push(e)
    })
  }
  const patchEntity = (id: string, p: Partial<ConceptEntity>) =>
    update((d) => {
      const e = d.conceptual.entities.find((e) => e.id === id)
      if (e) Object.assign(e, p)
    })
  const removeEntity = (id: string) =>
    update((d) => {
      d.conceptual.entities = d.conceptual.entities.filter((e) => e.id !== id)
      d.conceptual.relations = d.conceptual.relations.filter(
        (r) => r.fromId !== id && r.toId !== id,
      )
    })

  const addRelation = () => {
    if (entities.length === 0) return
    const r: ConceptRelation = {
      id: uid(),
      fromId: entities[0].id,
      toId: entities[entities.length > 1 ? 1 : 0].id,
      verbPhrase: '',
      cardinality: '1:N',
    }
    update((d) => {
      d.conceptual.relations.push(r)
    })
  }
  const patchRelation = (id: string, p: Partial<ConceptRelation>) =>
    update((d) => {
      const r = d.conceptual.relations.find((r) => r.id === id)
      if (r) Object.assign(r, p)
    })
  const removeRelation = (id: string) =>
    update((d) => {
      d.conceptual.relations = d.conceptual.relations.filter((r) => r.id !== id)
    })

  const generateLogical = () => {
    const { entities: newE, relations: newR } = generateLogicalFromConcept(current)
    if (newE.length === 0 && newR.length === 0) {
      setNotice('새로 내려보낼 개념 엔터티/관계가 없습니다. (이미 반영됨)')
      return
    }
    update((d) => {
      d.logical.entities.push(...newE)
      d.logical.relations.push(...newR)
    })
    setNotice(`논리모델에 엔터티 ${newE.length}개, 관계 ${newR.length}개를 생성했습니다.`)
  }

  return (
    <div className="space-y-4">
      {/* 상단 액션 */}
      <div className="flex items-center justify-between bg-white rounded-lg shadow-sm p-3">
        <span className="text-sm text-gray-600">
          개념 엔터티와 관계를 정의한 뒤, 논리모델 골격으로 내려보낼 수 있습니다.
        </span>
        <Button
          size="sm"
          className="bg-blue-600 text-white hover:bg-blue-700"
          onClick={generateLogical}
          disabled={entities.length === 0}
        >
          <ArrowDownToLine className="mr-1 h-4 w-4" />
          논리모델로 내려보내기
        </Button>
      </div>
      {notice && (
        <div className="rounded-md border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-700">
          {notice}
        </div>
      )}

      {/* 개념 엔터티 */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-200 p-3">
          <span className="text-sm font-medium text-gray-700">
            개념 엔터티 ({entities.length})
          </span>
          <Button size="sm" variant="outline" onClick={addEntity}>
            <Plus className="mr-1 h-4 w-4" />
            추가
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="w-64">개념명</TableHead>
                <TableHead>설명</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {entities.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="py-8 text-center text-gray-400">
                    개념 엔터티를 추가하세요
                  </TableCell>
                </TableRow>
              )}
              {entities.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>
                    <Input
                      className="h-8"
                      value={e.name}
                      onChange={(ev) => patchEntity(e.id, { name: ev.target.value })}
                      placeholder="고객"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      className="h-8"
                      value={e.description ?? ''}
                      onChange={(ev) => patchEntity(e.id, { description: ev.target.value })}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <button onClick={() => removeEntity(e.id)} title="삭제">
                      <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* 개념 관계 */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-200 p-3">
          <span className="text-sm font-medium text-gray-700">개념 관계 ({relations.length})</span>
          <Button size="sm" variant="outline" onClick={addRelation} disabled={entities.length === 0}>
            <Plus className="mr-1 h-4 w-4" />
            추가
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead>주체</TableHead>
                <TableHead className="w-40">관계(동사구)</TableHead>
                <TableHead className="w-10" />
                <TableHead>대상</TableHead>
                <TableHead className="w-24">관계차수</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {relations.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-gray-400">
                    관계를 추가하세요
                  </TableCell>
                </TableRow>
              )}
              {relations.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <select
                      className={selectCls}
                      value={r.fromId}
                      onChange={(e) => patchRelation(r.id, { fromId: e.target.value })}
                    >
                      {entities.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name || '(이름없음)'}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell>
                    <Input
                      className="h-8"
                      value={r.verbPhrase ?? ''}
                      onChange={(e) => patchRelation(r.id, { verbPhrase: e.target.value })}
                      placeholder="주문한다"
                    />
                  </TableCell>
                  <TableCell className="text-center text-gray-400">
                    <ArrowRight className="h-4 w-4" />
                  </TableCell>
                  <TableCell>
                    <select
                      className={selectCls}
                      value={r.toId}
                      onChange={(e) => patchRelation(r.id, { toId: e.target.value })}
                    >
                      {entities.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name || '(이름없음)'}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell>
                    <select
                      className={selectCls}
                      value={r.cardinality}
                      onChange={(e) =>
                        patchRelation(r.id, { cardinality: e.target.value as Cardinality })
                      }
                    >
                      {CARDINALITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell className="text-center">
                    <button onClick={() => removeRelation(r.id)} title="삭제">
                      <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
