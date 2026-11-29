package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "enrollments",
    uniqueConstraints = @UniqueConstraint(name = "uk_enrollments_student_offering", columnNames = {"student_id", "course_offering_id"})
)
public class Enrollment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_offering_id", nullable = false)
    private CourseOffering courseOffering;

    @Column(nullable = false, length = 24)
    private String status = "ACTIVE";

    @Column(name = "enrolled_at", nullable = false)
    private Instant enrolledAt = Instant.now();

    public Enrollment() {}

    public Enrollment(User student, CourseOffering courseOffering, String status) {
        this.student = student;
        this.courseOffering = courseOffering;
        this.status = status;
    }

    public Long getId() { return id; }
    public User getStudent() { return student; }
    public CourseOffering getCourseOffering() { return courseOffering; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getEnrolledAt() { return enrolledAt; }
}
