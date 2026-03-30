import { Checklist } from "@/components/checklist";

export default function PercolatorPage() {
  return (
    <div>
      <p className="text-xs font-mono text-muted-foreground mb-1 tracking-widest uppercase">// Percolator</p>
      <h1 className="text-2xl font-semibold mb-4">Ideas</h1>
      <div className="text-sm text-muted-foreground font-mono">Kanban coming soon.</div>
      <div className="grid grid-cols-2">
        <Checklist />
      </div>
    </div>
  )
}
