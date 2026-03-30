'use client'

import { useState, useEffect } from 'react'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Plus, Zap } from 'lucide-react'
import { QuickCapture } from '@/components/modals/QuickCapture'

export function SiteHeader() {
  const [captureOpen, setCaptureOpen] = useState(false)

  // Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setCaptureOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <>
      <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear">
        <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
          <span className="text-sm font-medium text-muted-foreground font-mono">Cortex OS</span>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setCaptureOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-green-500 hover:bg-green-400 text-black transition-colors"
              title="Quick Capture (Ctrl+K)"
            >
              <Plus size={13} />
              <span>Capture</span>
              <span className="opacity-60 font-mono text-[10px] hidden sm:inline">⌘K</span>
            </button>
          </div>
        </div>
      </header>

      <QuickCapture
        open={captureOpen}
        onClose={() => setCaptureOpen(false)}
        onSuccess={() => setCaptureOpen(false)}
      />
    </>
  )
}
