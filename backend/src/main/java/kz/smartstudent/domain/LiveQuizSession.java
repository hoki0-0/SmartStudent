package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "live_quiz_sessions")
public class LiveQuizSession {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "teacher_id", nullable = false)
    private User teacher;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_offering_id", nullable = false)
    private CourseOffering courseOffering;

    @Column(name = "pin_code", nullable = false, length = 8)
    private String pinCode;

    @Column(name = "question_ids", nullable = false, length = 200)
    private String questionIds;

    @Column(name = "current_index", nullable = false)
    private int currentIndex = 0;

    @Column(nullable = false, length = 24)
    private String status = "ACTIVE";

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public LiveQuizSession() {}

    public LiveQuizSession(User teacher, CourseOffering courseOffering, String pinCode, String questionIds, Instant expiresAt) {
        this.teacher = teacher;
        this.courseOffering = courseOffering;
        this.pinCode = pinCode;
        this.questionIds = questionIds;
        this.expiresAt = expiresAt;
    }

    public Long getId() { return id; }
    public User getTeacher() { return teacher; }
    public CourseOffering getCourseOffering() { return courseOffering; }
    public String getPinCode() { return pinCode; }
    public String getQuestionIds() { return questionIds; }
    public int getCurrentIndex() { return currentIndex; }
    public void setCurrentIndex(int currentIndex) { this.currentIndex = currentIndex; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getExpiresAt() { return expiresAt; }
    public Instant getCreatedAt() { return createdAt; }
}
