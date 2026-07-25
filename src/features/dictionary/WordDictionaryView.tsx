// 표준단어 사전: 한글 단어 ↔ 영문 약어 매핑 (물리명 자동 제안의 기반)
import { Plus, Trash2 } from 'lucide-react'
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
import type { StandardWord } from '@/domain/types'

export default function WordDictionaryView() {
  const { current, update } = useProjectStore()
  if (!current) return null

  const words = current.dictionary.words

  const add = () => {
    const w: StandardWord = { id: uid(), logicalName: '', physicalName: '', synonyms: [] }
    update((d) => {
      d.dictionary.words.push(w)
    })
  }

  const patch = (id: string, p: Partial<StandardWord>) => {
    update((d) => {
      const w = d.dictionary.words.find((w) => w.id === id)
      if (w) Object.assign(w, p)
    })
  }

  const remove = (id: string) => {
    update((d) => {
      d.dictionary.words = d.dictionary.words.filter((w) => w.id !== id)
    })
  }

  return (
    <div>
      <div className="flex items-center justify-between border-b border-gray-200 p-3">
        <span className="text-sm font-medium text-gray-700">표준단어 ({words.length})</span>
        <Button size="sm" variant="outline" onClick={add}>
          <Plus className="mr-1 h-4 w-4" />
          단어 추가
        </Button>
      </div>
      <p className="px-4 pt-2 text-xs text-gray-400">
        여기에 등록한 단어(예: 고객→CUST, 번호→NO)로 논리모델에서 물리명이 자동 제안됩니다.
      </p>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-48">단어(한글)</TableHead>
              <TableHead className="w-40">영문약어</TableHead>
              <TableHead className="w-56">동의어(쉼표구분)</TableHead>
              <TableHead>설명</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {words.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-gray-400">
                  단어를 추가하세요
                </TableCell>
              </TableRow>
            )}
            {words.map((w) => (
              <TableRow key={w.id}>
                <TableCell>
                  <Input
                    className="h-8"
                    value={w.logicalName}
                    onChange={(e) => patch(w.id, { logicalName: e.target.value })}
                    placeholder="고객"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    className="h-8 font-mono"
                    value={w.physicalName}
                    onChange={(e) => patch(w.id, { physicalName: e.target.value.toUpperCase() })}
                    placeholder="CUST"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    className="h-8"
                    value={w.synonyms.join(', ')}
                    onChange={(e) =>
                      patch(w.id, {
                        synonyms: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="거래처, 고객사"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    className="h-8"
                    value={w.description ?? ''}
                    onChange={(e) => patch(w.id, { description: e.target.value })}
                  />
                </TableCell>
                <TableCell className="text-center">
                  <button onClick={() => remove(w.id)} title="삭제">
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
