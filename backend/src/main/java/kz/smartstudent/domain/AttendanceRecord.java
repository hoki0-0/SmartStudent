package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(
    name = "attendance_records",
    uniqueConstraints = @UniqueConstraint(name = "uk_attendance_enrollment_date", columnNames = {"enrollment_id", "lesson_date"})
)
public class AttendanceRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "enrollment_id", nullable = false)
    private Enrollment enrollment;

    @Column(name = "lesson_date", nullable = false)
    private LocalDate lessonDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private AttendanceStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "marked_by")
    private User markedBy;

    public AttendanceRecord() {}

    public AttendanceRecord(Enrollment enrollment, LocalDate lessonDate, AttendanceStatus status, User markedBy) {
        this.enrollment = enrollment;
        this.lessonDate = lessonDate;
        this.status = status;
        this.markedBy = markedBy;
    }

    public Long getId() { return id; }
    public Enrollment getEnrollment() { return enrollment; }
    public LocalDate getLessonDate() { return lessonDate; }
    public AttendanceStatus getStatus() { return status; }
    public void setStatus(AttendanceStatus status) { this.status = status; }
    public User getMarkedBy() { return markedBy; }
    public void setMarkedBy(User markedBy) { this.markedBy = markedBy; }
}
