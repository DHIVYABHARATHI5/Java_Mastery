import type { Lesson } from '../types'
import { whatIsJava } from './m1-what-is-java'
import { jdkJreJvm } from './m1-jdk-jre-jvm'
import { constructors } from './m2-constructors'

// Register every completed lesson here. Topics without an entry show the "content coming" state.
export const LESSONS: Record<string, Lesson> = Object.fromEntries(
  [whatIsJava, jdkJreJvm, constructors].map((l) => [l.slug, l]),
)
