// 표준도메인 사전: 논리 속성이 참조할 도메인 + Oracle/PostgreSQL 물리 타입 매핑 관리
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
import type { DataTypeGroup, StandardDomain } from '@/domain/types'

const GROUPS: DataTypeGroup[] = [
  'string',
  'integer',
  'number',
  'date',
  'datetime',
  'boolean',
  'text',
]

export default function DomainDictionaryView() {
  const { current, update } = useProjectStore()
  if (!current) return null

  const domains = current.dictionary.domains

  const addDomain = () => {
    const dm: StandardDomain = {
      id: uid(),
      name: '새도메인',
      dataTypeGroup: 'string',
      oracleType: 'VARCHAR2(50)',
      postgresType: 'VARCHAR(50)',
    }
    update((d) => {
      d.dictionary.domains.push(dm)
    })
  }

  const deleteDomain = (id: string) => {
    update((d) => {
      d.dictionary.domains = d.dictionary.domains.filter((dm) => dm.id !== id)
      // 참조하던 속성의 도메인 해제
      d.logical.entities.forEach((e) =>
        e.attributes.forEach((a) => {
          if (a.domainId === id) a.domainId = undefined
        }),
      )
    })
  }

  const patch = (id: string, p: Partial<StandardDomain>) => {
    update((d) => {
      const dm = d.dictionary.domains.find((dm) => dm.id === id)
      if (dm) Object.assign(dm, p)
    })
  }

  return (
    <div>
      <div className="flex items-center justify-between border-b border-gray-200 p-3">
        <span className="text-sm font-medium text-gray-700">
          표준도메인 ({domains.length})
        </span>
        <Button size="sm" variant="outline" onClick={addDomain}>
          <Plus className="mr-1 h-4 w-4" />
          도메인 추가
        </Button>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-40">도메인명</TableHead>
              <TableHead className="w-32">데이터그룹</TableHead>
              <TableHead className="w-48">Oracle 타입</TableHead>
              <TableHead className="w-48">PostgreSQL 타입</TableHead>
              <TableHead>설명</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {domains.map((dm) => (
              <TableRow key={dm.id}>
                <TableCell>
                  <Input
                    className="h-8"
                    value={dm.name}
                    onChange={(e) => patch(dm.id, { name: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <select
                    className="h-8 w-full rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring"
                    value={dm.dataTypeGroup}
                    onChange={(e) =>
                      patch(dm.id, { dataTypeGroup: e.target.value as DataTypeGroup })
                    }
                  >
                    {GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </TableCell>
                <TableCell>
                  <Input
                    className="h-8 font-mono"
                    value={dm.oracleType}
                    onChange={(e) => patch(dm.id, { oracleType: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    className="h-8 font-mono"
                    value={dm.postgresType}
                    onChange={(e) => patch(dm.id, { postgresType: e.target.value })}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    className="h-8"
                    value={dm.description ?? ''}
                    onChange={(e) => patch(dm.id, { description: e.target.value })}
                  />
                </TableCell>
                <TableCell className="text-center">
                  <button onClick={() => deleteDomain(dm.id)} title="삭제">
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
