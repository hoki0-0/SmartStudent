package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "submissions",
    uniqueConstraints = @UniqueConstraint(name = "uk_submissions_assignment_student_attempt", columnNames = {"assignment_id", "student_id", "attempt_number"})
)
public class Submission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assignment_id", nullable = false)
    private Assignment assignment;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @Column(name = "attempt_number", nullable = false)
    private int attemptNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private SubmissionStatus status = SubmissionStatus.SUBMITTED;

    @Column(name = "submitted_at", nullable = false)
    private Instant submittedAt = Instant.now();

    @Column(name = "student_note", length = 1000)
    private String studentNote;

    @Column(name = "stored_file_id", length = 120)
    private String storedFileId;

    @Column(name = "original_file_name", length = 255)
    private String originalFileName;

    @Column(name = "detected_mime_type", length = 120)
    private String detectedMimeType;

    @Column(name = "file_size_bytes")
    private Long fileSizeBytes;

    @Column
    private Integer score;

    @Column(name = "teacher_comment", length = 1000)
    private String teacherComment;

    @Column(name = "graded_at")
    private Instant gradedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "graded_by")
    private User gradedBy;

    @Column(name = "priority_review", nullable = false)
    private boolean priorityReview = false;

    public Submission() {}

    public Submission(Assignment assignment, User student, int attemptNumber, String studentNote,
                      String storedFileId, String originalFileName, String detectedMimeType, Long fileSizeBytes) {
        this.assignment = assignment;
        this.student = student;
        this.attemptNumber = attemptNumber;
        this.studentNote = studentNote;
        this.storedFileId = storedFileId;
        this.originalFileName = originalFileName;
        this.detectedMimeType = detectedMimeType;
        this.fileSizeBytes = fileSizeBytes;
        this.status = SubmissionStatus.SUBMITTED;
        this.submittedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Assignment getAssignment() { return assignment; }
    public User getStudent() { return student; }
    public int getAttemptNumber() { return attemptNumber; }
    public SubmissionStatus getStatus() { return status; }
    public void setStatus(SubmissionStatus status) { this.status = status; }
    public Instant getSubmittedAt() { return submittedAt; }
    public String getStudentNote() { return studentNote; }
    public String getStoredFileId() { return storedFileId; }
    public String getOriginalFileName() { return originalFileName; }
    public String getDetectedMimeType() { return detectedMimeType; }
    public Long getFileSizeBytes() { return fileSizeBytes; }
    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }
    public String getTeacherComment() { return teacherComment; }
    public void setTeacherComment(String teacherComment) { this.teacherComment = teacherComment; }
    public Instant getGradedAt() { return gradedAt; }
    public void setGradedAt(Instant gradedAt) { this.gradedAt = gradedAt; }
    public User getGradedBy() { return gradedBy; }
    public void setGradedBy(User gradedBy) { this.gradedBy = gradedBy; }
    public boolean isPriorityReview() { return priorityReview; }
    public void setPriorityReview(boolean priorityReview) { this.priorityReview = priorityReview; }
}
