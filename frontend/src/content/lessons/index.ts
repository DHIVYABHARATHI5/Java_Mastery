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
import { whatIsCollectionsFramework } from './m4-what-is-collections-framework'
import { collectionVsCollections } from './m4-collection-vs-collections'
import { listInterface } from './m4-list'
import { arrayList } from './m4-arraylist'
import { linkedList } from './m4-linkedlist'
import { vector } from './m4-vector'
import { stack } from './m4-stack'
import { setInterface } from './m4-set'
import { hashSet } from './m4-hashset'
import { linkedHashSet } from './m4-linkedhashset'
import { treeSet } from './m4-treeset'
import { queueInterface } from './m4-queue'
import { priorityQueue } from './m4-priorityqueue'
import { deque } from './m4-deque'
import { mapInterface } from './m4-map'
import { hashMap } from './m4-hashmap'
import { linkedHashMap } from './m4-linkedhashmap'
import { treeMap } from './m4-treemap'
import { hashtable } from './m4-hashtable'
import { comparable } from './m4-comparable'
import { comparator } from './m4-comparator'
import { iterator } from './m4-iterator'
import { listIterator } from './m4-listiterator'
import { failFastVsFailSafe } from './m4-fail-fast-vs-fail-safe'
import { internalWorkingOfHashMap } from './m4-internal-working-of-hashmap'
import { internalWorkingOfArrayList } from './m4-internal-working-of-arraylist'
import { internalWorkingOfHashSet } from './m4-internal-working-of-hashset'
import { timeComplexityOfCollections } from './m4-time-complexity-of-collections'
import { whatIsAnException } from './m5-what-is-an-exception'
import { exceptionHierarchy } from './m5-exception-hierarchy'
import { errorVsException } from './m5-error-vs-exception'
import { checkedExceptions } from './m5-checked-exceptions'
import { uncheckedExceptions } from './m5-unchecked-exceptions'
import { tryBlock } from './m5-try'
import { catchBlock } from './m5-catch'
import { finallyBlock } from './m5-finally'
import { throwKeyword } from './m5-throw'
import { throwsKeyword } from './m5-throws'
import { customExceptions } from './m5-custom-exceptions'
import { multipleCatchBlocks } from './m5-multiple-catch-blocks'
import { tryWithResources } from './m5-try-with-resources'
import { realTimeExceptionHandling } from './m5-real-time-exception-handling'
import { lambdaExpressions } from './m6-lambda-expressions'
import { functionalInterfaces } from './m6-functional-interfaces'
import { predicate } from './m6-predicate'
import { functionInterface } from './m6-function'
import { consumer } from './m6-consumer'
import { supplier } from './m6-supplier'
import { methodReferences } from './m6-method-references'
import { constructorReferences } from './m6-constructor-references'
import { streamApi } from './m6-stream-api'
import { filterOperation } from './m6-filter'
import { mapOperation } from './m6-map'
import { flatMapOperation } from './m6-flatmap'
import { sortedOperation } from './m6-sorted'
import { distinctOperation } from './m6-distinct'
import { limitOperation } from './m6-limit'
import { skipOperation } from './m6-skip'
import { reduceOperation } from './m6-reduce'
import { collectOperation } from './m6-collect'
import { forEachOperation } from './m6-foreach'
import { optional } from './m6-optional'
import { defaultMethods } from './m6-default-methods'
import { staticMethodsInInterfaces } from './m6-static-methods-in-interfaces'
import { dateAndTimeApi } from './m6-date-and-time-api'
import { collectors } from './m6-collectors'
import { parallelStreams } from './m6-parallel-streams'
import { multithreading } from './m7-multithreading'
import { threadLifecycle } from './m7-thread-lifecycle'
import { threadClass } from './m7-thread-class'
import { runnableInterface } from './m7-runnable-interface'
import { callableAndFuture } from './m7-callable-and-future'
import { synchronization } from './m7-synchronization'
import { locks } from './m7-locks'
import { deadlock } from './m7-deadlock'
import { raceConditions } from './m7-race-conditions'
import { executorService } from './m7-executorservice'
import { threadPools } from './m7-thread-pools'
import { volatileKeyword } from './m7-volatile-keyword'
import { atomicClasses } from './m7-atomic-classes'
import { javaMemoryModel } from './m7-java-memory-model'
import { garbageCollection } from './m7-garbage-collection'
import { jvmMemoryArchitecture } from './m7-jvm-memory-architecture'
import { stackVsHeap } from './m7-stack-vs-heap'
import { classLoader } from './m7-classloader'
import { reflectionApi } from './m7-reflection-api'
import { serialization } from './m7-serialization'
import { deserialization } from './m7-deserialization'
import { generics } from './m7-generics'
import { annotations } from './m7-annotations'
import { enumType } from './m7-enum'
import { innerClasses } from './m7-inner-classes'
import { nestedClasses } from './m7-nested-classes'
import { java11Features } from './m8-java-11-features'
import { java17Features } from './m8-java-17-features'
import { java21Features } from './m8-java-21-features'
import { varKeyword } from './m8-var-keyword'
import { records } from './m8-records'
import { sealedClasses } from './m8-sealed-classes'
import { patternMatching } from './m8-pattern-matching'
import { switchExpressions } from './m8-switch-expressions'
import { textBlocks } from './m8-text-blocks'
import { virtualThreads } from './m8-virtual-threads'
import { modernJavaCodingPractices } from './m8-modern-java-coding-practices'
import { whatIsJdbc } from './m9-what-is-jdbc'
import { jdbcArchitecture } from './m9-jdbc-architecture'
import { jdbcDrivers } from './m9-jdbc-drivers'
import { connection } from './m9-connection'
import { statement } from './m9-statement'
import { preparedStatement } from './m9-preparedstatement'
import { callableStatement } from './m9-callablestatement'
import { resultSet } from './m9-resultset'
import { crudOperations } from './m9-crud-operations'
import { transactionManagement } from './m9-transaction-management'
import { commitAndRollback } from './m9-commit-and-rollback'
import { connectionPooling } from './m9-connection-pooling'
import { databaseFundamentals } from './m10-database-fundamentals'
import { tablesAndRelationships } from './m10-tables-and-relationships'
import { primaryAndForeignKeys } from './m10-primary-and-foreign-keys'
import { selectStatement } from './m10-select'
import { insertStatement } from './m10-insert'
import { updateStatement } from './m10-update'
import { deleteStatement } from './m10-delete'
import { joins } from './m10-joins'
import { groupBy } from './m10-group-by'
import { having } from './m10-having'
import { subqueries } from './m10-subqueries'
import { indexes } from './m10-indexes'
import { storedProcedures } from './m10-stored-procedures'
import { sqlTransactions } from './m10-transactions'
import { sqlInterviewQuestions } from './m10-sql-interview-questions'
import { webApplicationFundamentals } from './m11-web-application-fundamentals'
import { clientServerArchitecture } from './m11-client-server-architecture'
import { http } from './m11-http'
import { httpMethods } from './m11-http-methods'
import { requestAndResponse } from './m11-request-and-response'
import { servletLifecycle } from './m11-servlet-lifecycle'
import { servletArchitecture } from './m11-servlet-architecture'
import { jsp } from './m11-jsp'
import { jspLifecycle } from './m11-jsp-lifecycle'
import { sessionManagement } from './m11-session-management'
import { cookies } from './m11-cookies'
import { filters } from './m11-filters'
import { listeners } from './m11-listeners'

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
    whatIsCollectionsFramework,
    collectionVsCollections,
    listInterface,
    arrayList,
    linkedList,
    vector,
    stack,
    setInterface,
    hashSet,
    linkedHashSet,
    treeSet,
    queueInterface,
    priorityQueue,
    deque,
    mapInterface,
    hashMap,
    linkedHashMap,
    treeMap,
    hashtable,
    comparable,
    comparator,
    iterator,
    listIterator,
    failFastVsFailSafe,
    internalWorkingOfHashMap,
    internalWorkingOfArrayList,
    internalWorkingOfHashSet,
    timeComplexityOfCollections,
    whatIsAnException,
    exceptionHierarchy,
    errorVsException,
    checkedExceptions,
    uncheckedExceptions,
    tryBlock,
    catchBlock,
    finallyBlock,
    throwKeyword,
    throwsKeyword,
    customExceptions,
    multipleCatchBlocks,
    tryWithResources,
    realTimeExceptionHandling,
    lambdaExpressions,
    functionalInterfaces,
    predicate,
    functionInterface,
    consumer,
    supplier,
    methodReferences,
    constructorReferences,
    streamApi,
    filterOperation,
    mapOperation,
    flatMapOperation,
    sortedOperation,
    distinctOperation,
    limitOperation,
    skipOperation,
    reduceOperation,
    collectOperation,
    forEachOperation,
    optional,
    defaultMethods,
    staticMethodsInInterfaces,
    dateAndTimeApi,
    collectors,
    parallelStreams,
    multithreading,
    threadLifecycle,
    threadClass,
    runnableInterface,
    callableAndFuture,
    synchronization,
    locks,
    deadlock,
    raceConditions,
    executorService,
    threadPools,
    volatileKeyword,
    atomicClasses,
    javaMemoryModel,
    garbageCollection,
    jvmMemoryArchitecture,
    stackVsHeap,
    classLoader,
    reflectionApi,
    serialization,
    deserialization,
    generics,
    annotations,
    enumType,
    innerClasses,
    nestedClasses,
    java11Features,
    java17Features,
    java21Features,
    varKeyword,
    records,
    sealedClasses,
    patternMatching,
    switchExpressions,
    textBlocks,
    virtualThreads,
    modernJavaCodingPractices,
    whatIsJdbc,
    jdbcArchitecture,
    jdbcDrivers,
    connection,
    statement,
    preparedStatement,
    callableStatement,
    resultSet,
    crudOperations,
    transactionManagement,
    commitAndRollback,
    connectionPooling,
    databaseFundamentals,
    tablesAndRelationships,
    primaryAndForeignKeys,
    selectStatement,
    insertStatement,
    updateStatement,
    deleteStatement,
    joins,
    groupBy,
    having,
    subqueries,
    indexes,
    storedProcedures,
    sqlTransactions,
    sqlInterviewQuestions,
    webApplicationFundamentals,
    clientServerArchitecture,
    http,
    httpMethods,
    requestAndResponse,
    servletLifecycle,
    servletArchitecture,
    jsp,
    jspLifecycle,
    sessionManagement,
    cookies,
    filters,
    listeners,
  ].map((l) => [l.slug, l]),
)
