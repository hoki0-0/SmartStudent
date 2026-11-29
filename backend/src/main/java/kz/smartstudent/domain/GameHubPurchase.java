package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "gamehub_purchases")
public class GameHubPurchase {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "item_code", nullable = false, length = 64)
    private String itemCode;

    @Column(name = "item_name", nullable = false, length = 160)
    private String itemName;

    @Column(name = "price_crowns", nullable = false)
    private int priceCrowns;

    @Column(name = "purchased_at", nullable = false)
    private Instant purchasedAt = Instant.now();

    public GameHubPurchase() {}

    public GameHubPurchase(User user, String itemCode, String itemName, int priceCrowns) {
        this.user = user;
        this.itemCode = itemCode;
        this.itemName = itemName;
        this.priceCrowns = priceCrowns;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public String getItemCode() { return itemCode; }
    public String getItemName() { return itemName; }
    public int getPriceCrowns() { return priceCrowns; }
    public Instant getPurchasedAt() { return purchasedAt; }
}
