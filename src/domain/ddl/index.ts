import type { Dialect, DialectId } from './dialect'
import { oracle } from './oracle'
import { postgres } from './postgres'

export const DIALECTS: Record<DialectId, Dialect> = { oracle, postgres }
export const DIALECT_LIST: Dialect[] = [oracle, postgres]

export type { Dialect, DialectId } from './dialect'
