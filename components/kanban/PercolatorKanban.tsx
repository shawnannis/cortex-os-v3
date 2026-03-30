'use client'

import { useState, DragEvent, FormEvent } from 'react'
import { motion } from 'motion/react'
import type { Project, Task, TaskStatus } from '@/types/supabase'
import { createProjectTask, softDeleteTask, updateTask, reorderTasks } from '@/lib/data/tasks'
import { recalculateProgress } from '@/lib/data/projects'
import { cn } from '@/lib/utils'
import { Plus, Trash2, GripVertical } from 'lucide-react'

// ----------------------------------------------------------------
// Column definitions — each maps to a TaskStatus
// ----------------------------------------------------------------
const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'todo',        label: 'Not Started', color: '#878787' },
  { id: 'in_progress', label: 'In Progress',  color: '#4de048' },
  { id: 'blocked',     label: 'Backburner',   color: '#ffb040' },
  { id: 'done',        label: 'Completed',    color: '#3b82f6' },
]

interface PercolatorKanbanProps {
  project: Project
  tasks: Task[]
  onTasksChange: (tasks: Task[]) => void
}

// ----------------------------------------------------------------
// Drop Indicator
// ----------------------------------------------------------------
function DropIndicator({ beforeId, column }: { beforeId: string | null; column: TaskStatus }) {
  return (
    <div
      data-before={beforeId ?? '-1'}
      data-column={column}
      className="h-0.5 w-full rounded-full bg-green-400 opacity-0 transition-opacity my-0.5"
    />
  )
}

