import type { Dialect } from './dialect'
import { quoteIfNeeded } from './dialect'

export const postgres: Dialect = {
  id: 'postgres',
  label: 'PostgreSQL',
  quoteIdent: (name) => quoteIfNeeded(name, '"'),
  mapType: (domain) => domain?.postgresType || 'VARCHAR(50)',
}
