package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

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

    @Column(name = "active_title", length = 100)
    private String activeTitle;

    @Column(name = "has_gold_frame", nullable = false)
    private boolean hasGoldFrame = false;

    @Column(name = "last_streak_claim_date")
    private LocalDate lastStreakClaimDate;

    @Column(name = "last_study_reward_at")
    private Instant lastStudyRewardAt;

    @Column(name = "streak_freeze_count", nullable = false)
    private int streakFreezeCount = 0;

    @Column(name = "hint_charges", nullable = false)
    private int hintCharges = 0;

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
        this.xp = Math.max(0, this.xp + xpDelta);
        this.crowns = Math.max(0, this.crowns + crownsDelta);
        while (this.xp >= 1000) {
            this.xp -= 1000;
            this.level += 1;
        }
        this.updatedAt = Instant.now();
    }

    public void spendCrowns(int amount) {
        this.crowns = Math.max(0, this.crowns - amount);
        this.updatedAt = Instant.now();
    }

    public Long getUserId() { return userId; }
    public User getUser() { return user; }
    public int getXp() { return xp; }
    public int getLevel() { return level; }
    public int getCrowns() { return crowns; }
    public int getStreakDays() { return streakDays; }
    public void setStreakDays(int streakDays) { this.streakDays = Math.max(1, streakDays); this.updatedAt = Instant.now(); }
    public String getActiveTitle() { return activeTitle; }
    public void setActiveTitle(String activeTitle) { this.activeTitle = activeTitle; this.updatedAt = Instant.now(); }
    public boolean isHasGoldFrame() { return hasGoldFrame; }
    public void setHasGoldFrame(boolean hasGoldFrame) { this.hasGoldFrame = hasGoldFrame; this.updatedAt = Instant.now(); }
    public LocalDate getLastStreakClaimDate() { return lastStreakClaimDate; }
    public void setLastStreakClaimDate(LocalDate lastStreakClaimDate) { this.lastStreakClaimDate = lastStreakClaimDate; this.updatedAt = Instant.now(); }
    public Instant getLastStudyRewardAt() { return lastStudyRewardAt; }
    public void setLastStudyRewardAt(Instant lastStudyRewardAt) { this.lastStudyRewardAt = lastStudyRewardAt; this.updatedAt = Instant.now(); }
    public int getStreakFreezeCount() { return streakFreezeCount; }
    public void setStreakFreezeCount(int streakFreezeCount) { this.streakFreezeCount = Math.max(0, streakFreezeCount); this.updatedAt = Instant.now(); }
    public int getHintCharges() { return hintCharges; }
    public void setHintCharges(int hintCharges) { this.hintCharges = Math.max(0, hintCharges); this.updatedAt = Instant.now(); }
    public Instant getUpdatedAt() { return updatedAt; }
}
