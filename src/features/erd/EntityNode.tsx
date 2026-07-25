// ERD 캔버스용 커스텀 노드: 엔터티를 속성 목록과 함께 카드로 렌더
import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { KeyRound, Link2, Table2 } from 'lucide-react'
import type { LogicalEntity } from '@/domain/types'

export interface EntityNodeData extends Record<string, unknown> {
  entity: LogicalEntity
  domainName: (domainId?: string) => string
}

function EntityNodeComponent({ data, selected }: NodeProps) {
  const { entity, domainName } = data as EntityNodeData
  return (
    <div
      className={`w-60 overflow-hidden rounded-lg border bg-white shadow-sm ${
        selected ? 'border-orange-400 ring-2 ring-orange-200' : 'border-gray-300'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!bg-blue-400" />
      <Handle type="source" position={Position.Right} className="!bg-blue-400" />

      {/* 헤더 */}
      <div className="flex items-center gap-1.5 border-b border-gray-200 bg-slate-700 px-2 py-1.5 text-white">
        <Table2 className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate text-sm font-semibold">
          {entity.logicalName || '(이름없음)'}
        </span>
        {entity.physicalName && (
          <span className="ml-auto truncate font-mono text-[11px] text-slate-300">
            {entity.physicalName}
          </span>
        )}
      </div>

      {/* 속성 목록 */}
      <div className="divide-y divide-gray-100">
        {entity.attributes.length === 0 && (
          <div className="px-2 py-2 text-center text-xs text-gray-400">속성 없음</div>
        )}
        {entity.attributes.map((a) => (
          <div key={a.id} className="flex items-center gap-1.5 px-2 py-1 text-xs">
            <span className="flex w-6 shrink-0 gap-0.5">
              {a.isPK && <KeyRound className="h-3 w-3 text-amber-500" />}
              {a.isFK && <Link2 className="h-3 w-3 text-blue-500" />}
            </span>
            <span className={`truncate ${a.isPK ? 'font-semibold' : ''}`}>
              {a.logicalName || '(이름없음)'}
            </span>
            <span className="ml-auto shrink-0 truncate text-[10px] text-gray-400">
              {domainName(a.domainId)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default memo(EntityNodeComponent)
