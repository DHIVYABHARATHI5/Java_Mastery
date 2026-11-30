import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ListChecks } from 'lucide-react'
import { LESSONS } from '../content/lessons'
import { getModule, getTopic } from '../content/syllabus'
import { useProgress } from '../store/progress'
import { QuizEngine } from '../components/quiz/QuizEngine'
import { PageHeader } from '../components/ui'

export default function QuizPage() {
  const { slug } = useParams()
  const { state } = useProgress()

  if (slug && LESSONS[slug]) {
    const t = getTopic(slug)!
    return (
      <div className="mx-auto max-w-3xl">
        <Link to="/quiz" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600"><ArrowLeft size={14} /> All quizzes</Link>
        <h1 className="mb-1 text-2xl font-extrabold text-ink-900">{t.title} — MCQ test</h1>
        <p className="mb-6 text-sm text-slate-500">Module {t.moduleNumber}: {getModule(t.moduleNumber).title}</p>
        <QuizEngine key={slug} topicSlug={slug} mcqs={LESSONS[slug].mcqs} />
      </div>
    )
  }

  return (
    <div>
      <PageHeader icon={<ListChecks />} title="MCQ Assessments" subtitle="10 questions per topic: 3 basic, 3 intermediate, 2 advanced, 2 interview-level. Answers are revealed only after you choose." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Object.values(LESSONS).map((l) => {
          const t = getTopic(l.slug)!
          const at = state.attempts.filter((a) => a.topicSlug === l.slug)
          const best = at.length ? Math.max(...at.map((a) => a.score)) : null
          return (
            <Link key={l.slug} to={`/quiz/${l.slug}`} className="card p-5 hover:border-brand-300">
              <div className="text-xs font-semibold text-slate-400">MODULE {t.moduleNumber}</div>
              <div className="mt-1 text-lg font-bold text-ink-900">{t.title}</div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-slate-500">{l.mcqs.length} questions · {at.length} attempt(s)</span>
                {best !== null && <span className={best >= 8 ? 'chip bg-emerald-50 text-emerald-700' : best >= 5 ? 'chip bg-amber-50 text-amber-700' : 'chip bg-rose-50 text-rose-700'}>Best {best}/10</span>}
              </div>
            </Link>
          )
        })}
      </div>
      <p className="mt-6 text-sm text-slate-500">More quizzes are added as each topic's full lesson is written (Phases 2–4).</p>
    </div>
  )
}
