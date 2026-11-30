import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Difficulty } from '../content/types'

// Progress is kept in localStorage until Phase 7 moves it to the Spring Boot API.

export type TopicStatus = 'IN_PROGRESS' | 'COMPLETED'

export interface QuizAttempt {
  topicSlug: string
  score: number // out of 10
  byDifficulty: Record<Difficulty, { correct: number; total: number }>
  at: string // ISO date-time
}

export interface ProgressState {
  topics: Record<string, { status: TopicStatus; lastVisited: string }>
  attempts: QuizAttempt[]
  bookmarks: string[]
  important: Record<string, string[]> // topicSlug -> marked notes
  studyDays: string[] // YYYY-MM-DD
  recent: string[] // topic slugs, most recent first
  mockInterviews: { at: string; score: number; outOf: number }[]
}

const EMPTY: ProgressState = {
  topics: {}, attempts: [], bookmarks: [], important: {}, studyDays: [], recent: [], mockInterviews: [],
}
const KEY = 'javamastery.progress.v1'

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY
  } catch {
    return EMPTY
  }
}

export const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time

interface Ctx {
  state: ProgressState
  visitTopic: (slug: string) => void
  completeTopic: (slug: string, done?: boolean) => void
  recordAttempt: (a: QuizAttempt) => void
  toggleBookmark: (slug: string) => void
  toggleImportant: (slug: string, note: string) => void
  recordMockInterview: (score: number, outOf: number) => void
  reset: () => void
}

const ProgressContext = createContext<Ctx | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(load)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* storage unavailable */ }
  }, [state])

  const markStudyDay = (s: ProgressState): ProgressState =>
    s.studyDays.includes(today()) ? s : { ...s, studyDays: [...s.studyDays, today()] }

  const visitTopic = useCallback((slug: string) => {
    setState((s) => {
      const existing = s.topics[slug]
      return markStudyDay({
        ...s,
        topics: { ...s.topics, [slug]: { status: existing?.status ?? 'IN_PROGRESS', lastVisited: new Date().toISOString() } },
        recent: [slug, ...s.recent.filter((r) => r !== slug)].slice(0, 10),
      })
    })
  }, [])

  const completeTopic = useCallback((slug: string, done = true) => {
    setState((s) => markStudyDay({
      ...s,
      topics: { ...s.topics, [slug]: { status: done ? 'COMPLETED' : 'IN_PROGRESS', lastVisited: new Date().toISOString() } },
    }))
  }, [])

  const recordAttempt = useCallback((a: QuizAttempt) => {
    setState((s) => markStudyDay({ ...s, attempts: [...s.attempts, a] }))
  }, [])

  const toggleBookmark = useCallback((slug: string) => {
    setState((s) => ({
      ...s,
      bookmarks: s.bookmarks.includes(slug) ? s.bookmarks.filter((b) => b !== slug) : [...s.bookmarks, slug],
    }))
  }, [])

  const toggleImportant = useCallback((slug: string, note: string) => {
    setState((s) => {
      const list = s.important[slug] ?? []
      const next = list.includes(note) ? list.filter((n) => n !== note) : [...list, note]
      return { ...s, important: { ...s.important, [slug]: next } }
    })
  }, [])

  const recordMockInterview = useCallback((score: number, outOf: number) => {
    setState((s) => markStudyDay({ ...s, mockInterviews: [...s.mockInterviews, { at: new Date().toISOString(), score, outOf }] }))
  }, [])

  const reset = useCallback(() => setState(EMPTY), [])

  const value = useMemo(
    () => ({ state, visitTopic, completeTopic, recordAttempt, toggleBookmark, toggleImportant, recordMockInterview, reset }),
    [state, visitTopic, completeTopic, recordAttempt, toggleBookmark, toggleImportant, recordMockInterview, reset],
  )
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}
