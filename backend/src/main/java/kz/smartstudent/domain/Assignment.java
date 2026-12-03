package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "assignments")
public class Assignment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_offering_id", nullable = false)
    private CourseOffering courseOffering;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "target_student_id")
    private User targetStudent;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "due_at", nullable = false)
    private Instant dueAt;

    @Column(name = "max_score", nullable = false)
    private int maxScore = 100;

    @Column(name = "allowed_formats", nullable = false, length = 120)
    private String allowedFormats = "PDF,DOCX,PY,TXT,ZIP";

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at")
    private Instant updatedAt;

    public Assignment() {}

    public Assignment(CourseOffering courseOffering, String title, String description, Instant dueAt, int maxScore, String allowedFormats) {
        this(courseOffering, null, title, description, dueAt, maxScore, allowedFormats);
    }

    public Assignment(CourseOffering courseOffering, User targetStudent, String title, String description, Instant dueAt, int maxScore, String allowedFormats) {
        this.courseOffering = courseOffering;
        this.targetStudent = targetStudent;
        this.title = title;
        this.description = description;
        this.dueAt = dueAt;
        this.maxScore = maxScore;
        this.allowedFormats = allowedFormats;
    }

    public Long getId() { return id; }
    public CourseOffering getCourseOffering() { return courseOffering; }
    public User getTargetStudent() { return targetStudent; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Instant getDueAt() { return dueAt; }
    public void setDueAt(Instant dueAt) { this.dueAt = dueAt; }
    public int getMaxScore() { return maxScore; }
    public void setMaxScore(int maxScore) { this.maxScore = maxScore; }
    public String getAllowedFormats() { return allowedFormats; }
    public void setAllowedFormats(String allowedFormats) { this.allowedFormats = allowedFormats; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
