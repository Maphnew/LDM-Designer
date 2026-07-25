// 검증 패널: 물리 생성 전 표준 준수/무결성 이슈 목록
import { useMemo } from 'react'
import { AlertTriangle, XCircle, CheckCircle2 } from 'lucide-react'
import { useProjectStore } from '@/store/ProjectStore'
import { summarize, validateProject } from '@/domain/validate'

export default function ValidateView() {
  const { current } = useProjectStore()
  const issues = useMemo(() => (current ? validateProject(current) : []), [current])

  if (!current) {
    return (
      <div className="p-8 text-center text-gray-500">
        먼저 <span className="font-medium">프로젝트</span>를 선택하거나 생성하세요.
      </div>
    )
  }

  const { errors, warnings } = summarize(issues)

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="flex items-center gap-4 border-b border-gray-200 p-3">
        <span className="text-sm font-medium text-gray-700">검증 결과</span>
        <span className="flex items-center gap-1 text-sm text-red-600">
          <XCircle className="h-4 w-4" /> 오류 {errors}
        </span>
        <span className="flex items-center gap-1 text-sm text-amber-600">
          <AlertTriangle className="h-4 w-4" /> 경고 {warnings}
        </span>
      </div>

      {issues.length === 0 ? (
        <div className="flex flex-col items-center gap-2 p-12 text-center">
          <CheckCircle2 className="h-8 w-8 text-green-500" />
          <p className="text-sm text-gray-600">문제가 발견되지 않았습니다. DDL 생성 준비 완료.</p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100">
          {issues.map((i, idx) => (
            <li key={idx} className="flex items-start gap-3 px-4 py-2.5">
              {i.severity === 'error' ? (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              )}
              <div className="min-w-0">
                <p className="text-sm text-gray-800">{i.message}</p>
                <p className="text-xs text-gray-400">
                  {i.location && <span>{i.location} · </span>}
                  <span className="font-mono">{i.code}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
