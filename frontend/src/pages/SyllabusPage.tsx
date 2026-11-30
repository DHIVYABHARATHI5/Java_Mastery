import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, ChevronDown, Circle, CircleDot, ListTree, Sparkles } from 'lucide-react'
import clsx from 'clsx'
import { MODULES, TOTAL_TOPICS } from '../content/syllabus'
import { LESSONS } from '../content/lessons'
import { useProgress } from '../store/progress'
import { LevelBadge, ModuleIcon, PageHeader, ProgressBar } from '../components/ui'

export default function SyllabusPage() {
  const { state } = useProgress()
  const [open, setOpen] = useState<number | null>(1)
  const [level, setLevel] = useState<string>('ALL')
  const mods = MODULES.filter((m) => level === 'ALL' || m.level === level)

  return (
    <div>
      <PageHeader
        icon={<ListTree />}
        title="Complete Java Syllabus"
        subtitle={`${MODULES.length} modules · ${TOTAL_TOPICS} topics · from absolute beginner to microservices and interviews. Topics with a ✦ have a full lesson available now.`}
        actions={
          <div className="flex gap-1 rounded-lg bg-white p-1 shadow-sm">
            {['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map((l) => (
              <button key={l} onClick={() => setLevel(l)} className={clsx('rounded-md px-3 py-1.5 text-xs font-semibold', level === l ? 'bg-brand-500 text-white' : 'text-slate-600 hover:bg-slate-100')}>{l === 'ALL' ? 'All' : l.charAt(0) + l.slice(1).toLowerCase()}</button>
            ))}
          </div>
        }
      />
      <div className="space-y-3">
        {mods.map((m) => {
          const done = m.topics.filter((t) => state.topics[t.slug]?.status === 'COMPLETED').length
          const isOpen = open === m.number
          return (
            <div key={m.number} className="card overflow-hidden">
              <button onClick={() => setOpen(isOpen ? null : m.number)} className="flex w-full items-center gap-4 p-5 text-left hover:bg-slate-50">
                <div className={clsx('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', isOpen ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600')}><ModuleIcon name={m.icon} size={22} /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">MODULE {m.number}</span>
                    <LevelBadge level={m.level} />
                  </div>
                  <div className="text-lg font-bold text-ink-900">{m.title}</div>
                  <div className="text-sm text-slate-500">{m.description}</div>
                </div>
                <div className="hidden w-40 shrink-0 sm:block">
                  <div className="mb-1 text-right text-xs text-slate-500">{done}/{m.topics.length} done</div>
                  <ProgressBar value={(done / m.topics.length) * 100} />
                </div>
                <ChevronDown className={clsx('shrink-0 text-slate-400 transition', isOpen && 'rotate-180')} />
              </button>
              {isOpen && (
                <div className="grid gap-1 border-t border-slate-100 p-3 sm:grid-cols-2 lg:grid-cols-3">
                  {m.topics.map((t) => {
                    const st = state.topics[t.slug]?.status
                    return (
                      <Link key={t.slug} to={`/topic/${t.slug}`} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700">
                        {st === 'COMPLETED' ? <CheckCircle2 size={16} className="text-emerald-500" /> : st === 'IN_PROGRESS' ? <CircleDot size={16} className="text-amber-500" /> : <Circle size={16} className="text-slate-300" />}
                        <span className="text-xs text-slate-400">{t.position}.</span>
                        <span className="flex-1">{t.title}</span>
                        {LESSONS[t.slug] && <Sparkles size={14} className="text-brand-500" />}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
