import { describe, it, expect } from 'vitest'
import { autoLayout, regridLayout } from './layout'
import type { LogicalEntity } from './types'

function ent(id: string, position?: { x: number; y: number }): LogicalEntity {
  return { id, logicalName: id, attributes: [], position }
}

describe('autoLayout', () => {
  it('position이 없는 엔터티에 격자 좌표를 부여한다', () => {
    const pos = autoLayout([ent('a'), ent('b'), ent('c'), ent('d')], { columns: 2, colGap: 100, rowGap: 100 })
    expect(pos['a']).toEqual({ x: 40, y: 40 })
    expect(pos['b']).toEqual({ x: 140, y: 40 })
    expect(pos['c']).toEqual({ x: 40, y: 140 }) // 다음 행
    expect(pos['d']).toEqual({ x: 140, y: 140 })
  })

  it('기존 position은 그대로 유지한다', () => {
    const pos = autoLayout([ent('a', { x: 999, y: 888 }), ent('b')], { columns: 2, colGap: 100 })
    expect(pos['a']).toEqual({ x: 999, y: 888 })
    expect(pos['b']).toEqual({ x: 140, y: 40 })
  })
})

describe('regridLayout', () => {
  it('기존 position을 무시하고 전부 재배치한다', () => {
    const pos = regridLayout([ent('a', { x: 999, y: 888 }), ent('b')], { columns: 2, colGap: 100 })
    expect(pos['a']).toEqual({ x: 40, y: 40 })
    expect(pos['b']).toEqual({ x: 140, y: 40 })
  })
})
