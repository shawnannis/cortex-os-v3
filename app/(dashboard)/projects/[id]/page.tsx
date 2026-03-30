'use client'

import { useState, useEffect, use } from 'react'
import { getProjectById } from '@/lib/data/projects'
import { getProjectTasks, createProjectTask, softDeleteTask, updateTask } from '@/lib/data/tasks'
import type { Project, Task } from '@/types/supabase'
import { ProjectKanban } from '@/components/kanban/ProjectKanban'

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [p, t] = await Promise.all([getProjectById(id), getProjectTasks(id)])
      setProject(p)
      setTasks(t)
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <span className="font-mono text-sm text-muted-foreground animate-pulse">Loading...</span>
    </div>
  )

  if (!project) return (
    <div className="font-mono text-sm text-muted-foreground">Project not found.</div>
  )

  return (
    <div className="h-full flex flex-col">
      <div className="mb-4 flex items-center gap-3">
        <div className="size-3 rounded-full" style={{ background: project.color }} />
        <div>
          <h1 className="text-xl font-semibold">{project.name}</h1>
          {project.description && (
            <p className="text-sm text-muted-foreground mt-0.5">{project.description}</p>
          )}
        </div>
      </div>
      <ProjectKanban
        project={project}
        tasks={tasks}
        onTasksChange={setTasks}
      />
    </div>
  )
}
