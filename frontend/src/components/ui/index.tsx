import type { ReactNode } from 'react'
import { BookOpen, Boxes, Briefcase, Code2, Coffee, Cpu, Database, Globe, GraduationCap, Leaf, Library, Network, Rocket, Server, ShieldAlert, Table, Type, Zap, type LucideIcon } from 'lucide-react'
import clsx from 'clsx'

const ICONS: Record<string, LucideIcon> = { BookOpen, Boxes, Briefcase, Code2, Coffee, Cpu, Database, Globe, GraduationCap, Leaf, Library, Network, Rocket, Server, ShieldAlert, Table, Type, Zap }

export function ModuleIcon({ name, size = 18, className }: { name: string; size?: number; className?: string }) {
  const Icon = ICONS[name] ?? BookOpen
  return <Icon size={size} className={className} />
}

export function ProgressBar({ value, className, color = 'bg-brand-500' }: { value: number; className?: string; color?: string }) {
  return (
    <div className={clsx('h-2 w-full overflow-hidden rounded-full bg-slate-100', className)}>
      <div className={clsx('h-full rounded-full transition-all duration-500', color)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function StatCard({ icon, label, value, sub, accent = 'text-brand-600 bg-brand-50' }: { icon: ReactNode; label: string; value: ReactNode; sub?: ReactNode; accent?: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-3">
        <div className={clsx('flex h-10 w-10 items-center justify-center rounded-xl', accent)}>{icon}</div>
        <div className="text-sm font-medium text-slate-500">{label}</div>
      </div>
      <div className="mt-3 text-3xl font-extrabold text-ink-900">{value}</div>
      {sub && <div className="mt-1 text-xs text-slate-500">{sub}</div>}
    </div>
  )
}

const LEVEL_STYLE: Record<string, string> = {
  BEGINNER: 'bg-emerald-50 text-emerald-700',
  INTERMEDIATE: 'bg-sky-50 text-sky-700',
  ADVANCED: 'bg-violet-50 text-violet-700',
  BASIC: 'bg-emerald-50 text-emerald-700',
  INTERVIEW: 'bg-rose-50 text-rose-700',
  Easy: 'bg-emerald-50 text-emerald-700',
  Medium: 'bg-amber-50 text-amber-700',
  Hard: 'bg-rose-50 text-rose-700',
}
export function LevelBadge({ level }: { level: string }) {
  return <span className={clsx('chip', LEVEL_STYLE[level] ?? 'bg-slate-100 text-slate-600')}>{level.charAt(0) + level.slice(1).toLowerCase()}</span>
}

export function PageHeader({ title, subtitle, icon, actions }: { title: string; subtitle?: string; icon?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight text-ink-900">
          {icon && <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 text-white">{icon}</span>}
          {title}
        </h1>
        {subtitle && <p className="mt-2 max-w-2xl text-slate-600">{subtitle}</p>}
      </div>
      {actions}
    </div>
  )
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-3 text-slate-300">{icon}</div>
      <div className="font-semibold text-ink-900">{title}</div>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
