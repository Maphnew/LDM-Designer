import type { Dialect } from './dialect'
import { quoteIfNeeded } from './dialect'

export const oracle: Dialect = {
  id: 'oracle',
  label: 'Oracle',
  quoteIdent: (name) => quoteIfNeeded(name, '"'),
  mapType: (domain) => domain?.oracleType || 'VARCHAR2(50)',
}
