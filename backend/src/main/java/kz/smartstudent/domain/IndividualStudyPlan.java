package kz.smartstudent.domain;

import jakarta.persistence.*;

@Entity
@Table(
    name = "individual_study_plans",
    uniqueConstraints = @UniqueConstraint(name = "uk_iup_student_semester_subject", columnNames = {"student_id", "semester_id", "subject_id"})
)
public class IndividualStudyPlan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "semester_id", nullable = false)
    private Semester semester;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @Column(nullable = false)
    private int credits;

    @Column(name = "plan_type", nullable = false, length = 24)
    private String planType;

    @Column(nullable = false, length = 24)
    private String status;

    public IndividualStudyPlan() {}

    public IndividualStudyPlan(User student, Semester semester, Subject subject, int credits, String planType, String status) {
        this.student = student;
        this.semester = semester;
        this.subject = subject;
        this.credits = credits;
        this.planType = planType;
        this.status = status;
    }

    public Long getId() { return id; }
    public User getStudent() { return student; }
    public Semester getSemester() { return semester; }
    public Subject getSubject() { return subject; }
    public int getCredits() { return credits; }
    public String getPlanType() { return planType; }
    public String getStatus() { return status; }
}
