// 표준용어 사전: 표준단어 조합 = 컬럼 후보. 물리명은 단어 사전으로 자동 제안, 도메인 연결.
import { Plus, Trash2, Wand2 } from 'lucide-react'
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
import { suggestPhysicalName } from '@/domain/naming'
import type { StandardTerm } from '@/domain/types'

const selectCls =
  'h-8 w-full rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring'

export default function TermDictionaryView() {
  const { current, update } = useProjectStore()
  if (!current) return null

  const terms = current.dictionary.terms
  const words = current.dictionary.words
  const domains = current.dictionary.domains

  const add = () => {
    const t: StandardTerm = { id: uid(), logicalName: '', physicalName: '', wordIds: [] }
    update((d) => {
      d.dictionary.terms.push(t)
    })
  }

  const patch = (id: string, p: Partial<StandardTerm>) => {
    update((d) => {
      const t = d.dictionary.terms.find((t) => t.id === id)
      if (t) Object.assign(t, p)
    })
  }

  const remove = (id: string) => {
    update((d) => {
      d.dictionary.terms = d.dictionary.terms.filter((t) => t.id !== id)
    })
  }

  const suggest = (t: StandardTerm) => {
    const name = suggestPhysicalName(t.logicalName, words)
    if (name) patch(t.id, { physicalName: name })
  }

  return (
    <div>
      <div className="flex items-center justify-between border-b border-gray-200 p-3">
        <span className="text-sm font-medium text-gray-700">표준용어 ({terms.length})</span>
        <Button size="sm" variant="outline" onClick={add}>
          <Plus className="mr-1 h-4 w-4" />
          용어 추가
        </Button>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-48">용어명(한글)</TableHead>
              <TableHead className="w-56">물리명</TableHead>
              <TableHead className="w-40">도메인</TableHead>
              <TableHead>설명</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {terms.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-gray-400">
                  용어를 추가하세요
                </TableCell>
              </TableRow>
            )}
            {terms.map((t) => (
              <TableRow key={t.id}>
                <TableCell>
                  <Input
                    className="h-8"
                    value={t.logicalName}
                    onChange={(e) => patch(t.id, { logicalName: e.target.value })}
                    placeholder="고객번호"
                  />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Input
                      className="h-8 font-mono"
                      value={t.physicalName}
                      onChange={(e) => patch(t.id, { physicalName: e.target.value.toUpperCase() })}
                      placeholder="CUST_NO"
                    />
                    <button
                      onClick={() => suggest(t)}
                      title="단어 사전으로 물리명 제안"
                      className="shrink-0 rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-600"
                    >
                      <Wand2 className="h-4 w-4" />
                    </button>
                  </div>
                </TableCell>
                <TableCell>
                  <select
                    className={selectCls}
                    value={t.domainId ?? ''}
                    onChange={(e) => patch(t.id, { domainId: e.target.value || undefined })}
                  >
                    <option value="">(선택)</option>
                    {domains.map((dm) => (
                      <option key={dm.id} value={dm.id}>
                        {dm.name}
                      </option>
                    ))}
                  </select>
                </TableCell>
                <TableCell>
                  <Input
                    className="h-8"
                    value={t.description ?? ''}
                    onChange={(e) => patch(t.id, { description: e.target.value })}
                  />
                </TableCell>
                <TableCell className="text-center">
                  <button onClick={() => remove(t.id)} title="삭제">
                    <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
