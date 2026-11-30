import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Trash2 } from 'lucide-react'
import clsx from 'clsx'
import { useProgress } from '../store/progress'
import { summary, topicPerformance } from '../lib/analytics'
import { getTopic, MODULES } from '../content/syllabus'
import { EmptyState, PageHeader, ProgressBar, StatCard } from '../components/ui'

export default function ProgressPage() {
  const { state, reset } = useProgress()
  const [confirming, setConfirming] = useState(false)
  const s = summary(state)
  const perf = topicPerformance(state)
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (29 - i))
    const key = d.toLocaleDateString('en-CA')
    return { key, active: state.studyDays.includes(key) }
  })

  return (
    <div>
      <PageHeader
        icon={<BarChart3 />}
        title="Progress Report"
        subtitle="Topic-wise performance, quiz history and study activity."
        actions={confirming ? (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-rose-700">Delete all progress? This cannot be undone.</span>
            <button className="btn bg-rose-600 text-white hover:bg-rose-700" onClick={() => { reset(); setConfirming(false) }}>Yes, reset</button>
            <button className="btn-ghost" onClick={() => setConfirming(false)}>Cancel</button>
          </div>
        ) : <button className="btn-ghost text-rose-600" onClick={() => setConfirming(true)}><Trash2 size={16} /> Reset progress</button>}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<BarChart3 size={20} />} label="Overall" value={`${s.percent}%`} sub={`${s.completed}/${s.total} topics`} />
        <StatCard icon={<BarChart3 size={20} />} label="MCQ accuracy" value={s.accuracy === null ? '—' : `${s.accuracy}%`} accent="text-sky-600 bg-sky-50" />
        <StatCard icon={<BarChart3 size={20} />} label="Quiz attempts" value={state.attempts.length} accent="text-violet-600 bg-violet-50" />
        <StatCard icon={<BarChart3 size={20} />} label="Mock interviews" value={state.mockInterviews.length} accent="text-emerald-600 bg-emerald-50" />
      </div>

      <div className="card mt-6 p-6">
        <div className="mb-3 font-bold text-ink-900">Study activity — last 30 days</div>
        <div className="flex flex-wrap gap-1.5">
          {last30.map((d) => <div key={d.key} title={d.key} className={clsx('h-6 w-6 rounded', d.active ? 'bg-brand-500' : 'bg-slate-100')} />)}
        </div>
      </div>

      <div className="card mt-6 p-6">
        <div className="mb-4 font-bold text-ink-900">Topic-wise quiz performance</div>
        {perf.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500"><th className="p-2">Topic</th><th className="p-2">Attempts</th><th className="p-2">Last</th><th className="p-2">Best</th><th className="p-2 w-1/3">Average</th></tr></thead>
              <tbody>
                {perf.map((p) => (
                  <tr key={p.topic.slug} className="border-b border-slate-100">
                    <td className="p-2"><Link to={`/topic/${p.topic.slug}`} className="font-medium hover:text-brand-600">{p.topic.title}</Link></td>
                    <td className="p-2">{p.attempts}</td>
                    <td className={clsx('p-2 font-bold', p.last >= 8 ? 'text-emerald-600' : p.last >= 6 ? 'text-amber-600' : 'text-rose-600')}>{p.last}/10</td>
                    <td className="p-2">{p.best}/10</td>
                    <td className="p-2"><div className="flex items-center gap-2"><ProgressBar value={p.average * 10} color={p.average >= 8 ? 'bg-emerald-500' : p.average >= 6 ? 'bg-amber-500' : 'bg-rose-500'} /><span className="w-10 text-xs">{p.average.toFixed(1)}</span></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon={<BarChart3 size={32} />} title="No quiz attempts yet" text="Finish a topic quiz to see your performance here." action={<Link to="/quiz" className="btn-primary">Take a quiz</Link>} />}
      </div>

      {state.attempts.length > 0 && (
        <div className="card mt-6 p-6">
          <div className="mb-4 font-bold text-ink-900">Attempt history</div>
          <div className="space-y-1 text-sm">
            {[...state.attempts].reverse().slice(0, 20).map((a, i) => (
              <div key={i} className="flex justify-between border-b border-slate-100 py-2">
                <span>{getTopic(a.topicSlug)?.title}</span>
                <span className="text-slate-500">{new Date(a.at).toLocaleString()} · <b className="text-ink-900">{a.score}/10</b></span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card mt-6 p-6">
        <div className="mb-4 font-bold text-ink-900">Module completion</div>
        <div className="space-y-3">
          {MODULES.map((m) => {
            const d = m.topics.filter((t) => state.topics[t.slug]?.status === 'COMPLETED').length
            return (
              <div key={m.number} className="grid grid-cols-[1fr_2fr_60px] items-center gap-3 text-sm">
                <span className="truncate">{m.number}. {m.title}</span>
                <ProgressBar value={(d / m.topics.length) * 100} />
                <span className="text-right text-slate-500">{d}/{m.topics.length}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
