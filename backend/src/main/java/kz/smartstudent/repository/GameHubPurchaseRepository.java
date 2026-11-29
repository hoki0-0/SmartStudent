package kz.smartstudent.repository;

import kz.smartstudent.domain.GameHubPurchase;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GameHubPurchaseRepository extends JpaRepository<GameHubPurchase, Long> {
    List<GameHubPurchase> findByUserIdOrderByPurchasedAtDesc(Long userId);
}
