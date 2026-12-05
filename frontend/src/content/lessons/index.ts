import type { Lesson } from '../types'
import { whatIsJava } from './m1-what-is-java'
import { historyOfJava } from './m1-history-of-java'
import { featuresOfJava } from './m1-features-of-java'
import { whyJava } from './m1-why-java'
import { javaVsCVsCpp } from './m1-java-vs-c-vs-cplusplus'
import { jdkJreJvm } from './m1-jdk-jre-jvm'
import { javaArchitecture } from './m1-java-architecture'
import { howJavaWorksInternally } from './m1-how-java-works-internally'
import { javaCompilationAndExecution } from './m1-java-compilation-and-execution'
import { installingJdk } from './m1-installing-jdk'
import { settingUpIntellijIdea } from './m1-setting-up-intellij-idea'
import { firstJavaProgram } from './m1-first-java-program'
import { understandingMainMethod } from './m1-understanding-main-method'
import { keywordsIdentifiersLiterals } from './m1-keywords-identifiers-literals'
import { comments } from './m1-comments'
import { variables } from './m1-variables'
import { dataTypes } from './m1-data-types'
import { primitiveAndNonPrimitive } from './m1-primitive-and-non-primitive-data-types'
import { typeCasting } from './m1-type-casting'
import { operators } from './m1-operators'
import { conditionalStatements } from './m1-conditional-statements'
import { loops } from './m1-loops'
import { breakAndContinue } from './m1-break-and-continue'
import { scannerClass } from './m1-scanner-class'
import { commandLineArguments } from './m1-command-line-arguments'
import { constructors } from './m2-constructors'

// Register every completed lesson here. Topics without an entry show the "content coming" state.
export const LESSONS: Record<string, Lesson> = Object.fromEntries(
  [
    whatIsJava,
    historyOfJava,
    featuresOfJava,
    whyJava,
    javaVsCVsCpp,
    jdkJreJvm,
    javaArchitecture,
    howJavaWorksInternally,
    javaCompilationAndExecution,
    installingJdk,
    settingUpIntellijIdea,
    firstJavaProgram,
    understandingMainMethod,
    keywordsIdentifiersLiterals,
    comments,
    variables,
    dataTypes,
    primitiveAndNonPrimitive,
    typeCasting,
    operators,
    conditionalStatements,
    loops,
    breakAndContinue,
    scannerClass,
    commandLineArguments,
    constructors,
  ].map((l) => [l.slug, l]),
)
