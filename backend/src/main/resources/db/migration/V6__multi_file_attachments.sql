CREATE TABLE assignment_files (
    id BIGSERIAL PRIMARY KEY,
    assignment_id BIGINT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    stored_file_id VARCHAR(120) NOT NULL,
    original_file_name VARCHAR(255) NOT NULL,
    detected_mime_type VARCHAR(120) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_assignment_files_assignment ON assignment_files(assignment_id);

CREATE TABLE submission_files (
    id BIGSERIAL PRIMARY KEY,
    submission_id BIGINT NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
    stored_file_id VARCHAR(120) NOT NULL,
    original_file_name VARCHAR(255) NOT NULL,
    detected_mime_type VARCHAR(120) NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_submission_files_submission ON submission_files(submission_id);
