// 논리모델 편집: 좌측 엔터티 목록 + 우측 선택 엔터티의 속성 그리드
import { useState } from 'react'
import { Plus, Trash2, Table2, Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { suggestPhysicalName } from '@/domain/naming'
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
import type { LogicalAttribute, LogicalEntity } from '@/domain/types'

function newAttribute(): LogicalAttribute {
  return {
    id: uid(),
    logicalName: '',
    physicalName: '',
    domainId: undefined,
    isPK: false,
    isRequired: false,
    isFK: false,
  }
}

function newEntity(index: number): LogicalEntity {
  return {
    id: uid(),
    logicalName: `엔터티${index}`,
    physicalName: '',
    attributes: [],
  }
}

export default function LogicalModelView() {
  const { current, update } = useProjectStore()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  if (!current) {
    return (
      <div className="p-8 text-center text-gray-500">
        먼저 <span className="font-medium">프로젝트</span>를 선택하거나 생성하세요.
      </div>
    )
  }

  const entities = current.logical.entities
  const domains = current.dictionary.domains
  const words = current.dictionary.words
  const selected = entities.find((e) => e.id === selectedId) ?? null

  const addEntity = () => {
    const e = newEntity(entities.length + 1)
    update((d) => {
      d.logical.entities.push(e)
    })
    setSelectedId(e.id)
  }

  const deleteEntity = (id: string) => {
    update((d) => {
      d.logical.entities = d.logical.entities.filter((e) => e.id !== id)
      d.logical.relations = d.logical.relations.filter(
        (r) => r.fromEntityId !== id && r.toEntityId !== id,
      )
    })
    if (selectedId === id) setSelectedId(null)
  }

  const patchEntity = (id: string, patch: Partial<LogicalEntity>) => {
    update((d) => {
      const e = d.logical.entities.find((e) => e.id === id)
      if (e) Object.assign(e, patch)
    })
  }

  const addAttribute = (entityId: string) => {
    update((d) => {
      const e = d.logical.entities.find((e) => e.id === entityId)
      if (e) e.attributes.push(newAttribute())
    })
  }

  const deleteAttribute = (entityId: string, attrId: string) => {
    update((d) => {
      const e = d.logical.entities.find((e) => e.id === entityId)
      if (e) e.attributes = e.attributes.filter((a) => a.id !== attrId)
    })
  }

  const patchAttribute = (
    entityId: string,
    attrId: string,
    patch: Partial<LogicalAttribute>,
  ) => {
    update((d) => {
      const e = d.logical.entities.find((e) => e.id === entityId)
      const a = e?.attributes.find((a) => a.id === attrId)
      if (a) Object.assign(a, patch)
    })
  }

  // 제안 불가 시 원인을 알려주는 공통 안내
  const noWordsHint =
    words.length === 0
      ? '표준사전 > 단어에 단어를 먼저 등록하세요.'
      : '일치하는 표준단어가 없습니다. 표준사전에서 단어를 등록/보완하세요.'

  // 표준단어 사전으로 엔터티 물리명 제안
  const suggestEntityName = (entityId: string) => {
    const entity = entities.find((e) => e.id === entityId)
    if (!entity) return
    const name = suggestPhysicalName(entity.logicalName, words)
    if (!name) {
      setNotice(`'${entity.logicalName || '(이름없음)'}' 물리명을 제안할 수 없습니다. ${noWordsHint}`)
      return
    }
    setNotice(null)
    update((d) => {
      const e = d.logical.entities.find((e) => e.id === entityId)
      if (e) e.physicalName = name
    })
  }

  // 물리명이 빈 속성들을 표준단어 사전으로 일괄 제안
  const suggestAttrNames = (entityId: string) => {
    const entity = entities.find((e) => e.id === entityId)
    if (!entity) return
    let filled = 0
    const emptyCount = entity.attributes.filter((a) => !(a.physicalName ?? '').trim()).length
    update((d) => {
      const e = d.logical.entities.find((e) => e.id === entityId)
      if (!e) return
      for (const a of e.attributes) {
        if (!(a.physicalName ?? '').trim()) {
          const name = suggestPhysicalName(a.logicalName, words)
          if (name) {
            a.physicalName = name
            filled++
          }
        }
      }
    })
    if (emptyCount === 0) setNotice('빈 물리명이 없습니다. (이미 모두 채워짐)')
    else if (filled === 0) setNotice(`제안된 물리명이 없습니다. ${noWordsHint}`)
    else setNotice(`${filled}개 속성의 물리명을 제안했습니다.`)
  }

  return (
    <div className="flex gap-4">
      {/* 좌측: 엔터티 목록 */}
      <div className="w-64 shrink-0 bg-white rounded-lg shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-200 p-3">
          <span className="text-sm font-medium text-gray-700">엔터티</span>
          <Button size="sm" variant="outline" onClick={addEntity}>
            <Plus className="mr-1 h-4 w-4" />
            추가
          </Button>
        </div>
        <div className="p-2">
          {entities.length === 0 && (
            <p className="px-2 py-6 text-center text-sm text-gray-400">
              엔터티를 추가하세요
            </p>
          )}
          {entities.map((e) => (
            <div
              key={e.id}
              onClick={() => setSelectedId(e.id)}
              className={`group flex cursor-pointer items-center justify-between rounded px-3 py-2 text-sm ${
                e.id === selectedId
                  ? 'bg-orange-50 text-orange-600'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Table2 className="h-4 w-4 shrink-0" />
                <span className="truncate">{e.logicalName || '(이름없음)'}</span>
              </span>
              <button
                onClick={(ev) => {
                  ev.stopPropagation()
                  deleteEntity(e.id)
                }}
                className="opacity-0 group-hover:opacity-100"
                title="삭제"
              >
                <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 우측: 선택 엔터티 상세 + 속성 그리드 */}
      <div className="flex-1 bg-white rounded-lg shadow-sm">
        {!selected ? (
          <div className="p-12 text-center text-gray-400">
            좌측에서 엔터티를 선택하세요.
          </div>
        ) : (
          <div>
            {/* 엔터티 헤더 */}
            <div className="grid grid-cols-3 gap-4 border-b border-gray-200 p-4">
              <label className="flex flex-col gap-1 text-sm text-gray-600">
                논리명(한글)
                <Input
                  value={selected.logicalName}
                  onChange={(e) => patchEntity(selected.id, { logicalName: e.target.value })}
                  placeholder="예: 고객"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm text-gray-600">
                물리명(영문)
                <div className="flex items-center gap-1">
                  <Input
                    value={selected.physicalName ?? ''}
                    onChange={(e) =>
                      patchEntity(selected.id, { physicalName: e.target.value.toUpperCase() })
                    }
                    placeholder="예: CUST"
                  />
                  <button
                    onClick={() => suggestEntityName(selected.id)}
                    title="표준단어 사전으로 물리명 제안"
                    className="shrink-0 rounded p-2 text-gray-400 hover:bg-gray-100 hover:text-blue-600"
                  >
                    <Wand2 className="h-4 w-4" />
                  </button>
                </div>
              </label>
              <label className="flex flex-col gap-1 text-sm text-gray-600">
                설명
                <Input
                  value={selected.description ?? ''}
                  onChange={(e) => patchEntity(selected.id, { description: e.target.value })}
                  placeholder="엔터티 설명"
                />
              </label>
            </div>

            {/* 속성 툴바 */}
            <div className="flex items-center justify-between border-b border-gray-200 p-3">
              <span className="text-sm font-medium text-gray-700">
                속성 ({selected.attributes.length})
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => suggestAttrNames(selected.id)}
                  title="빈 물리명을 표준단어 사전으로 일괄 제안"
                >
                  <Wand2 className="mr-1 h-4 w-4" />
                  물리명 제안
                </Button>
                <Button size="sm" variant="outline" onClick={() => addAttribute(selected.id)}>
                  <Plus className="mr-1 h-4 w-4" />
                  속성 추가
                </Button>
              </div>
            </div>

            {/* 물리명 제안 결과 안내 */}
            {notice && (
              <div className="flex items-center justify-between border-b border-blue-100 bg-blue-50 px-4 py-2 text-sm text-blue-700">
                <span>{notice}</span>
                <button
                  onClick={() => setNotice(null)}
                  className="text-blue-400 hover:text-blue-600"
                  title="닫기"
                >
                  ✕
                </button>
              </div>
            )}

            {/* 속성 그리드 */}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-44">논리명</TableHead>
                    <TableHead className="w-44">물리명</TableHead>
                    <TableHead className="w-40">도메인</TableHead>
                    <TableHead className="w-14 text-center">PK</TableHead>
                    <TableHead className="w-14 text-center">NN</TableHead>
                    <TableHead>설명</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selected.attributes.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="py-8 text-center text-gray-400">
                        속성을 추가하세요
                      </TableCell>
                    </TableRow>
                  )}
                  {selected.attributes.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell>
                        <Input
                          className="h-8"
                          value={a.logicalName}
                          onChange={(e) =>
                            patchAttribute(selected.id, a.id, { logicalName: e.target.value })
                          }
                          placeholder="고객번호"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          className="h-8"
                          value={a.physicalName ?? ''}
                          onChange={(e) =>
                            patchAttribute(selected.id, a.id, {
                              physicalName: e.target.value.toUpperCase(),
                            })
                          }
                          placeholder="CUST_NO"
                        />
                      </TableCell>
                      <TableCell>
                        <select
                          className="h-8 w-full rounded-md border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring"
                          value={a.domainId ?? ''}
                          onChange={(e) =>
                            patchAttribute(selected.id, a.id, {
                              domainId: e.target.value || undefined,
                            })
                          }
                        >
                          <option value="">(선택)</option>
                          {domains.map((dm) => (
                            <option key={dm.id} value={dm.id}>
                              {dm.name}
                            </option>
                          ))}
                        </select>
                      </TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={a.isPK}
                          onChange={(e) =>
                            patchAttribute(selected.id, a.id, {
                              isPK: e.target.checked,
                              // PK는 필수(NN)로 강제
                              isRequired: e.target.checked ? true : a.isRequired,
                            })
                          }
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={a.isRequired}
                          disabled={a.isPK}
                          onChange={(e) =>
                            patchAttribute(selected.id, a.id, { isRequired: e.target.checked })
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          className="h-8"
                          value={a.description ?? ''}
                          onChange={(e) =>
                            patchAttribute(selected.id, a.id, { description: e.target.value })
                          }
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        <button
                          onClick={() => deleteAttribute(selected.id, a.id)}
                          title="속성 삭제"
                        >
                          <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
