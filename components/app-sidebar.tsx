'use client'

import * as React from 'react'
import { useState, useEffect, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import {
  IconDashboard, IconBulb, IconTrash, IconPlus,
  IconChevronDown, IconChevronRight, IconCircleDot,
  IconRefresh, IconLoader2,
} from '@tabler/icons-react'
import { createClient } from '@/lib/supabase/client'
import { getProjects, createProject } from '@/lib/data/projects'
import type { Project } from '@/types/supabase'
import { NavUser } from '@/components/nav-user'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarGroup, SidebarGroupLabel, SidebarGroupContent,
} from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

interface UserData {
  name: string
  email: string
  avatar: string
}

interface NavItem {
  title: string
  url: string
  icon: React.ElementType
}

const NAV_MAIN: NavItem[] = [
  { title: 'Ground Control', url: '/', icon: IconDashboard },
  { title: 'Recurring Tasks', url: '/recurring-tasks', icon: IconRefresh },
  { title: 'Percolator', url: '/percolator', icon: IconBulb },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [projects, setProjects] = useState<Project[]>([])
  const [projectsLoaded, setProjectsLoaded] = useState(false)
  const [user, setUser] = useState<UserData | null>(null)
  const [projectsOpen, setProjectsOpen] = useState(true)
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [saving, setSaving] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  const loadProjects = useCallback(async () => {
    try {
      const p = await getProjects()
      setProjects(p)
      setProjectsLoaded(true)
    } catch { setProjectsLoaded(true) }
  }, [])

  useEffect(() => {
    loadProjects()

    // Load user
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser({
          name: user.user_metadata?.display_name || user.email?.split('@')[0] || 'Operator',
          email: user.email ?? '',
          avatar: user.user_metadata?.avatar_url ?? '',
        })
      }
    })
  }, [loadProjects])

  async function handleAddProject(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim() || saving) return
    setSaving(true)
    try {
      const project = await createProject({ name: newName.trim() })
      setProjects(prev => [project, ...prev])
      setNewName('')
      setAdding(false)
      router.push(`/projects/${project.id}`)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild className="data-[slot=sidebar-menu-button]:p-1.5!">
              <a href="/">
                <IconCircleDot className="size-5! text-green-400" />
                <span className="text-base font-semibold tracking-tight">Cortex OS</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {/* Main nav */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_MAIN.map(item => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url}
                  >
                    <a href={item.url} className="flex items-center gap-2">
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Projects */}
        <SidebarGroup>
          <SidebarGroupLabel
            className="flex items-center justify-between cursor-pointer select-none"
            onClick={() => setProjectsOpen(o => !o)}
          >
            <span className="flex items-center gap-1">
              {projectsOpen ? <IconChevronDown className="size-3" /> : <IconChevronRight className="size-3" />}
              Projects
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); setAdding(true); setProjectsOpen(true) }}
              className="p-0.5 rounded hover:bg-sidebar-accent transition-colors"
              title="Add project"
            >
              <IconPlus className="size-3.5" />
            </button>
          </SidebarGroupLabel>

          {projectsOpen && (
            <SidebarGroupContent>
              <SidebarMenu>
                {/* Add project inline form */}
                {adding && (
                  <SidebarMenuItem>
                    <form onSubmit={handleAddProject} className="px-2 py-1">
                      <input
                        autoFocus
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Escape') { setAdding(false); setNewName('') }}}
                        placeholder="Project name..."
                        className="w-full bg-sidebar-accent border border-sidebar-border rounded px-2 py-1 text-xs text-sidebar-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-green-500"
                      />
                      <div className="flex gap-1 mt-1">
                        <button
                          type="submit"
                          disabled={!newName.trim() || saving}
                          className="flex-1 text-xs py-0.5 rounded bg-green-500 text-black font-medium disabled:opacity-50"
                        >
                          {saving ? <IconLoader2 className="size-3 animate-spin mx-auto" /> : 'Add'}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setAdding(false); setNewName('') }}
                          className="flex-1 text-xs py-0.5 rounded border border-sidebar-border text-muted-foreground"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </SidebarMenuItem>
                )}

                {projectsLoaded && projects.length === 0 && !adding && (
                  <div className="px-3 py-2 text-xs text-muted-foreground">
                    Click + to add a project
                  </div>
                )}

                {projects.map(project => (
                  <SidebarMenuItem key={project.id}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === `/projects/${project.id}`}
                    >
                      <a href={`/projects/${project.id}`} className="flex items-center gap-2">
                        <div
                          className="size-2 rounded-full shrink-0"
                          style={{ background: project.color }}
                        />
                        <span className="truncate">{project.name}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          )}
        </SidebarGroup>

        {/* Secondary */}
        <SidebarGroup className="mt-auto border-t border-sidebar-border pt-2">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/trash'}>
                  <a href="/trash" className="flex items-center gap-2 text-muted-foreground">
                    <IconTrash className="size-4" />
                    <span>Trash</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        {user && <NavUser user={user} />}
      </SidebarFooter>
    </Sidebar>
  )
}
