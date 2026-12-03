package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(
    name = "daily_wordle_results",
    uniqueConstraints = @UniqueConstraint(name = "uk_daily_wordle_user_date", columnNames = {"user_id", "puzzle_date"})
)
public class DailyWordleResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "puzzle_date", nullable = false)
    private LocalDate puzzleDate;

    @Column(name = "attempts_used", nullable = false)
    private int attemptsUsed;

    @Column(nullable = false)
    private boolean solved;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public DailyWordleResult() {}

    public DailyWordleResult(User user, LocalDate puzzleDate, int attemptsUsed, boolean solved) {
        this.user = user;
        this.puzzleDate = puzzleDate;
        this.attemptsUsed = attemptsUsed;
        this.solved = solved;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public LocalDate getPuzzleDate() { return puzzleDate; }
    public int getAttemptsUsed() { return attemptsUsed; }
    public boolean isSolved() { return solved; }
    public Instant getCreatedAt() { return createdAt; }
}
