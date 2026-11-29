package kz.smartstudent.domain;

import jakarta.persistence.*;

@Entity
@Table(
    name = "course_offerings",
    uniqueConstraints = @UniqueConstraint(name = "uk_course_offerings_triplet", columnNames = {"subject_id", "group_id", "semester_id"})
)
public class CourseOffering {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    private AcademicGroup group;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "semester_id", nullable = false)
    private Semester semester;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "teacher_id", nullable = false)
    private User teacher;

    public CourseOffering() {}

    public CourseOffering(Subject subject, AcademicGroup group, Semester semester, User teacher) {
        this.subject = subject;
        this.group = group;
        this.semester = semester;
        this.teacher = teacher;
    }

    public Long getId() { return id; }
    public Subject getSubject() { return subject; }
    public AcademicGroup getGroup() { return group; }
    public Semester getSemester() { return semester; }
    public User getTeacher() { return teacher; }
}
