package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "activity_events")
public class ActivityEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "actor_id")
    private User actor;

    @Column(name = "group_code", length = 40)
    private String groupCode;

    @Column(name = "event_type", nullable = false, length = 40)
    private String eventType;

    @Column(name = "message_ru", nullable = false, length = 350)
    private String messageRu;

    @Column(name = "message_kk", nullable = false, length = 350)
    private String messageKk;

    @Column(name = "damage_points", nullable = false)
    private int damagePoints = 0;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public ActivityEvent() {}

    public ActivityEvent(User actor, String groupCode, String eventType, String messageRu, String messageKk, int damagePoints) {
        this.actor = actor;
        this.groupCode = groupCode;
        this.eventType = eventType;
        this.messageRu = messageRu;
        this.messageKk = messageKk;
        this.damagePoints = damagePoints;
    }

    public Long getId() { return id; }
    public User getActor() { return actor; }
    public String getGroupCode() { return groupCode; }
    public String getEventType() { return eventType; }
    public String getMessageRu() { return messageRu; }
    public String getMessageKk() { return messageKk; }
    public int getDamagePoints() { return damagePoints; }
    public Instant getCreatedAt() { return createdAt; }
}
