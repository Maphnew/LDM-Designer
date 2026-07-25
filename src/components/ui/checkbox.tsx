import * as React from "react"

import { cn } from "@/lib/utils"

// 라디오/외부 의존성 없이 네이티브 checkbox를 shadcn 톤으로 감싼 경량 컴포넌트
function Checkbox({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type="checkbox"
      data-slot="checkbox"
      className={cn(
        "size-4 shrink-0 cursor-pointer rounded border-input accent-blue-600 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Checkbox }