// ----------------------------------------------------------------
// Task Card
// ----------------------------------------------------------------
function TaskCard({
  task,
  handleDragStart,
  onDelete,
  onStatusChange,
}: {
  task: Task
  handleDragStart: (e: DragEvent, task: Task) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: TaskStatus) => void
}) {
  const [showMenu, setShowMenu] = useState(false)

  return (
    <>
      <DropIndicator beforeId={task.id} column={task.status as TaskStatus} />
      <motion.div
        layout
        layoutId={task.id}
        draggable
        onDragStart={e => handleDragStart(e, task)}
        className={cn(
          'group relative rounded-md border bg-card p-3 text-sm cursor-grab active:cursor-grabbing',
          'hover:border-green-500/30 transition-colors'
        )}
      >
        {/* Priority bar */}
        <div
          className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full"
          style={{
            background: task.priority === 'critical' ? '#ff3c5c'
              : task.priority === 'high' ? '#ffb040'
              : task.priority === 'medium' ? '#4de048'
              : '#333',
          }}
        />

        <div className="flex items-start gap-2 pl-2">
          <GripVertical size={12} className="mt-0.5 text-muted-foreground opacity-0 group-hover:opacity-100 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className={cn('text-sm leading-snug', task.status === 'done' && 'line-through text-muted-foreground')}>
              {task.title}
            </p>
            {task.notes && (
              <p className="text-xs text-muted-foreground mt-1 truncate">{task.notes}</p>
            )}
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className="text-[10px] font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                {task.category}
              </span>
              {task.estimated_minutes && (
                <span className="text-[10px] font-mono text-muted-foreground">
                  ⏱ {task.estimated_minutes < 60 ? `${task.estimated_minutes}m` : `${task.estimated_minutes / 60}h`}
                </span>
              )}
              {task.progress > 0 && task.status !== 'done' && (
                <span className="text-[10px] font-mono text-green-400">{task.progress}%</span>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            {/* Move to column */}
            <div className="relative">
              <button
                onClick={() => setShowMenu(m => !m)}
                className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-[10px] font-mono border border-border"
                title="Move to..."
              >
                ↕
              </button>
              {showMenu && (
                <div className="absolute right-0 top-full mt-1 z-50 rounded-md border border-border bg-popover shadow-lg overflow-hidden min-w-32.5">
                  {COLUMNS.filter(c => c.id !== task.status).map(col => (
                    <button
                      key={col.id}
                      onClick={() => { onStatusChange(task.id, col.id); setShowMenu(false) }}
                      className="w-full text-left px-3 py-1.5 text-xs hover:bg-muted transition-colors"
                      style={{ color: col.color }}
                    >
                      → {col.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => onDelete(task.id)}
              className="p-1 rounded text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-colors"
            >
              <Trash2 size={11} />
            </button>
          </div>
        </div>
      </motion.div>
    </>
  )
}

// ----------------------------------------------------------------
// Add Card inline form
// ----------------------------------------------------------------
function AddCard({ column, projectId, onAdd }: {
  column: TaskStatus
  projectId: string
  onAdd: (task: Task) => void
}) {
  const [adding, setAdding] = useState(false)
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim() || saving) return
    setSaving(true)
    try {
      const task = await createProjectTask({
        title: text.trim(),
        project_id: projectId,
        status: column,
      })
      onAdd(task)
      setText('')
      setAdding(false)
    } catch (err) { console.error(err) }
    finally { setSaving(false) }
  }

  if (!adding) return (
    <motion.button
      layout
      onClick={() => setAdding(true)}
      className="flex w-full items-center gap-1.5 px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted"
    >
      <Plus size={12} />
      Add task
    </motion.button>
  )

  return (
    <motion.form layout onSubmit={handleSubmit} className="mt-1">
      <textarea
        autoFocus
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e) }
          if (e.key === 'Escape') { setAdding(false); setText('') }
        }}
        placeholder="Task title..."
        rows={2}
        className="w-full rounded-md border border-green-500/40 bg-green-500/5 p-2 text-sm text-foreground placeholder-muted-foreground focus:outline-none resize-none"
      />
      <div className="flex gap-1.5 mt-1">
        <button
          type="submit"
          disabled={!text.trim() || saving}
          className="flex-1 py-1 text-xs font-medium rounded-md bg-green-500 text-black disabled:opacity-50 hover:bg-green-400 transition-colors"
        >
          {saving ? '...' : 'Add'}
        </button>
        <button
          type="button"
          onClick={() => { setAdding(false); setText('') }}
          className="flex-1 py-1 text-xs rounded-md border border-border text-muted-foreground hover:text-foreground transition-colors"
        >
          Cancel
        </button>
      </div>
    </motion.form>
  )
}

// ----------------------------------------------------------------
// Column
// ----------------------------------------------------------------
function KanbanColumn({
  column,
  tasks,
  projectId,
  onTasksChange,
  onDelete,
  onStatusChange,
}: {
  column: typeof COLUMNS[number]
  tasks: Task[]
  projectId: string
  onTasksChange: (updated: Task[]) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: TaskStatus) => void
}) {
  const [active, setActive] = useState(false)
  const filtered = tasks.filter(t => t.status === column.id)

  function handleDragStart(e: DragEvent, task: Task) {
    e.dataTransfer.setData('taskId', task.id)
    e.dataTransfer.setData('fromColumn', task.status)
  }

  function getIndicators(): HTMLElement[] {
    return Array.from(document.querySelectorAll(`[data-column="${column.id}"]`) as unknown as HTMLElement[])
  }

  function getNearestIndicator(e: DragEvent, indicators: HTMLElement[]) {
    const OFFSET = 50
    return indicators.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect()
        const offset = e.clientY - (box.top + OFFSET)
        if (offset < 0 && offset > closest.offset) return { offset, element: child }
        return closest
      },
      { offset: Number.NEGATIVE_INFINITY, element: indicators[indicators.length - 1] }
    )
  }

  function highlightIndicator(e: DragEvent) {
    const indicators = getIndicators()
    indicators.forEach(i => { i.style.opacity = '0' })
    const { element } = getNearestIndicator(e, indicators)
    element.style.opacity = '1'
  }

  function clearHighlights() {
    getIndicators().forEach(i => { i.style.opacity = '0' })
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault()
    highlightIndicator(e)
    setActive(true)
  }

  function handleDragLeave() {
    clearHighlights()
    setActive(false)
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    clearHighlights()
    setActive(false)

    const taskId = e.dataTransfer.getData('taskId')
    const indicators = getIndicators()
    const { element } = getNearestIndicator(e, indicators)
    const before = element.dataset.before ?? '-1'

    if (before === taskId) return

    // Move task to this column
    let allTasks = [...tasks]
    const movingTask = allTasks.find(t => t.id === taskId)
    if (!movingTask) return

    const updatedTask = { ...movingTask, status: column.id as TaskStatus }
    allTasks = allTasks.filter(t => t.id !== taskId)

    // Insert at position
    const columnTasks = allTasks.filter(t => t.status === column.id)
    const otherTasks = allTasks.filter(t => t.status !== column.id)

    if (before === '-1') {
      columnTasks.push(updatedTask)
    } else {
      const idx = columnTasks.findIndex(t => t.id === before)
      columnTasks.splice(idx, 0, updatedTask)
    }

    const reordered = [...otherTasks, ...columnTasks]
    onTasksChange(reordered)

    // Persist
    updateTask(taskId, { status: column.id as TaskStatus }).catch(console.error)
    reorderTasks(columnTasks.map(t => t.id)).catch(console.error)
  }

  return (
    <div className="flex flex-col min-w-0">
      {/* Column header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="size-2 rounded-full" style={{ background: column.color }} />
          <h3 className="text-sm font-medium" style={{ color: column.color }}>{column.label}</h3>
        </div>
        <span className="text-xs text-muted-foreground font-mono tabular-nums">
          {filtered.length}
        </span>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'flex-1 rounded-lg p-2 transition-colors min-h-50',
          active ? 'bg-green-500/5 border border-green-500/20' : 'border border-transparent'
        )}
      >
        {filtered.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            handleDragStart={handleDragStart}
            onDelete={onDelete}
            onStatusChange={onStatusChange}
          />
        ))}
        <DropIndicator beforeId={null} column={column.id} />
        <AddCard column={column.id} projectId={projectId} onAdd={task => onTasksChange([...tasks, task])} />
      </div>
    </div>
  )
}

// ----------------------------------------------------------------
// Main ProjectKanban
// ----------------------------------------------------------------
export function ProjectKanban({ project, tasks, onTasksChange }: PercolatorKanbanProps) {
  async function handleDelete(id: string) {
    await softDeleteTask(id)
    onTasksChange(tasks.filter(t => t.id !== id))
    recalculateProgress(project.id).catch(console.error)
  }

  async function handleStatusChange(id: string, status: TaskStatus) {
    await updateTask(id, { status })
    onTasksChange(tasks.map(t => t.id === id ? { ...t, status } : t))
    recalculateProgress(project.id).catch(console.error)
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 h-full">
      {COLUMNS.map(col => (
        <KanbanColumn
          key={col.id}
          column={col}
          tasks={tasks}
          projectId={project.id}
          onTasksChange={onTasksChange}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      ))}
    </div>
  )
}
