// 관계 편집: 엔터티 간 관계(식별/비식별, 1:1·1:N·N:M)와 FK 전파 설정
import { Plus, Trash2, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
import type { Cardinality, LogicalRelation, RelationType } from '@/domain/types'

const CARDINALITIES: Cardinality[] = ['1:1', '1:N', 'N:M']
const TYPES: { value: RelationType; label: string }[] = [
  { value: 'identifying', label: '식별' },
  { value: 'non-identifying', label: '비식별' },
]

const selectCls =
  'h-8 w-full rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring'

export default function RelationView() {
  const { current, update } = useProjectStore()

  if (!current) {
    return (
      <div className="p-8 text-center text-gray-500">
        먼저 <span className="font-medium">프로젝트</span>를 선택하거나 생성하세요.
      </div>
    )
  }

  const entities = current.logical.entities
  const relations = current.logical.relations

  const addRelation = () => {
    if (entities.length < 1) return
    const rel: LogicalRelation = {
      id: uid(),
      fromEntityId: entities[0].id,
      toEntityId: entities[entities.length > 1 ? 1 : 0].id,
      type: 'non-identifying',
      cardinality: '1:N',
      fkPropagation: true,
    }
    update((d) => {
      d.logical.relations.push(rel)
    })
  }

  const patch = (id: string, p: Partial<LogicalRelation>) => {
    update((d) => {
      const r = d.logical.relations.find((r) => r.id === id)
      if (r) Object.assign(r, p)
    })
  }

  const remove = (id: string) => {
    update((d) => {
      d.logical.relations = d.logical.relations.filter((r) => r.id !== id)
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-200 p-3">
        <span className="text-sm font-medium text-gray-700">관계 ({relations.length})</span>
        <Button size="sm" variant="outline" onClick={addRelation} disabled={entities.length === 0}>
          <Plus className="mr-1 h-4 w-4" />
          관계 추가
        </Button>
      </div>

      {entities.length < 2 && (
        <p className="px-4 py-2 text-xs text-amber-600">
          관계를 만들려면 엔터티가 2개 이상 필요합니다. FK 전파는 부모 엔터티에 PK가 지정돼
          있어야 동작합니다.
        </p>
      )}

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>부모 (참조 대상)</TableHead>
              <TableHead className="w-10" />
              <TableHead>자식 (FK 소유)</TableHead>
              <TableHead className="w-28">유형</TableHead>
              <TableHead className="w-24">관계차수</TableHead>
              <TableHead className="w-24 text-center">FK 전파</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {relations.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-8 text-center text-gray-400">
                  관계를 추가하세요
                </TableCell>
              </TableRow>
            )}
            {relations.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <select
                    className={selectCls}
                    value={r.fromEntityId}
                    onChange={(e) => patch(r.id, { fromEntityId: e.target.value })}
                  >
                    {entities.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.logicalName || '(이름없음)'}
                      </option>
                    ))}
                  </select>
                </TableCell>
                <TableCell className="text-center text-gray-400">
                  <ArrowRight className="h-4 w-4" />
                </TableCell>
                <TableCell>
                  <select
                    className={selectCls}
                    value={r.toEntityId}
                    onChange={(e) => patch(r.id, { toEntityId: e.target.value })}
                  >
                    {entities.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.logicalName || '(이름없음)'}
                      </option>
                    ))}
                  </select>
                </TableCell>
                <TableCell>
                  <select
                    className={selectCls}
                    value={r.type}
                    onChange={(e) => patch(r.id, { type: e.target.value as RelationType })}
                  >
                    {TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </TableCell>
                <TableCell>
                  <select
                    className={selectCls}
                    value={r.cardinality}
                    onChange={(e) => patch(r.id, { cardinality: e.target.value as Cardinality })}
                  >
                    {CARDINALITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </TableCell>
                <TableCell className="text-center">
                  <Checkbox
                    checked={r.fkPropagation}
                    onChange={(e) => patch(r.id, { fkPropagation: e.target.checked })}
                  />
                </TableCell>
                <TableCell className="text-center">
                  <button onClick={() => remove(r.id)} title="삭제">
                    <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="border-t border-gray-100 px-4 py-2 text-xs text-gray-400">
        참고: 부모 엔터티의 PK가 자식으로 전파됩니다. 식별관계는 전파된 FK가 자식 PK에 포함되고
        NOT NULL, 비식별관계는 nullable FK로 생성됩니다.
      </p>
    </div>
  )
}
