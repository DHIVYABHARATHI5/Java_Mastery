// Content model. Every lesson follows the 13-step teaching structure.

export type Difficulty = 'BASIC' | 'INTERMEDIATE' | 'ADVANCED' | 'INTERVIEW'
export type Level = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'

export interface Topic {
  slug: string
  title: string
  moduleNumber: number
  position: number
}

export interface Module {
  number: number
  slug: string
  title: string
  description: string
  level: Level
  icon: string // lucide icon name, resolved in UI
  topics: Topic[]
}

export interface Mcq {
  difficulty: Difficulty
  question: string
  code?: string
  options: [string, string, string, string]
  answer: 0 | 1 | 2 | 3
  explanation: string
  /** Why each option is wrong (the entry for the correct option is ignored). */
  whyWrong: [string, string, string, string]
}

export interface LineNote {
  lines: string // e.g. "1" or "3-5"
  text: string
}

export type CodeLanguage = 'java' | 'sql' | 'bash'

export interface CodeExample {
  title: string
  /** Defaults to 'java'. 'sql' examples show SQL highlighting and no Java "Try it" button. */
  language?: CodeLanguage
  code: string
  output?: string
  lineByLine?: LineNote[]
}

export type AnimationId =
  | 'jvm-flow'
  | 'hashmap'
  | 'arraylist'
  | 'stream'
  | 'threads'
  | 'springboot-flow'
  | 'constructor'
  | 'inheritance'
  | 'gc'

export interface InterviewQA {
  q: string
  a: string
  followUps?: string[]
}

export interface Lesson {
  slug: string
  javaVersion?: string
  readMinutes: number
  /** Step 1 – Level 1: explain like a 3rd-standard student */
  kidExplanation: string
  /** Even simpler explanation + another example, shown on "I still don't get it" */
  simplerExplanation: string
  /** Level 2 – simple technical definition */
  definition: string
  /** Step 2 */
  why: string[]
  /** Step 3 */
  realWorld: { title: string; text: string }
  /** Step 4 */
  internal: string[]
  /** Step 5 */
  syntax?: { code: string; note?: string; language?: CodeLanguage }
  /** Steps 6 – main program with line-by-line notes */
  example: CodeExample
  /** Step 7 – execution step by step */
  execution: string[]
  /** Step 8 / 9 */
  animation?: AnimationId
  diagram?: { title: string; ascii: string }
  /** Step 10 */
  mistakes: { mistake: string; fix: string }[]
  /** Step 11 */
  realTimeUsage: string[]
  /** Step 12 */
  interview: InterviewQA[]
  /** Step 13 – exactly 10 */
  mcqs: Mcq[]
  keyDefinitions: { term: string; meaning: string }[]
  importantNotes: string[]
  quickRevision: string[]
}
