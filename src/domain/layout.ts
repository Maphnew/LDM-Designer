// ERD 캔버스 자동 배치: position이 없는 엔터티에 격자 좌표를 부여
import type { LogicalEntity } from './types'

export interface XY {
  x: number
  y: number
}

export interface LayoutOptions {
  columns?: number
  colGap?: number
  rowGap?: number
}

/** 엔터티 id → 좌표. 기존 position이 있으면 유지하고, 없으면 격자로 채운다. */
export function autoLayout(
  entities: LogicalEntity[],
  opts: LayoutOptions = {},
): Record<string, XY> {
  const columns = opts.columns ?? 3
  const colGap = opts.colGap ?? 320
  const rowGap = opts.rowGap ?? 260
  const result: Record<string, XY> = {}

  entities.forEach((e, i) => {
    if (e.position) {
      result[e.id] = e.position
    } else {
      const col = i % columns
      const row = Math.floor(i / columns)
      result[e.id] = { x: 40 + col * colGap, y: 40 + row * rowGap }
    }
  })

  return result
}

/** 모든 엔터티를 위치 무시하고 격자로 재배치(자동 정렬 버튼용) */
export function regridLayout(
  entities: LogicalEntity[],
  opts: LayoutOptions = {},
): Record<string, XY> {
  return autoLayout(
    entities.map((e) => ({ ...e, position: undefined })),
    opts,
  )
}
