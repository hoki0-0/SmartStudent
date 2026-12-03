package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "kudos_transfers")
public class KudosTransfer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sender_id", nullable = false)
    private User sender;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recipient_id", nullable = false)
    private User recipient;

    @Column(nullable = false)
    private int amount;

    @Column(length = 200)
    private String note;

    @Column(name = "transfer_date", nullable = false)
    private LocalDate transferDate = LocalDate.now();

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public KudosTransfer() {}

    public KudosTransfer(User sender, User recipient, int amount, String note, LocalDate transferDate) {
        this.sender = sender;
        this.recipient = recipient;
        this.amount = amount;
        this.note = note;
        this.transferDate = transferDate;
    }

    public Long getId() { return id; }
    public User getSender() { return sender; }
    public User getRecipient() { return recipient; }
    public int getAmount() { return amount; }
    public String getNote() { return note; }
    public LocalDate getTransferDate() { return transferDate; }
    public Instant getCreatedAt() { return createdAt; }
}
