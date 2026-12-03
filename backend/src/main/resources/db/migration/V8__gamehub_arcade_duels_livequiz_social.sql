-- V8: Async 1v1 student duels, teacher-led live PIN quizzes (Kahoot mode),
--     daily Wordle term challenge, real group activity events, peer kudos transfers,
--     weekly raid contributions, Streak Freeze, 50/50 hints, and Priority Submission review.

ALTER TABLE gamehub_profiles ADD COLUMN IF NOT EXISTS streak_freeze_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE gamehub_profiles ADD COLUMN IF NOT EXISTS hint_charges INTEGER NOT NULL DEFAULT 0;

ALTER TABLE submissions ADD COLUMN IF NOT EXISTS priority_review BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS duel_challenges (
    id BIGSERIAL PRIMARY KEY,
    challenger_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    opponent_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject_id BIGINT REFERENCES subjects(id) ON DELETE SET NULL,
    stake_crowns INTEGER NOT NULL DEFAULT 0,
    question_ids VARCHAR(200) NOT NULL,
    challenger_correct INTEGER,
    challenger_time_ms BIGINT,
    opponent_correct INTEGER,
    opponent_time_ms BIGINT,
    winner_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'WAITING_CHALLENGER',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX IF NOT EXISTS idx_duel_challenger ON duel_challenges(challenger_id, created_at);
CREATE INDEX IF NOT EXISTS idx_duel_opponent ON duel_challenges(opponent_id, created_at);

CREATE TABLE IF NOT EXISTS live_quiz_sessions (
    id BIGSERIAL PRIMARY KEY,
    teacher_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    course_offering_id BIGINT NOT NULL REFERENCES course_offerings(id) ON DELETE CASCADE,
    pin_code VARCHAR(8) NOT NULL,
    question_ids VARCHAR(200) NOT NULL,
    current_index INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE',
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_live_quiz_pin ON live_quiz_sessions(pin_code, status);

CREATE TABLE IF NOT EXISTS live_quiz_responses (
    id BIGSERIAL PRIMARY KEY,
    session_id BIGINT NOT NULL REFERENCES live_quiz_sessions(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_id BIGINT NOT NULL,
    selected_index INTEGER NOT NULL,
    is_correct BOOLEAN NOT NULL,
    response_time_ms BIGINT NOT NULL DEFAULT 5000,
    points_awarded INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_live_quiz_resp UNIQUE (session_id, student_id, question_id)
);
CREATE INDEX IF NOT EXISTS idx_live_quiz_resp_session ON live_quiz_responses(session_id);

CREATE TABLE IF NOT EXISTS activity_events (
    id BIGSERIAL PRIMARY KEY,
    actor_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    group_code VARCHAR(40),
    event_type VARCHAR(40) NOT NULL,
    message_ru VARCHAR(350) NOT NULL,
    message_kk VARCHAR(350) NOT NULL,
    damage_points INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_activity_events_created ON activity_events(created_at DESC);

CREATE TABLE IF NOT EXISTS daily_wordle_results (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    puzzle_date DATE NOT NULL,
    attempts_used INTEGER NOT NULL,
    solved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_daily_wordle_user_date UNIQUE (user_id, puzzle_date)
);

CREATE TABLE IF NOT EXISTS kudos_transfers (
    id BIGSERIAL PRIMARY KEY,
    sender_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL,
    note VARCHAR(200),
    transfer_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_kudos_sender_date ON kudos_transfers(sender_id, transfer_date);
