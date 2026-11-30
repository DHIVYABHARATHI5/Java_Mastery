import { ALL_TOPICS, TOTAL_TOPICS, getTopic } from '../content/syllabus'
import { LESSONS } from '../content/lessons'
import type { ProgressState, QuizAttempt } from '../store/progress'
import type { Topic } from '../content/types'

export interface TopicPerformance {
  topic: Topic
  attempts: number
  best: number
  last: number
  average: number
}

export function topicPerformance(state: ProgressState): TopicPerformance[] {
  const grouped = new Map<string, QuizAttempt[]>()
  for (const a of state.attempts) grouped.set(a.topicSlug, [...(grouped.get(a.topicSlug) ?? []), a])
  const out: TopicPerformance[] = []
  for (const [slug, list] of grouped) {
    const topic = getTopic(slug)
    if (!topic) continue
    const scores = list.map((a) => a.score)
    out.push({
      topic,
      attempts: list.length,
      best: Math.max(...scores),
      last: scores[scores.length - 1],
      average: scores.reduce((x, y) => x + y, 0) / scores.length,
    })
  }
  return out
}

export function streak(days: string[]): number {
  const set = new Set(days)
  let count = 0
  const d = new Date()
  // A streak survives if you have not studied yet today but did yesterday.
  if (!set.has(d.toLocaleDateString('en-CA'))) d.setDate(d.getDate() - 1)
  while (set.has(d.toLocaleDateString('en-CA'))) {
    count++
    d.setDate(d.getDate() - 1)
  }
  return count
}

export function summary(state: ProgressState) {
  const entries = Object.entries(state.topics)
  const completed = entries.filter(([, v]) => v.status === 'COMPLETED').length
  const inProgress = entries.filter(([, v]) => v.status === 'IN_PROGRESS').length
  const totalQ = state.attempts.length * 10
  const correct = state.attempts.reduce((s, a) => s + a.score, 0)
  const perf = topicPerformance(state)
  return {
    total: TOTAL_TOPICS,
    completed,
    inProgress,
    percent: Math.round((completed / TOTAL_TOPICS) * 100),
    accuracy: totalQ ? Math.round((correct / totalQ) * 100) : null,
    strong: perf.filter((p) => p.last >= 8).sort((a, b) => b.last - a.last),
    weak: perf.filter((p) => p.last < 6).sort((a, b) => a.last - b.last),
    streak: streak(state.studyDays),
  }
}

/** First topic in syllabus order that is not completed. Prefers topics with full lessons. */
export function recommendedNext(state: ProgressState): Topic {
  const notDone = ALL_TOPICS.filter((t) => state.topics[t.slug]?.status !== 'COMPLETED')
  return notDone.find((t) => LESSONS[t.slug]) ?? notDone[0] ?? ALL_TOPICS[0]
}

export function continueTopic(state: ProgressState): Topic {
  const last = state.recent[0] && getTopic(state.recent[0])
  return last || recommendedNext(state)
}

export interface Advice {
  tone: 'good' | 'warn' | 'info'
  text: string
}

/** Adaptive learning advice from the latest attempt of a topic. */
export function adviceFor(a: QuizAttempt): Advice[] {
  const out: Advice[] = []
  const b = a.byDifficulty
  if (b.BASIC.correct < b.BASIC.total) {
    out.push({ tone: 'warn', text: 'You missed some basic questions. Re-read the "Explain like I am 8" and "Simple definition" sections, then open "I still don\'t get it" for another explanation.' })
  } else {
    out.push({ tone: 'good', text: 'All basic questions correct — your foundation is solid. Focus on the advanced and interview-level questions next.' })
  }
  if (b.INTERMEDIATE.correct < b.INTERMEDIATE.total - 1) {
    out.push({ tone: 'warn', text: 'Revise "How it works internally" and "Step-by-step execution" — intermediate questions test these.' })
  }
  if (b.ADVANCED.correct + b.INTERVIEW.correct < 3) {
    out.push({ tone: 'info', text: 'Practise the Interview Q&A section aloud and try a related coding problem in Coding Practice.' })
  }
  if (a.score >= 9) out.push({ tone: 'good', text: 'Excellent! Mark this topic as completed and move on to the next one.' })
  return out
}
