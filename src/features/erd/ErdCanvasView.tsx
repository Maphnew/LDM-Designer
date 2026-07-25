// ERD 캔버스: 논리 엔터티/관계를 드래그 가능한 다이어그램으로 시각화·편집
import { useCallback, useEffect, useMemo } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type Connection,
  type NodeChange,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { LayoutGrid } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useProjectStore } from '@/store/ProjectStore'
import { uid } from '@/domain/id'
import { autoLayout, regridLayout } from '@/domain/layout'
import EntityNode, { type EntityNodeData } from './EntityNode'

const nodeTypes = { entity: EntityNode }

export default function ErdCanvasView() {
  const { current, update } = useProjectStore()
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])

  const entities = current?.logical.entities ?? []
  const relations = current?.logical.relations ?? []
  const domains = current?.dictionary.domains ?? []

  const domainName = useCallback(
    (domainId?: string) => domains.find((d) => d.id === domainId)?.name ?? '',
    [domains],
  )

  // 엔터티 내용이 바뀔 때만 노드 재생성(위치 변경으로는 재생성 안 함)
  const nodeSignature = useMemo(
    () =>
      entities
        .map(
          (e) =>
            e.id +
            '|' +
            e.logicalName +
            '|' +
            e.physicalName +
            '|' +
            e.attributes
              .map((a) => a.id + a.logicalName + a.isPK + a.isFK + (a.domainId ?? ''))
              .join(','),
        )
        .join(';'),
    [entities],
  )

  useEffect(() => {
    const pos = autoLayout(entities)
    setNodes(
      entities.map((e) => ({
        id: e.id,
        type: 'entity',
        position: pos[e.id],
        data: { entity: e, domainName } as EntityNodeData,
      })),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeSignature, domainName])

  // 관계가 바뀔 때 엣지 재생성
  const edgeSignature = useMemo(
    () =>
      relations
        .map((r) => r.id + r.fromEntityId + r.toEntityId + r.type + r.cardinality)
        .join(';'),
    [relations],
  )

  useEffect(() => {
    setEdges(
      relations.map((r) => ({
        id: r.id,
        source: r.fromEntityId,
        target: r.toEntityId,
        label: r.cardinality,
        animated: false,
        style: {
          stroke: '#64748b',
          strokeWidth: 1.5,
          strokeDasharray: r.type === 'non-identifying' ? '5 4' : undefined,
        },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b' },
      })),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edgeSignature])

  // 드래그 종료 시 위치를 스토어에 영속화
  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      onNodesChange(changes)
      for (const c of changes) {
        if (c.type === 'position' && c.dragging === false && c.position) {
          const { id, position } = c
          update((d) => {
            const e = d.logical.entities.find((e) => e.id === id)
            if (e) e.position = { x: position.x, y: position.y }
          })
        }
      }
    },
    [onNodesChange, update],
  )

  // 핸들 연결 시 비식별 관계 생성
  const onConnect = useCallback(
    (conn: Connection) => {
      if (!conn.source || !conn.target || conn.source === conn.target) return
      update((d) => {
        const exists = d.logical.relations.some(
          (r) => r.fromEntityId === conn.source && r.toEntityId === conn.target,
        )
        if (exists) return
        d.logical.relations.push({
          id: uid(),
          fromEntityId: conn.source as string,
          toEntityId: conn.target as string,
          type: 'non-identifying',
          cardinality: '1:N',
          fkPropagation: true,
        })
      })
    },
    [update],
  )

  const regrid = useCallback(() => {
    const pos = regridLayout(entities)
    update((d) => {
      for (const e of d.logical.entities) e.position = pos[e.id]
    })
  }, [entities, update])

  if (!current) {
    return (
      <div className="p-8 text-center text-gray-500">
        먼저 <span className="font-medium">프로젝트</span>를 선택하거나 생성하세요.
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-200 p-3">
        <span className="text-sm text-gray-600">
          엔터티를 드래그해 배치하고, 노드 우측 점을 끌어 다른 엔터티에 연결하면 관계가
          생성됩니다.
        </span>
        <Button size="sm" variant="outline" onClick={regrid} disabled={entities.length === 0}>
          <LayoutGrid className="mr-1 h-4 w-4" />
          자동 정렬
        </Button>
      </div>
      <div style={{ height: 'calc(100vh - 190px)' }}>
        {entities.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">
            논리모델에 엔터티가 없습니다. 논리모델 화면에서 먼저 추가하세요.
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={handleNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            nodeTypes={nodeTypes}
            fitView
            proOptions={{ hideAttribution: true }}
          >
            <Background />
            <Controls />
            <MiniMap pannable zoomable />
          </ReactFlow>
        )}
      </div>
    </div>
  )
}
