package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "consultations")
public class Consultation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "teacher_id", nullable = false)
    private User teacher;

    @Column(name = "slot_label", nullable = false, length = 80)
    private String slotLabel;

    @Column(nullable = false, length = 1000)
    private String question;

    @Column(nullable = false, length = 24)
    private String status = "REQUESTED";

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public Consultation() {}

    public Consultation(User student, User teacher, String slotLabel, String question) {
        this.student = student;
        this.teacher = teacher;
        this.slotLabel = slotLabel;
        this.question = question;
    }

    public Long getId() { return id; }
    public User getStudent() { return student; }
    public User getTeacher() { return teacher; }
    public String getSlotLabel() { return slotLabel; }
    public String getQuestion() { return question; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
}
