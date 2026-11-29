package kz.smartstudent.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "student_profiles")
public class StudentProfile {
    @Id
    @Column(name = "user_id")
    private Long userId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    private AcademicGroup group;

    @Column(name = "student_card_number", nullable = false, unique = true, length = 40)
    private String studentCardNumber;

    public StudentProfile() {}

    public StudentProfile(User user, AcademicGroup group, String studentCardNumber) {
        this.user = user;
        this.group = group;
        this.studentCardNumber = studentCardNumber;
    }

    public Long getUserId() { return userId; }
    public User getUser() { return user; }
    public AcademicGroup getGroup() { return group; }
    public String getStudentCardNumber() { return studentCardNumber; }
}
