// 논리명(한글) → 물리명(영문) 제안: 표준단어 사전을 최장일치로 분해해 영문 약어를 _ 로 연결
import type { StandardWord } from './types'

export function suggestPhysicalName(logicalName: string, words: StandardWord[]): string {
  const name = logicalName.trim()
  if (!name) return ''
  const sorted = [...words]
    .filter((w) => w.logicalName && w.physicalName)
    .sort((a, b) => b.logicalName.length - a.logicalName.length)

  const parts: string[] = []
  let rest = name
  let guard = 0
  while (rest.length && guard++ < 200) {
    const w = sorted.find((w) => rest.startsWith(w.logicalName))
    if (w) {
      parts.push(w.physicalName)
      rest = rest.slice(w.logicalName.length)
    } else {
      rest = rest.slice(1) // 사전에 없는 글자는 건너뜀
    }
  }
  return parts.join('_').toUpperCase()
}
