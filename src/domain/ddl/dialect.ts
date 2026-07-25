// DB dialect 추상화: 식별자 인용 규칙 + 도메인→물리 타입 매핑
import type { StandardDomain } from '@/domain/types'

export type DialectId = 'oracle' | 'postgres'

export interface Dialect {
  id: DialectId
  label: string
  /** 식별자를 필요 시 인용. 유효한 식별자는 그대로, 아니면 인용부호로 감쌈 */
  quoteIdent(name: string): string
  /** 표준도메인(없으면 undefined)을 dialect별 타입 문자열로 매핑 */
  mapType(domain: StandardDomain | undefined): string
}

const VALID_IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/

/** 유효 식별자가 아니면(한글·특수문자·예약어 위험) 지정 인용부호로 감싼다 */
export function quoteIfNeeded(name: string, quote = '"'): string {
  const n = (name ?? '').trim()
  if (VALID_IDENT.test(n)) return n
  // 인용부호 내부의 같은 문자는 이스케이프(중복)
  return quote + n.replace(new RegExp(quote, 'g'), quote + quote) + quote
}
