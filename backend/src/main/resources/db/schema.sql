-- JavaMastery — PostgreSQL 16 schema (becomes Flyway V1__init.sql in Phase 6)

CREATE TABLE app_user (
    id            BIGSERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    display_name  VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'LEARNER',   -- LEARNER | ADMIN
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- ---------- Content ----------
CREATE TABLE module (
    id          SERIAL PRIMARY KEY,
    number      INT          NOT NULL UNIQUE,                 -- 1..17
    slug        VARCHAR(80)  NOT NULL UNIQUE,
    title       VARCHAR(150) NOT NULL,
    description TEXT
);

CREATE TABLE topic (
    id            SERIAL PRIMARY KEY,
    module_id     INT          NOT NULL REFERENCES module(id) ON DELETE CASCADE,
    slug          VARCHAR(120) NOT NULL UNIQUE,
    title         VARCHAR(200) NOT NULL,
    position      INT          NOT NULL,
    level         VARCHAR(20)  NOT NULL DEFAULT 'BEGINNER',   -- BEGINNER | INTERMEDIATE | ADVANCED
    java_version  VARCHAR(10),                                -- version that introduced the feature
    content_json  JSONB,                                      -- 13-step lesson (see frontend/src/content/types.ts)
    UNIQUE (module_id, position)
);

CREATE TABLE mcq (
    id            SERIAL PRIMARY KEY,
    topic_id      INT  NOT NULL REFERENCES topic(id) ON DELETE CASCADE,
    position      INT  NOT NULL CHECK (position BETWEEN 1 AND 10),
    difficulty    VARCHAR(20) NOT NULL,                       -- BASIC | INTERMEDIATE | ADVANCED | INTERVIEW
    question      TEXT NOT NULL,
    code_snippet  TEXT,
    options       JSONB NOT NULL,                             -- ["a","b","c","d"]
    correct_index SMALLINT NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
    explanation   TEXT NOT NULL,
    wrong_reasons JSONB NOT NULL,                             -- why each other option is wrong
    UNIQUE (topic_id, position)
);

CREATE TABLE interview_question (
    id               SERIAL PRIMARY KEY,
    category         VARCHAR(50) NOT NULL,                    -- JAVA_BASICS, OOP, COLLECTIONS, ...
    experience_years SMALLINT    NOT NULL CHECK (experience_years BETWEEN 0 AND 5),
    question         TEXT NOT NULL,
    answer           TEXT NOT NULL,
    simple_explanation TEXT,
    real_time_example  TEXT,
    code_example     TEXT,
    follow_ups       JSONB
);

CREATE TABLE coding_problem (
    id            SERIAL PRIMARY KEY,
    slug          VARCHAR(120) NOT NULL UNIQUE,
    category      VARCHAR(50)  NOT NULL,                      -- NUMBER, STRING, ARRAY, STREAM, ...
    difficulty    VARCHAR(20)  NOT NULL,
    title         VARCHAR(200) NOT NULL,
    statement     TEXT NOT NULL,
    logic         TEXT,
    algorithm     JSONB,
    solution_code TEXT NOT NULL,
    alt_solution  TEXT,
    sample_input  TEXT,
    sample_output TEXT,
    time_complexity  VARCHAR(40),
    space_complexity VARCHAR(40),
    related_topic_id INT REFERENCES topic(id)
);

-- ---------- Learner activity ----------
CREATE TABLE topic_progress (
    user_id       BIGINT NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    topic_id      INT    NOT NULL REFERENCES topic(id) ON DELETE CASCADE,
    status        VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS', -- IN_PROGRESS | COMPLETED
    last_visited  TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at  TIMESTAMPTZ,
    PRIMARY KEY (user_id, topic_id)
);

CREATE TABLE quiz_attempt (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    topic_id     INT    NOT NULL REFERENCES topic(id) ON DELETE CASCADE,
    score        SMALLINT NOT NULL CHECK (score BETWEEN 0 AND 10),
    answers      JSONB  NOT NULL,                             -- [{mcqId, chosen, correct}]
    basic_correct        SMALLINT NOT NULL,                   -- for adaptive engine
    intermediate_correct SMALLINT NOT NULL,
    advanced_correct     SMALLINT NOT NULL,
    interview_correct    SMALLINT NOT NULL,
    attempted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_quiz_attempt_user_topic ON quiz_attempt(user_id, topic_id);

CREATE TABLE bookmark (
    user_id    BIGINT NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    topic_id   INT    NOT NULL REFERENCES topic(id) ON DELETE CASCADE,
    note       TEXT,                                          -- "marked important concept"
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, topic_id)
);

CREATE TABLE study_day (                                      -- daily streak
    user_id   BIGINT NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    day       DATE   NOT NULL,
    minutes   INT    NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, day)
);

CREATE TABLE code_submission (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    problem_id  INT REFERENCES coding_problem(id),            -- null = playground run
    source      TEXT NOT NULL,
    stdout      TEXT,
    stderr      TEXT,
    status      VARCHAR(20) NOT NULL,                         -- OK | COMPILE_ERROR | RUNTIME_ERROR | TIMEOUT
    run_ms      INT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE daily_challenge (
    day        DATE NOT NULL,
    slot       SMALLINT NOT NULL CHECK (slot BETWEEN 1 AND 5),
    problem_id INT  NOT NULL REFERENCES coding_problem(id),
    PRIMARY KEY (day, slot)
);

CREATE TABLE mock_interview (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
    started_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at    TIMESTAMPTZ,
    total_score SMALLINT
);

CREATE TABLE mock_interview_answer (
    id            BIGSERIAL PRIMARY KEY,
    interview_id  BIGINT NOT NULL REFERENCES mock_interview(id) ON DELETE CASCADE,
    question_id   INT    NOT NULL REFERENCES interview_question(id),
    answer_text   TEXT,
    self_rating   SMALLINT CHECK (self_rating BETWEEN 0 AND 5),
    feedback      TEXT
);
