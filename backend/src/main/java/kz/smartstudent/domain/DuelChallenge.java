package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "duel_challenges")
public class DuelChallenge {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "challenger_id", nullable = false)
    private User challenger;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "opponent_id", nullable = false)
    private User opponent;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subject_id")
    private Subject subject;

    @Column(name = "stake_crowns", nullable = false)
    private int stakeCrowns = 0;

    @Column(name = "question_ids", nullable = false, length = 200)
    private String questionIds;

    @Column(name = "challenger_correct")
    private Integer challengerCorrect;

    @Column(name = "challenger_time_ms")
    private Long challengerTimeMs;

    @Column(name = "opponent_correct")
    private Integer opponentCorrect;

    @Column(name = "opponent_time_ms")
    private Long opponentTimeMs;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "winner_id")
    private User winner;

    @Column(nullable = false, length = 32)
    private String status = "WAITING_CHALLENGER";

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "completed_at")
    private Instant completedAt;

    public DuelChallenge() {}

    public DuelChallenge(User challenger, User opponent, Subject subject, int stakeCrowns, String questionIds) {
        this.challenger = challenger;
        this.opponent = opponent;
        this.subject = subject;
        this.stakeCrowns = stakeCrowns;
        this.questionIds = questionIds;
    }

    public Long getId() { return id; }
    public User getChallenger() { return challenger; }
    public User getOpponent() { return opponent; }
    public Subject getSubject() { return subject; }
    public int getStakeCrowns() { return stakeCrowns; }
    public String getQuestionIds() { return questionIds; }
    public Integer getChallengerCorrect() { return challengerCorrect; }
    public void setChallengerCorrect(Integer challengerCorrect) { this.challengerCorrect = challengerCorrect; }
    public Long getChallengerTimeMs() { return challengerTimeMs; }
    public void setChallengerTimeMs(Long challengerTimeMs) { this.challengerTimeMs = challengerTimeMs; }
    public Integer getOpponentCorrect() { return opponentCorrect; }
    public void setOpponentCorrect(Integer opponentCorrect) { this.opponentCorrect = opponentCorrect; }
    public Long getOpponentTimeMs() { return opponentTimeMs; }
    public void setOpponentTimeMs(Long opponentTimeMs) { this.opponentTimeMs = opponentTimeMs; }
    public User getWinner() { return winner; }
    public void setWinner(User winner) { this.winner = winner; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}
