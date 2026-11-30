import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Brain, Workflow } from 'lucide-react'
import clsx from 'clsx'
import { ANIMATIONS } from '../components/animations/scenes'
import type { AnimationId } from '../content/types'
import { PageHeader } from '../components/ui'
import { getTopic } from '../content/syllabus'

const MEMORY_SET: AnimationId[] = ['hashmap', 'jvm-flow', 'stream', 'threads', 'springboot-flow']

export default function AnimationsPage() {
  const ids = Object.keys(ANIMATIONS) as AnimationId[]
  const [active, setActive] = useState<AnimationId>('jvm-flow')
  const [memory, setMemory] = useState(false)
  const list = memory ? MEMORY_SET : ids
  const A = ANIMATIONS[active]
  const topic = getTopic(A.topicSlug)

  return (
    <div>
      <PageHeader
        icon={<Workflow />}
        title="Visual Lab"
        subtitle="Watch Java concepts move. Play, pause, restart or step through each animation at your own speed."
        actions={
          <button onClick={() => { setMemory(!memory); setActive(memory ? 'jvm-flow' : MEMORY_SET[0]) }} className={clsx('btn', memory ? 'bg-violet-600 text-white hover:bg-violet-700' : 'btn-ghost')}>
            <Brain size={16} /> Visual memory mode {memory ? 'ON' : 'OFF'}
          </button>
        }
      />
      {memory && (
        <div className="mb-6 rounded-xl bg-violet-50 p-4 text-sm text-violet-900">
          <b>Visual memory mode:</b> revise the 5 most-asked difficult topics — HashMap, JVM, Streams, Multithreading and Spring Boot. Watch each animation once, then try to explain each step aloud before pressing Next.
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="space-y-2">
          {list.map((id) => (
            <button key={id} onClick={() => setActive(id)} className={clsx('w-full rounded-xl border p-4 text-left transition', active === id ? 'border-brand-400 bg-brand-50' : 'border-slate-200 bg-white hover:bg-slate-50')}>
              <div className="font-semibold text-ink-900">{ANIMATIONS[id].title}</div>
              <div className="mt-0.5 text-xs text-slate-500">{ANIMATIONS[id].description}</div>
            </button>
          ))}
        </div>
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-ink-900">{A.title}</h2>
            {topic && <Link to={`/topic/${topic.slug}`} className="text-sm font-semibold text-brand-600 hover:underline">Read the lesson: {topic.title} →</Link>}
          </div>
          <A.Component key={active} />
        </div>
      </div>
    </div>
  )
}
