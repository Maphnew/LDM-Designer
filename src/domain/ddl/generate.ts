// PhysicalTable[] → CREATE TABLE DDL 문자열 (선택된 dialect 기준)
import type { PhysicalTable } from '@/domain/types'
import type { Dialect } from './dialect'

function escapeStr(s: string): string {
  return s.replace(/'/g, "''")
}

function columnLine(
  col: PhysicalTable['columns'][number],
  dialect: Dialect,
): string {
  const parts = [dialect.quoteIdent(col.columnName), col.dataType]
  if (col.defaultValue != null && col.defaultValue !== '') {
    parts.push(`DEFAULT ${col.defaultValue}`)
  }
  if (!col.nullable) parts.push('NOT NULL')
  return '  ' + parts.join(' ')
}

function constraintLine(
  c: PhysicalTable['constraints'][number],
  dialect: Dialect,
): string {
  const cols = c.columns.map((n) => dialect.quoteIdent(n)).join(', ')
  if (c.kind === 'PK') {
    return `  CONSTRAINT ${dialect.quoteIdent(c.name)} PRIMARY KEY (${cols})`
  }
  const refCols = (c.refColumns ?? []).map((n) => dialect.quoteIdent(n)).join(', ')
  return (
    `  CONSTRAINT ${dialect.quoteIdent(c.name)} FOREIGN KEY (${cols}) ` +
    `REFERENCES ${dialect.quoteIdent(c.refTable ?? '')} (${refCols})`
  )
}

export function generateTableDDL(table: PhysicalTable, dialect: Dialect): string {
  const lines: string[] = []
  const body = [
    ...table.columns.map((c) => columnLine(c, dialect)),
    ...table.constraints.map((c) => constraintLine(c, dialect)),
  ].join(',\n')

  lines.push(`CREATE TABLE ${dialect.quoteIdent(table.tableName)} (\n${body}\n);`)

  // 코멘트 (Oracle/PostgreSQL 공통 COMMENT ON 문법)
  const tbl = dialect.quoteIdent(table.tableName)
  if (table.comment) {
    lines.push(`COMMENT ON TABLE ${tbl} IS '${escapeStr(table.comment)}';`)
  }
  for (const col of table.columns) {
    if (col.comment) {
      lines.push(
        `COMMENT ON COLUMN ${tbl}.${dialect.quoteIdent(col.columnName)} IS '${escapeStr(
          col.comment,
        )}';`,
      )
    }
  }
  return lines.join('\n')
}

export function generateDDL(tables: PhysicalTable[], dialect: Dialect): string {
  if (tables.length === 0) return '-- 엔터티가 없습니다.'
  const header = `-- ${dialect.label} DDL (LDM Designer 생성)\n`
  return header + '\n' + tables.map((t) => generateTableDDL(t, dialect)).join('\n\n')
}
