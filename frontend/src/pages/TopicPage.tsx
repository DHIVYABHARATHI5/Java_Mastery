import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Bookmark, BookmarkCheck, CheckCircle2, ChevronLeft, ChevronRight, Clock, Construction, PanelLeft, Star, Zap } from 'lucide-react'
import clsx from 'clsx'
import { getModule, getTopic, neighbours } from '../content/syllabus'
import { LESSONS } from '../content/lessons'
import { useProgress } from '../store/progress'
import { SyllabusSidebar } from '../components/layout/SyllabusSidebar'
import { LessonView, LESSON_SECTIONS } from '../components/lesson/LessonView'
import { LevelBadge, ProgressBar } from '../components/ui'

export default function TopicPage() {
  const { slug = '' } = useParams()
  const topic = getTopic(slug)
  const { state, visitTopic, completeTopic, toggleBookmark, toggleImportant } = useProgress()
  const [showNav, setShowNav] = useState(false)

  useEffect(() => { if (topic) visitTopic(topic.slug); window.scrollTo(0, 0); setShowNav(false) }, [topic, visitTopic])

  if (!topic) return <Navigate to="/syllabus" replace />
  const mod = getModule(topic.moduleNumber)
  const lesson = LESSONS[topic.slug]
  const { prev, next } = neighbours(topic.slug)
  const done = state.topics[topic.slug]?.status === 'COMPLETED'
  const bookmarked = state.bookmarks.includes(topic.slug)
  const modDone = mod.topics.filter((t) => state.topics[t.slug]?.status === 'COMPLETED').length
  const attempts = state.attempts.filter((a) => a.topicSlug === topic.slug)
  const marked = state.important[topic.slug] ?? []

  const sections = lesson ? LESSON_SECTIONS.filter((s) => (s.id !== 'animation' || lesson.animation) && (s.id !== 'diagram' || lesson.diagram) && (s.id !== 'syntax' || lesson.syntax)) : []

  return (
    <div className="grid lg:grid-cols-[300px_1fr] xl:grid-cols-[300px_1fr_300px]">
      {/* LEFT */}
      <aside className={clsx('border-r border-slate-200 bg-white lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)]', showNav ? 'fixed inset-0 top-16 z-30 block' : 'hidden')}>
        <SyllabusSidebar activeSlug={topic.slug} />
      </aside>

      {/* CENTER */}
      <div className="min-w-0 px-4 py-6 lg:px-8">
        <button className="btn-ghost mb-4 lg:hidden" onClick={() => setShowNav(!showNav)}><PanelLeft size={16} /> Syllabus</button>
        <div className="mb-2 text-sm text-slate-500">
          <Link to="/syllabus" className="hover:text-brand-600">Syllabus</Link> / Module {mod.number}: {mod.title}
        </div>
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-ink-900 md:text-4xl">{topic.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <LevelBadge level={mod.level} />
              {lesson && <span className="flex items-center gap-1"><Clock size={14} /> {lesson.readMinutes} min</span>}
              {lesson?.javaVersion && <span className="chip bg-violet-50 text-violet-700">Since Java {lesson.javaVersion}</span>}
              <span>Topic {topic.position} of {mod.topics.length}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => toggleBookmark(topic.slug)} className={clsx('btn-ghost', bookmarked && 'border-brand-300 text-brand-600')}>
              {bookmarked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />} {bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>
            <button onClick={() => completeTopic(topic.slug, !done)} className={done ? 'btn bg-emerald-500 text-white hover:bg-emerald-600' : 'btn-primary'}>
              <CheckCircle2 size={16} /> {done ? 'Completed' : 'Mark complete'}
            </button>
          </div>
        </div>

        {lesson ? (
          <LessonView key={lesson.slug} lesson={lesson} />
        ) : (
          <div className="card p-10 text-center">
            <Construction className="mx-auto text-brand-400" size={44} />
            <h2 className="mt-4 text-xl font-bold text-ink-900">Full lesson coming in the next phase</h2>
            <p className="mx-auto mt-2 max-w-lg text-slate-600">
              This topic is part of the syllabus. Its complete 14-part lesson (simple explanation, internals, code, animation, interview Q&amp;A and 10 MCQs) is being written in Phases 2–4.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {Object.keys(LESSONS).map((s) => <Link key={s} to={`/topic/${s}`} className="btn-ghost"><Zap size={14} className="text-brand-500" />{getTopic(s)?.title}</Link>)}
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {prev ? (
            <Link to={`/topic/${prev.slug}`} className="card flex items-center gap-3 p-4 hover:border-brand-300">
              <ChevronLeft className="text-slate-400" />
              <div><div className="text-xs text-slate-500">Previous</div><div className="font-semibold text-ink-900">{prev.title}</div></div>
            </Link>
          ) : <div />}
          {next && (
            <Link to={`/topic/${next.slug}`} className="card flex items-center justify-end gap-3 p-4 text-right hover:border-brand-300">
              <div><div className="text-xs text-slate-500">Next</div><div className="font-semibold text-ink-900">{next.title}</div></div>
              <ChevronRight className="text-slate-400" />
            </Link>
          )}
        </div>
      </div>

      {/* RIGHT */}
      <aside className="hidden border-l border-slate-200 bg-white xl:sticky xl:top-16 xl:block xl:h-[calc(100vh-4rem)] xl:overflow-y-auto">
        <div className="space-y-6 p-5">
          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Module progress</div>
            <ProgressBar value={(modDone / mod.topics.length) * 100} />
            <div className="mt-1 text-xs text-slate-500">{modDone} of {mod.topics.length} topics completed</div>
            {attempts.length > 0 && <div className="mt-2 text-xs text-slate-600">Quiz: best {Math.max(...attempts.map((a) => a.score))}/10 · {attempts.length} attempt(s)</div>}
          </div>
          {sections.length > 0 && (
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">On this page</div>
              <nav className="space-y-0.5">
                {sections.map((s) => <button key={s.id} onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' })} className="block w-full rounded px-2 py-1 text-left text-[13px] text-slate-600 hover:bg-slate-50 hover:text-brand-600">{s.label}</button>)}
              </nav>
            </div>
          )}
          {lesson && (
            <>
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Important notes <span className="font-normal normal-case">(★ to mark)</span></div>
                <ul className="space-y-1.5">
                  {lesson.importantNotes.map((n) => (
                    <li key={n} className="flex gap-2 text-[13px] text-slate-700">
                      <button onClick={() => toggleImportant(topic.slug, n)} aria-label="Mark important"><Star size={14} className={clsx('mt-0.5', marked.includes(n) ? 'fill-amber-400 text-amber-400' : 'text-slate-300')} /></button>
                      <span className={marked.includes(n) ? 'font-semibold' : ''}>{n}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-gradient-to-br from-brand-50 to-amber-50 p-4">
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-brand-700">Quick revision</div>
                <ul className="space-y-1.5">
                  {lesson.quickRevision.map((r) => <li key={r} className="text-[13px] text-slate-700">• {r}</li>)}
                </ul>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  )
}
