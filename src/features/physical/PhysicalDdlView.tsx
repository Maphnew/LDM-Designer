// 물리·DDL: 논리→물리 변환 결과 미리보기 + Oracle/PostgreSQL DDL 생성(복사·다운로드)
import { useMemo, useState } from 'react'
import { Copy, Download, Check, KeyRound, Link2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useProjectStore } from '@/store/ProjectStore'
import { DIALECT_LIST } from '@/domain/ddl'
import type { DialectId } from '@/domain/ddl'
import { logicalToPhysical } from '@/domain/transform/logicalToPhysical'
import { generateDDL } from '@/domain/ddl/generate'
import { downloadText } from '@/store/persistence'

type Tab = 'preview' | 'ddl'

export default function PhysicalDdlView() {
  const { current } = useProjectStore()
  const [dialectId, setDialectId] = useState<DialectId>('oracle')
  const [tab, setTab] = useState<Tab>('preview')
  const [copied, setCopied] = useState(false)

  const dialect = DIALECT_LIST.find((d) => d.id === dialectId)!

  const tables = useMemo(
    () => (current ? logicalToPhysical(current, dialect) : []),
    [current, dialect],
  )
  const ddl = useMemo(() => generateDDL(tables, dialect), [tables, dialect])

  if (!current) {
    return (
      <div className="p-8 text-center text-gray-500">
        먼저 <span className="font-medium">프로젝트</span>를 선택하거나 생성하세요.
      </div>
    )
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ddl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      alert('클립보드 복사에 실패했습니다.')
    }
  }

  const ext = dialectId === 'oracle' ? 'oracle' : 'postgres'

  return (
    <div className="bg-white rounded-lg shadow-sm">
      {/* 툴바 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 p-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">대상 DB</span>
          <div className="flex overflow-hidden rounded-md border border-gray-200">
            {DIALECT_LIST.map((d) => (
              <button
                key={d.id}
                onClick={() => setDialectId(d.id)}
                className={`px-3 py-1.5 text-sm ${
                  d.id === dialectId
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex overflow-hidden rounded-md border border-gray-200 text-sm">
            <button
              onClick={() => setTab('preview')}
              className={`px-3 py-1.5 ${tab === 'preview' ? 'bg-gray-100 font-medium' : 'bg-white text-gray-600'}`}
            >
              물리 미리보기
            </button>
            <button
              onClick={() => setTab('ddl')}
              className={`px-3 py-1.5 ${tab === 'ddl' ? 'bg-gray-100 font-medium' : 'bg-white text-gray-600'}`}
            >
              DDL
            </button>
          </div>
          {tab === 'ddl' && (
            <>
              <Button size="sm" variant="outline" onClick={copy}>
                {copied ? (
                  <Check className="mr-1 h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="mr-1 h-4 w-4" />
                )}
                {copied ? '복사됨' : '복사'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  downloadText(`${current.name || 'model'}.${ext}.sql`, ddl, 'text/plain')
                }
              >
                <Download className="mr-1 h-4 w-4" />
                .sql
              </Button>
            </>
          )}
        </div>
      </div>

      {/* 본문 */}
      {tab === 'preview' ? (
        <div className="p-3">
          {tables.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-400">
              논리모델에 엔터티가 없습니다.
            </p>
          ) : (
            <div className="space-y-6">
              {tables.map((t) => (
                <div key={t.id} className="rounded-lg border border-gray-200">
                  <div className="flex items-center gap-2 border-b border-gray-100 bg-gray-50 px-3 py-2">
                    <span className="font-mono text-sm font-semibold text-gray-800">
                      {t.tableName}
                    </span>
                    {t.comment && (
                      <span className="text-xs text-gray-400">— {t.comment}</span>
                    )}
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-white">
                        <TableHead className="w-10 text-center">키</TableHead>
                        <TableHead>컬럼</TableHead>
                        <TableHead className="w-48">타입</TableHead>
                        <TableHead className="w-20 text-center">NULL</TableHead>
                        <TableHead>설명</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {t.columns.map((c) => (
                        <TableRow key={c.id}>
                          <TableCell className="text-center">
                            <span className="inline-flex gap-0.5">
                              {c.isPK && (
                                <KeyRound className="h-3.5 w-3.5 text-amber-500" />
                              )}
                              {c.isFK && (
                                <Link2 className="h-3.5 w-3.5 text-blue-500" />
                              )}
                            </span>
                          </TableCell>
                          <TableCell className="font-mono">{c.columnName}</TableCell>
                          <TableCell className="font-mono text-gray-600">
                            {c.dataType}
                          </TableCell>
                          <TableCell className="text-center text-xs">
                            {c.nullable ? (
                              <span className="text-gray-400">NULL</span>
                            ) : (
                              <span className="text-gray-700">NOT NULL</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-gray-500">
                            {c.comment}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-gray-800">
          {ddl}
        </pre>
      )}
    </div>
  )
}
