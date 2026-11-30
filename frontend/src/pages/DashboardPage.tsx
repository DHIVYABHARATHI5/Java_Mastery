import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Bookmark, CheckCircle2, Clock, Flame, LayoutDashboard, Target, TrendingDown, TrendingUp, Sparkles } from 'lucide-react'
import { useProgress } from '../store/progress'
import { continueTopic, recommendedNext, summary } from '../lib/analytics'
import { getModule, getTopic, MODULES } from '../content/syllabus'
import { EmptyState, PageHeader, ProgressBar, StatCard } from '../components/ui'
import { dailyChallenge } from '../content/practice'

export default function DashboardPage() {
  const { state } = useProgress()
  const s = summary(state)
  const cont = continueTopic(state)
  const rec = recommendedNext(state)
  const daily = dailyChallenge()

  return (
    <div>
      <PageHeader icon={<LayoutDashboard />} title="Learning Dashboard" subtitle="Your progress, strengths and what to learn next." />

      <div className="card mb-8 flex flex-col gap-4 bg-gradient-to-r from-ink-900 to-ink-800 p-6 text-white md:flex-row md:items-center">
        <div className="flex-1">
          <div className="text-sm text-slate-300">{state.recent.length ? 'Continue where you left off' : 'Start your journey'}</div>
          <div className="mt-1 text-2xl font-bold">{cont.title}</div>
          <div className="text-sm text-slate-400">Module {cont.moduleNumber}: {getModule(cont.moduleNumber).title}</div>
        </div>
        <Link to={`/topic/${cont.slug}`} className="btn-primary px-6 py-3">Continue learning <ArrowRight size={18} /></Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<BookOpen size={20} />} label="Total topics" value={s.total} sub={`${MODULES.length} modules`} />
        <StatCard icon={<CheckCircle2 size={20} />} label="Completed" value={s.completed} sub={`${s.inProgress} in progress`} accent="text-emerald-600 bg-emerald-50" />
        <StatCard icon={<Target size={20} />} label="MCQ accuracy" value={s.accuracy === null ? '—' : `${s.accuracy}%`} sub={`${state.attempts.length} quiz attempt(s)`} accent="text-sky-600 bg-sky-50" />
        <StatCard icon={<Flame size={20} />} label="Daily streak" value={`${s.streak} 🔥`} sub={`${state.studyDays.length} study day(s) total`} accent="text-orange-600 bg-orange-50" />
      </div>

      <div className="card mt-6 p-6">
        <div className="flex items-center justify-between">
          <div className="font-bold text-ink-900">Overall progress</div>
          <div className="text-2xl font-extrabold text-brand-600">{s.percent}%</div>
        </div>
        <ProgressBar value={s.percent} className="mt-3 h-3" />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => {
            const d = m.topics.filter((t) => state.topics[t.slug]?.status === 'COMPLETED').length
            return (
              <div key={m.number} className="text-sm">
                <div className="flex justify-between text-slate-600"><span className="truncate">{m.number}. {m.title}</span><span>{d}/{m.topics.length}</span></div>
                <ProgressBar value={(d / m.topics.length) * 100} className="mt-1 h-1.5" />
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-6">
          <div className="mb-3 flex items-center gap-2 font-bold text-ink-900"><Sparkles size={18} className="text-brand-500" /> Recommended next</div>
          <Link to={`/topic/${rec.slug}`} className="block rounded-xl border border-brand-200 bg-brand-50 p-4 hover:bg-brand-100">
            <div className="font-semibold text-ink-900">{rec.title}</div>
            <div className="text-xs text-slate-500">Module {rec.moduleNumber}</div>
          </Link>
          {s.weak.length > 0 && (
            <div className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
              You scored low on <b>{s.weak[0].topic.title}</b>. Revise it and retake the quiz before moving far ahead.
            </div>
          )}
        </div>

        <div className="card p-6">
          <div className="mb-3 flex items-center gap-2 font-bold text-ink-900"><TrendingUp size={18} className="text-emerald-500" /> Strong topics</div>
          {s.strong.length ? s.strong.slice(0, 5).map((p) => (
            <Link key={p.topic.slug} to={`/topic/${p.topic.slug}`} className="flex justify-between border-b border-slate-100 py-2 text-sm last:border-0 hover:text-brand-600"><span>{p.topic.title}</span><b className="text-emerald-600">{p.last}/10</b></Link>
          )) : <p className="text-sm text-slate-500">Score 8+ on a topic quiz to see it here.</p>}
        </div>

        <div className="card p-6">
          <div className="mb-3 flex items-center gap-2 font-bold text-ink-900"><TrendingDown size={18} className="text-rose-500" /> Weak topics</div>
          {s.weak.length ? s.weak.slice(0, 5).map((p) => (
            <Link key={p.topic.slug} to={`/topic/${p.topic.slug}`} className="flex justify-between border-b border-slate-100 py-2 text-sm last:border-0 hover:text-brand-600"><span>{p.topic.title}</span><b className="text-rose-600">{p.last}/10</b></Link>
          )) : <p className="text-sm text-slate-500">No weak topics yet. Topics scoring below 6 appear here.</p>}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-3 flex items-center gap-2 font-bold text-ink-900"><Clock size={18} /> Recently studied</div>
          {state.recent.length ? state.recent.slice(0, 6).map((slug) => {
            const t = getTopic(slug)
            if (!t) return null
            const st = state.topics[slug]?.status
            return (
              <Link key={slug} to={`/topic/${slug}`} className="flex items-center justify-between border-b border-slate-100 py-2 text-sm last:border-0 hover:text-brand-600">
                <span>{t.title}</span>
                <span className={st === 'COMPLETED' ? 'chip bg-emerald-50 text-emerald-700' : 'chip bg-amber-50 text-amber-700'}>{st === 'COMPLETED' ? 'Completed' : 'In progress'}</span>
              </Link>
            )
          }) : <EmptyState icon={<Clock size={32} />} title="Nothing yet" text="Open any topic and it will show up here." />}
        </div>
        <div className="card p-6">
          <div className="mb-3 flex items-center justify-between font-bold text-ink-900">
            <span className="flex items-center gap-2"><Flame size={18} className="text-orange-500" /> Today's coding challenge</span>
            <Link to="/practice" className="text-sm font-semibold text-brand-600">Open →</Link>
          </div>
          {daily.map((p, i) => (
            <Link key={p.slug} to={`/practice/${p.slug}`} className="flex items-center gap-3 border-b border-slate-100 py-2 text-sm last:border-0 hover:text-brand-600">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-xs font-bold">{i + 1}</span>
              <span className="flex-1">{p.title}</span>
              <span className="text-xs text-slate-400">{p.category}</span>
            </Link>
          ))}
          {state.bookmarks.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-600"><Bookmark size={14} /> Bookmarks</div>
              <div className="flex flex-wrap gap-2">
                {state.bookmarks.map((b) => <Link key={b} to={`/topic/${b}`} className="chip bg-brand-50 text-brand-700 hover:bg-brand-100">{getTopic(b)?.title}</Link>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
