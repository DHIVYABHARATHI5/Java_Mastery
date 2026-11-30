import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { CheckCircle2, ChevronRight, Circle, CircleDot, Search, Sparkles } from 'lucide-react'
import clsx from 'clsx'
import { MODULES } from '../../content/syllabus'
import { LESSONS } from '../../content/lessons'
import { useProgress } from '../../store/progress'

export function SyllabusSidebar({ activeSlug }: { activeSlug?: string }) {
  const { state } = useProgress()
  const activeModule = MODULES.find((m) => m.topics.some((t) => t.slug === activeSlug))?.number
  const [openMods, setOpenMods] = useState<Set<number>>(new Set(activeModule ? [activeModule] : [1]))
  const [q, setQ] = useState('')
  const toggle = (n: number) => setOpenMods((s) => { const c = new Set(s); if (c.has(n)) c.delete(n); else c.add(n); return c })

  const query = q.trim().toLowerCase()

  return (
    <div className="flex h-full flex-col">
      <div className="p-3">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <Search size={15} className="text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search topics..." className="w-full bg-transparent text-sm outline-none" />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-2 pb-6">
        {MODULES.map((m) => {
          const topics = query ? m.topics.filter((t) => t.title.toLowerCase().includes(query)) : m.topics
          if (query && topics.length === 0) return null
          const done = m.topics.filter((t) => state.topics[t.slug]?.status === 'COMPLETED').length
          const isOpen = query ? true : openMods.has(m.number)
          return (
            <div key={m.number} className="mb-1">
              <button onClick={() => toggle(m.number)} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-slate-100">
                <ChevronRight size={15} className={clsx('shrink-0 text-slate-400 transition', isOpen && 'rotate-90')} />
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[11px] font-bold text-slate-600">{m.number}</span>
                <span className="flex-1 text-[13px] font-semibold leading-tight text-ink-800">{m.title}</span>
                <span className="text-[11px] text-slate-400">{done}/{m.topics.length}</span>
              </button>
              {isOpen && (
                <ul className="ml-5 border-l border-slate-200 pl-2">
                  {topics.map((t) => {
                    const st = state.topics[t.slug]?.status
                    return (
                      <li key={t.slug}>
                        <NavLink
                          to={`/topic/${t.slug}`}
                          className={({ isActive }) => clsx('flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px]', isActive ? 'bg-brand-50 font-semibold text-brand-700' : 'text-slate-600 hover:bg-slate-50')}
                        >
                          {st === 'COMPLETED' ? <CheckCircle2 size={14} className="shrink-0 text-emerald-500" /> : st === 'IN_PROGRESS' ? <CircleDot size={14} className="shrink-0 text-amber-500" /> : <Circle size={14} className="shrink-0 text-slate-300" />}
                          <span className="flex-1">{t.title}</span>
                          {LESSONS[t.slug] && <Sparkles size={12} className="shrink-0 text-brand-400" aria-label="Full lesson available" />}
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
