package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;

@Entity
@Table(
    name = "grade_records",
    uniqueConstraints = @UniqueConstraint(name = "uk_grade_records_enrollment", columnNames = {"enrollment_id"})
)
public class GradeRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "enrollment_id", nullable = false, unique = true)
    private Enrollment enrollment;

    @Column(name = "rk1_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal rk1Score = BigDecimal.ZERO;

    @Column(name = "rk2_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal rk2Score = BigDecimal.ZERO;

    @Column(name = "exam_score", precision = 5, scale = 2)
    private BigDecimal examScore;

    @Column(name = "final_score", precision = 5, scale = 2)
    private BigDecimal finalScore;

    @Column(name = "letter_grade", length = 8)
    private String letterGrade;

    @Column(name = "gpa_points", precision = 3, scale = 2)
    private BigDecimal gpaPoints;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public GradeRecord() {}

    public GradeRecord(Enrollment enrollment, BigDecimal rk1Score, BigDecimal rk2Score, BigDecimal examScore) {
        this.enrollment = enrollment;
        this.rk1Score = rk1Score;
        this.rk2Score = rk2Score;
        this.examScore = examScore;
        recalculate();
    }

    public void recalculate() {
        BigDecimal rkAvg = rk1Score.add(rk2Score).divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
        BigDecimal computed = examScore != null
            ? rkAvg.multiply(BigDecimal.valueOf(0.6)).add(examScore.multiply(BigDecimal.valueOf(0.4))).setScale(2, RoundingMode.HALF_UP)
            : rkAvg;
        this.finalScore = computed;
        double s = computed.doubleValue();
        if (s >= 95) { letterGrade = "A"; gpaPoints = BigDecimal.valueOf(4.00); }
        else if (s >= 90) { letterGrade = "A-"; gpaPoints = BigDecimal.valueOf(3.67); }
        else if (s >= 85) { letterGrade = "B+"; gpaPoints = BigDecimal.valueOf(3.33); }
        else if (s >= 80) { letterGrade = "B"; gpaPoints = BigDecimal.valueOf(3.00); }
        else if (s >= 75) { letterGrade = "B-"; gpaPoints = BigDecimal.valueOf(2.67); }
        else if (s >= 70) { letterGrade = "C+"; gpaPoints = BigDecimal.valueOf(2.33); }
        else if (s >= 65) { letterGrade = "C"; gpaPoints = BigDecimal.valueOf(2.00); }
        else if (s >= 60) { letterGrade = "C-"; gpaPoints = BigDecimal.valueOf(1.67); }
        else if (s >= 50) { letterGrade = "D"; gpaPoints = BigDecimal.valueOf(1.00); }
        else { letterGrade = "F"; gpaPoints = BigDecimal.valueOf(0.00); }
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public Enrollment getEnrollment() { return enrollment; }
    public BigDecimal getRk1Score() { return rk1Score; }
    public void setRk1Score(BigDecimal rk1Score) { this.rk1Score = rk1Score; }
    public BigDecimal getRk2Score() { return rk2Score; }
    public void setRk2Score(BigDecimal rk2Score) { this.rk2Score = rk2Score; }
    public BigDecimal getExamScore() { return examScore; }
    public void setExamScore(BigDecimal examScore) { this.examScore = examScore; }
    public BigDecimal getFinalScore() { return finalScore; }
    public String getLetterGrade() { return letterGrade; }
    public BigDecimal getGpaPoints() { return gpaPoints; }
    public Instant getUpdatedAt() { return updatedAt; }
}
