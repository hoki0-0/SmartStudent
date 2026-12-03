package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "live_quiz_responses",
    uniqueConstraints = @UniqueConstraint(name = "uk_live_quiz_resp", columnNames = {"session_id", "student_id", "question_id"})
)
public class LiveQuizResponse {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "session_id", nullable = false)
    private LiveQuizSession session;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @Column(name = "question_id", nullable = false)
    private Long questionId;

    @Column(name = "selected_index", nullable = false)
    private int selectedIndex;

    @Column(name = "is_correct", nullable = false)
    private boolean correct;

    @Column(name = "response_time_ms", nullable = false)
    private long responseTimeMs = 5000L;

    @Column(name = "points_awarded", nullable = false)
    private int pointsAwarded = 0;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public LiveQuizResponse() {}

    public LiveQuizResponse(LiveQuizSession session, User student, Long questionId,
                            int selectedIndex, boolean correct, long responseTimeMs, int pointsAwarded) {
        this.session = session;
        this.student = student;
        this.questionId = questionId;
        this.selectedIndex = selectedIndex;
        this.correct = correct;
        this.responseTimeMs = responseTimeMs;
        this.pointsAwarded = pointsAwarded;
    }

    public Long getId() { return id; }
    public LiveQuizSession getSession() { return session; }
    public User getStudent() { return student; }
    public Long getQuestionId() { return questionId; }
    public int getSelectedIndex() { return selectedIndex; }
    public boolean isCorrect() { return correct; }
    public long getResponseTimeMs() { return responseTimeMs; }
    public int getPointsAwarded() { return pointsAwarded; }
    public Instant getCreatedAt() { return createdAt; }
}
