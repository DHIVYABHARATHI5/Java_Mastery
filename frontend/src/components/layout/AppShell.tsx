import { useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Coffee, Flame, Menu, X } from 'lucide-react'
import clsx from 'clsx'
import { useProgress } from '../../store/progress'
import { streak } from '../../lib/analytics'

const NAV = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/syllabus', label: 'Syllabus' },
  { to: '/animations', label: 'Visual Lab' },
  { to: '/playground', label: 'Playground' },
  { to: '/quiz', label: 'MCQ Tests' },
  { to: '/practice', label: 'Coding Practice' },
  { to: '/interview', label: 'Interview Prep' },
  { to: '/progress', label: 'Progress' },
]

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { state } = useProgress()
  const days = streak(state.studyDays)
  const { pathname } = useLocation()
  const fullWidth = pathname.startsWith('/topic/')

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-6 px-4 lg:px-6">
          <Link to="/" className="flex items-center gap-2 font-extrabold text-ink-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-red-500 text-white"><Coffee size={20} /></span>
            <span className="text-lg">Java<span className="text-brand-500">Mastery</span></span>
          </Link>
          <nav className="hidden flex-1 items-center gap-1 xl:flex">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => clsx('rounded-lg px-3 py-2 text-sm font-medium transition', isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-ink-900')}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-600" title="Daily learning streak">
              <Flame size={16} /> {days} day{days === 1 ? '' : 's'}
            </div>
            <button className="rounded-lg p-2 hover:bg-slate-100 xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="grid gap-1 border-t border-slate-200 bg-white p-3 xl:hidden">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)} className={({ isActive }) => clsx('rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-700')}>
                {n.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main className={clsx('mx-auto', fullWidth ? 'max-w-[1600px]' : 'max-w-7xl px-4 py-8 lg:px-6')}>{children}</main>
      {!fullWidth && (
        <footer className="mt-16 border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
          JavaMastery — learn Java from zero to interview-ready. Progress is saved in this browser.
        </footer>
      )}
    </div>
  )
}
