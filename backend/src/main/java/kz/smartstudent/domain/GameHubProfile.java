package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "gamehub_profiles")
public class GameHubProfile {
    @Id
    @Column(name = "user_id")
    private Long userId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private int xp = 0;

    @Column(nullable = false)
    private int level = 1;

    @Column(nullable = false)
    private int crowns = 100;

    @Column(name = "streak_days", nullable = false)
    private int streakDays = 1;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public GameHubProfile() {}

    public GameHubProfile(User user, int xp, int level, int crowns, int streakDays) {
        this.user = user;
        this.xp = xp;
        this.level = level;
        this.crowns = crowns;
        this.streakDays = streakDays;
    }

    public void addReward(int xpDelta, int crownsDelta) {
        this.xp += xpDelta;
        this.crowns += crownsDelta;
        while (this.xp >= 1000) {
            this.xp -= 1000;
            this.level += 1;
        }
        this.updatedAt = Instant.now();
    }

    public void spendCrowns(int amount) {
        this.crowns -= amount;
        this.updatedAt = Instant.now();
    }

    public Long getUserId() { return userId; }
    public User getUser() { return user; }
    public int getXp() { return xp; }
    public int getLevel() { return level; }
    public int getCrowns() { return crowns; }
    public int getStreakDays() { return streakDays; }
    public Instant getUpdatedAt() { return updatedAt; }
}
