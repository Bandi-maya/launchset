import { ArrowLeft } from 'lucide-react'
import { Button } from '../ui/ui'

export function NotFound({ path, onHome, onBack }: { path: string; onHome: () => void; onBack: () => void }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#f5f5f7]">
      <div className="mx-auto flex w-full max-w-[560px] flex-1 flex-col justify-center px-5 py-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#64748b]">404</p>
        <h1 className="mt-2 text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#0f172a]">
          Page not found.
        </h1>
        <p className="mt-2.5 text-[13px] leading-[1.6] text-[#64748b]">
          The page you’re looking for doesn’t exist or has been moved.
          {path ? <span className="mt-1 block font-mono text-[11px] text-[#94a3b8]">#{path}</span> : null}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Button variant="primary" onClick={onHome}>
            Go to projects
          </Button>
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft size={14} aria-hidden />
            Go back
          </Button>
        </div>
      </div>
    </div>
  )
}
