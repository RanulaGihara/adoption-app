"use client"

import { useEffect } from "react"
import { useLiveGraph } from "@/lib/live-graph-context"

export function LiveGraphDebugPanel() {
  const { payload } = useLiveGraph()

  useEffect(() => {
    // eslint-disable-next-line no-console
    console.log("[live-graph]", payload)
  }, [payload])

  return (
    <div className="mt-8 rounded border border-border bg-card p-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-semibold text-foreground">
          Live graph payload
        </div>
        <div className="font-mono text-xs text-muted-foreground">
          {payload.updatedAt}
        </div>
      </div>
      <pre className="max-h-80 overflow-auto rounded bg-muted p-3 font-mono text-xs text-foreground">
        {JSON.stringify(payload, null, 2)}
      </pre>
    </div>
  )
}

