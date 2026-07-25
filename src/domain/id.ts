// 브라우저 crypto 기반 ID 생성. randomUUID 미지원 환경 대비 fallback 포함.
export function uid(): string {
  const c = globalThis.crypto
  if (c && typeof c.randomUUID === 'function') return c.randomUUID()
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)
}
