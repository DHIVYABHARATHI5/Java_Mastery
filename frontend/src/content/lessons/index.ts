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
import { whatIsOop } from './m2-what-is-oop'
import { classAndObject } from './m2-class-and-object'
import { methods } from './m2-methods'
import { constructors } from './m2-constructors'
import { defaultAndParameterizedConstructors } from './m2-default-and-parameterized-constructors'
import { thisKeyword } from './m2-this-keyword'
import { staticKeyword } from './m2-static-keyword'
import { inheritance } from './m2-inheritance'
import { typesOfInheritance } from './m2-types-of-inheritance'
import { superKeyword } from './m2-super-keyword'
import { methodOverloading } from './m2-method-overloading'
import { methodOverriding } from './m2-method-overriding'
import { polymorphism } from './m2-polymorphism'
import { compileTimeAndRuntimePolymorphism } from './m2-compile-time-and-runtime-polymorphism'
import { abstraction } from './m2-abstraction'
import { abstractClasses } from './m2-abstract-classes'
import { interfaces } from './m2-interfaces'
import { encapsulation } from './m2-encapsulation'
import { accessModifiers } from './m2-access-modifiers'
import { association } from './m2-association'
import { aggregation } from './m2-aggregation'
import { composition } from './m2-composition'
import { isAAndHasARelationships } from './m2-is-a-and-has-a-relationships'
import { string } from './m3-string'
import { stringPool } from './m3-string-pool'
import { stringImmutability } from './m3-string-immutability'
import { stringVsStringBuilderVsStringBuffer } from './m3-string-vs-stringbuilder-vs-stringbuffer'
import { importantStringMethods } from './m3-important-string-methods'
import { arrays } from './m3-arrays'
import { oneDimensionalArrays } from './m3-one-dimensional-arrays'
import { twoDimensionalArrays } from './m3-two-dimensional-arrays'
import { jaggedArrays } from './m3-jagged-arrays'
import { arraySorting } from './m3-array-sorting'
import { searchingAlgorithms } from './m3-searching-algorithms'
import { arrayBasedCodingProblems } from './m3-array-based-coding-problems'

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
    whatIsOop,
    classAndObject,
    methods,
    constructors,
    defaultAndParameterizedConstructors,
    thisKeyword,
    staticKeyword,
    inheritance,
    typesOfInheritance,
    superKeyword,
    methodOverloading,
    methodOverriding,
    polymorphism,
    compileTimeAndRuntimePolymorphism,
    abstraction,
    abstractClasses,
    interfaces,
    encapsulation,
    accessModifiers,
    association,
    aggregation,
    composition,
    isAAndHasARelationships,
    string,
    stringPool,
    stringImmutability,
    stringVsStringBuilderVsStringBuffer,
    importantStringMethods,
    arrays,
    oneDimensionalArrays,
    twoDimensionalArrays,
    jaggedArrays,
    arraySorting,
    searchingAlgorithms,
    arrayBasedCodingProblems,
  ].map((l) => [l.slug, l]),
)
