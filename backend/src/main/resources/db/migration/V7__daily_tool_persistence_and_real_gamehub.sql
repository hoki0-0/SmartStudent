-- V7: Persistent DB file storage (BYTEA), real-time PIN attendance, student alerts,
--     teacher course materials library, edit timestamps, and academic quiz question bank.

ALTER TABLE assignment_files ADD COLUMN IF NOT EXISTS file_content BYTEA;
ALTER TABLE submission_files ADD COLUMN IF NOT EXISTS file_content BYTEA;
ALTER TABLE assignments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE gamehub_profiles ADD COLUMN IF NOT EXISTS active_title VARCHAR(100);
ALTER TABLE gamehub_profiles ADD COLUMN IF NOT EXISTS has_gold_frame BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE gamehub_profiles ADD COLUMN IF NOT EXISTS last_streak_claim_date DATE;
ALTER TABLE gamehub_profiles ADD COLUMN IF NOT EXISTS last_study_reward_at TIMESTAMP WITH TIME ZONE;

CREATE TABLE IF NOT EXISTS attendance_sessions (
    id BIGSERIAL PRIMARY KEY,
    course_offering_id BIGINT NOT NULL REFERENCES course_offerings(id) ON DELETE CASCADE,
    teacher_id BIGINT NOT NULL REFERENCES users(id),
    pin_code VARCHAR(8) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_attendance_sessions_pin ON attendance_sessions(pin_code, expires_at);
CREATE INDEX IF NOT EXISTS idx_attendance_sessions_offering ON attendance_sessions(course_offering_id, expires_at);

CREATE TABLE IF NOT EXISTS student_alerts (
    id BIGSERIAL PRIMARY KEY,
    recipient_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender_id BIGINT NOT NULL REFERENCES users(id),
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_student_alerts_recipient ON student_alerts(recipient_id, created_at);

CREATE TABLE IF NOT EXISTS course_materials (
    id BIGSERIAL PRIMARY KEY,
    course_offering_id BIGINT REFERENCES course_offerings(id) ON DELETE CASCADE,
    subject_id BIGINT REFERENCES subjects(id) ON DELETE SET NULL,
    author_id BIGINT NOT NULL REFERENCES users(id),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    original_file_name VARCHAR(255) NOT NULL,
    detected_mime_type VARCHAR(120) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    file_content BYTEA NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_course_materials_offering ON course_materials(course_offering_id, created_at);

CREATE TABLE IF NOT EXISTS quiz_questions (
    id BIGSERIAL PRIMARY KEY,
    subject_id BIGINT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    author_id BIGINT NOT NULL REFERENCES users(id),
    question_text VARCHAR(500) NOT NULL,
    option_a VARCHAR(200) NOT NULL,
    option_b VARCHAR(200) NOT NULL,
    option_c VARCHAR(200) NOT NULL,
    option_d VARCHAR(200) NOT NULL,
    correct_index INTEGER NOT NULL,
    explanation VARCHAR(400),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_subject ON quiz_questions(subject_id);
